require 'sqlite3'
require 'json'
require 'securerandom'
require 'digest'
require 'openssl'
require 'time'
require 'net/http'
require 'uri'
require 'cgi'
require 'socket'
require 'fileutils'
require 'resolv'
require 'ipaddr'

class BackendAPI
  DB_PATH = File.expand_path(ENV.fetch('DB_PATH', File.join(__dir__, 'db', 'nip.sqlite3')))
  PIN_PEPPER = ENV.fetch('NIP_PIN_PEPPER', 'dev_local_nip_pepper_change_me')
  PBKDF2_ITERATIONS = 100_000
  MAX_LOGIN_FAILURES = 5
  LOGIN_WINDOW_SECS = 300
  LOGIN_LOCKOUT_SECS = 900

  def initialize
    @sse_subscribers = []
    @subscribers_mutex = Mutex.new
    @login_attempts = {}
    @login_mutex = Mutex.new
    ensure_schema!
  end

  def ensure_schema!
    db = get_db
    cols = db.execute("PRAGMA table_info(products)").map { |c| c['name'] }
    alter_stmts = {
      'badge' => "ALTER TABLE products ADD COLUMN badge TEXT",
      'badge_color' => "ALTER TABLE products ADD COLUMN badge_color TEXT",
      'calories' => "ALTER TABLE products ADD COLUMN calories TEXT",
      'available' => "ALTER TABLE products ADD COLUMN available INTEGER DEFAULT 1",
      'removable_ingredients_json' => "ALTER TABLE products ADD COLUMN removable_ingredients_json TEXT",
      'extra_toppings_json' => "ALTER TABLE products ADD COLUMN extra_toppings_json TEXT",
      'size_options_json' => "ALTER TABLE products ADD COLUMN size_options_json TEXT",
      'allergens_json' => "ALTER TABLE products ADD COLUMN allergens_json TEXT",
      'haccp_note' => "ALTER TABLE products ADD COLUMN haccp_note TEXT",
      'is_gta' => "ALTER TABLE products ADD COLUMN is_gta INTEGER DEFAULT 0",
      'patty_lock' => "ALTER TABLE products ADD COLUMN patty_lock TEXT"
    }
    alter_stmts.each do |col, sql|
      db.execute(sql) unless cols.include?(col)
    end
    db.execute(<<-SQL)
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT DEFAULT 'nuovo',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    SQL
    ord_cols = db.execute("PRAGMA table_info(orders)").map { |c| c['name'] }
    db.execute("ALTER TABLE orders ADD COLUMN tracking_token TEXT") unless ord_cols.include?('tracking_token')
    db.execute("ALTER TABLE orders ADD COLUMN is_scheduled INTEGER DEFAULT 0") unless ord_cols.include?('is_scheduled')
    db.execute("ALTER TABLE orders ADD COLUMN scheduled_slot TEXT") unless ord_cols.include?('scheduled_slot')
    {
      'refund_status' => "ALTER TABLE orders ADD COLUMN refund_status TEXT DEFAULT 'NONE'",
      'refund_amount' => "ALTER TABLE orders ADD COLUMN refund_amount REAL DEFAULT 0",
      'refund_reason' => "ALTER TABLE orders ADD COLUMN refund_reason TEXT",
      'refund_id' => "ALTER TABLE orders ADD COLUMN refund_id TEXT",
      'refunded_at' => "ALTER TABLE orders ADD COLUMN refunded_at TEXT",
      'refunded_by' => "ALTER TABLE orders ADD COLUMN refunded_by TEXT",
      'stripe_payment_intent_id' => "ALTER TABLE orders ADD COLUMN stripe_payment_intent_id TEXT"
    }.each do |col, sql|
      db.execute(sql) unless ord_cols.include?(col)
    end
    db.execute("SELECT id FROM orders WHERE tracking_token IS NULL OR tracking_token = ''").each do |r|
      db.execute("UPDATE orders SET tracking_token = ? WHERE id = ?", [SecureRandom.hex(16), r['id']])
    end
    db.execute("UPDATE stores SET status = 'wip' WHERE id = 'ortigia'")
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def get_db
    db = SQLite3::Database.new(DB_PATH)
    db.results_as_hash = true
    db.execute("PRAGMA journal_mode = WAL;")
    db.execute("PRAGMA foreign_keys = ON;")
    db
  end

  def secure_compare_str(a, b)
    s1 = a.to_s.b
    s2 = b.to_s.b
    return false if s1.empty? || s1.bytesize != s2.bytesize
    diff = 0
    s1.bytes.each_with_index { |byte, idx| diff |= (byte ^ s2.getbyte(idx)) }
    diff == 0
  end

  def hash_pin(pin, salt)
    derived = OpenSSL::PKCS5.pbkdf2_hmac("#{pin}:#{PIN_PEPPER}", salt, PBKDF2_ITERATIONS, 32, OpenSSL::Digest::SHA256.new)
    "pbkdf2_sha256$#{PBKDF2_ITERATIONS}$#{derived.unpack1('H*')}"
  end

  def verify_pin_hash(pin, salt, stored_hash)
    stored = stored_hash.to_s
    if stored.start_with?('pbkdf2_sha256$')
      parts = stored.split('$', 3)
      return false unless parts.length == 3
      iters = parts[1].to_i
      return false if iters <= 0
      derived = OpenSSL::PKCS5.pbkdf2_hmac("#{pin}:#{PIN_PEPPER}", salt, iters, 32, OpenSSL::Digest::SHA256.new).unpack1('H*')
      secure_compare_str(derived, parts[2])
    else
      legacy = Digest::SHA256.hexdigest("#{salt}:#{pin}:nip_secret_2026")
      secure_compare_str(legacy, stored)
    end
  end

  def redact_public_config(cfg)
    return {} unless cfg.is_a?(Hash)
    safe = Marshal.load(Marshal.dump(cfg))
    has_top_token = !safe.delete('instagram_access_token').to_s.strip.empty?
    if safe['instagram'].is_a?(Hash)
      has_nested = !safe['instagram'].delete('accessToken').to_s.strip.empty?
      safe['instagram']['hasAccessToken'] = has_top_token || has_nested
    end
    safe
  end

  def safe_http_or_relative_url?(url_str)
    s = url_str.to_s.strip
    return true if s.empty? || s.start_with?('/')
    uri = URI.parse(s)
    uri.is_a?(URI::HTTP) || uri.is_a?(URI::HTTPS)
  rescue URI::InvalidURIError
    false
  end

  # Broadcast SSE event to connected subscribers
  def broadcast_event(event_type, payload, target_store_id = nil)
    # Strip secrets/PII rules based on event sensitivity
    pii_admin_events = %w[new_order new_contact_message]
    clean_payload = if event_type == 'config_updated'
                      redact_public_config(payload)
                    elsif event_type == 'new_order' && payload.is_a?(Hash)
                      pl = payload.dup
                      pl.delete(:trackingToken)
                      pl.delete('trackingToken')
                      pl
                    elsif event_type == 'order_status_updated' && payload.is_a?(Hash)
                      { orderId: payload[:orderId] || payload['orderId'], storeId: payload[:storeId] || payload['storeId'], status: payload[:status] || payload['status'] }
                    else
                      payload
                    end

    data = {
      type: event_type,
      targetStoreId: target_store_id,
      timestamp: Time.now.iso8601,
      payload: clean_payload
    }.to_json

    message = "data: #{data}\n\n"

    @subscribers_mutex.synchronize do
      @sse_subscribers.reject! do |sub|
        begin
          if pii_admin_events.include?(event_type)
            next false unless sub[:authenticated]
            if target_store_id && sub[:role] != 'superadmin' && sub[:store_id] && sub[:store_id] != target_store_id
              next false
            end
          elsif target_store_id && sub[:store_id] && sub[:store_id] != 'all' && sub[:store_id] != target_store_id
            next false
          end

          sub[:socket].write(message)
          sub[:socket].flush
          false
        rescue => e
          true # remove disconnected client
        end
      end
    end
  end

  def add_sse_subscriber(socket, store_id, authenticated = false, role = nil)
    @subscribers_mutex.synchronize do
      @sse_subscribers << { socket: socket, store_id: store_id, authenticated: authenticated, role: role }
    end
  end

  def remove_sse_subscriber(socket)
    @subscribers_mutex.synchronize do
      @sse_subscribers.reject! { |sub| sub[:socket] == socket }
    end
  end

  # AUTHENTICATION
  def login(pin, client_ip = 'unknown', login_tab = nil, requested_store_id = nil)
    clean_pin = pin.to_s.strip
    return { error: 'PIN obbligatorio' } if clean_pin.empty?

    ip_key = client_ip.to_s.empty? ? 'unknown' : client_ip.to_s
    now_ts = Time.now.to_i

    @login_mutex.synchronize do
      rec = @login_attempts[ip_key]
      if rec && rec[:locked_until].to_i > now_ts
        wait_secs = rec[:locked_until].to_i - now_ts
        return { error: "Troppi tentativi falliti. Riprova tra #{wait_secs} secondi.", rateLimited: true }
      end
    end

    db = get_db
    db.execute("DELETE FROM sessions WHERE expires_at <= ?", [Time.now.iso8601])
    users = db.execute("SELECT * FROM users")
    matched_user = users.find do |u|
      verify_pin_hash(clean_pin, u['salt'], u['pin_hash'])
    end

    # Controlla corrispondenza ruolo e sede senza rivelare se il PIN appartiene a un'altra sede/ruolo
    if matched_user
      tab = login_tab.to_s.strip
      if tab == 'superadmin' && matched_user['role'] != 'superadmin'
        matched_user = nil
      elsif tab == 'staff' && matched_user['role'] != 'superadmin'
        user_store = matched_user['store_id'].to_s.strip
        user_store = 'sant-agata' if user_store == 'santagata'
        req_store = requested_store_id.to_s.strip
        req_store = 'sant-agata' if req_store == 'santagata'
        if !req_store.empty? && !user_store.empty? && user_store != req_store
          matched_user = nil
        end
      end
    end

    if matched_user
      @login_mutex.synchronize { @login_attempts.delete(ip_key) }
      # Upgrade transparent degli hash legacy SHA-256 a PBKDF2
      unless matched_user['pin_hash'].to_s.start_with?('pbkdf2_sha256$')
        new_salt = SecureRandom.hex(16)
        new_hash = hash_pin(clean_pin, new_salt)
        db.execute("UPDATE users SET salt = ?, pin_hash = ? WHERE id = ?", [new_salt, new_hash, matched_user['id']])
      end

      token = SecureRandom.hex(32)
      expires = (Time.now + 86400 * 7).iso8601 # 7 days
      db.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", [token, matched_user['id'], expires])

      {
        success: true,
        token: token,
        user: {
          id: matched_user['id'],
          username: matched_user['username'],
          displayName: matched_user['display_name'],
          role: matched_user['role'],
          storeId: matched_user['store_id']
        }
      }
    else
      @login_mutex.synchronize do
        rec = @login_attempts[ip_key] || { count: 0, first_at: now_ts, locked_until: 0 }
        rec = { count: 0, first_at: now_ts, locked_until: 0 } if (now_ts - rec[:first_at]) > LOGIN_WINDOW_SECS
        rec[:count] += 1
        rec[:locked_until] = now_ts + LOGIN_LOCKOUT_SECS if rec[:count] >= MAX_LOGIN_FAILURES
        @login_attempts[ip_key] = rec
      end
      { error: 'PIN non valido' }
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def logout(token)
    return { success: true } unless token
    clean_token = token.to_s.dup.force_encoding('UTF-8').sub(/^Bearer\s+/i, '').strip
    return { success: true } if clean_token.empty?

    db = get_db
    db.execute("DELETE FROM sessions WHERE token = ?", [clean_token])
    { success: true }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def authenticate_token(token)
    return nil unless token
    clean_token = token.to_s.dup.force_encoding('UTF-8').sub(/^Bearer\s+/i, '').strip
    return nil if clean_token.empty?

    db = get_db
    now_iso = Time.now.iso8601
    db.execute("DELETE FROM sessions WHERE expires_at <= ?", [now_iso])
    row = db.get_first_row(<<-SQL, [clean_token, now_iso])
      SELECT u.id, u.username, u.display_name, u.role, u.store_id 
      FROM sessions s 
      JOIN users u ON s.user_id = u.id 
      WHERE s.token = ? AND s.expires_at > ?
    SQL
    return nil unless row

    {
      id: row['id'],
      username: row['username'],
      displayName: row['display_name'],
      role: row['role'],
      storeId: row['store_id']
    }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  # CONFIG
  def get_site_config
    db = get_db
    row = db.get_first_row("SELECT config_value FROM site_config WHERE config_key = 'main_config'")
    if row
      JSON.parse(row['config_value'])
    else
      {}
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def stripe_enabled?
    !ENV['STRIPE_SECRET_KEY'].to_s.strip.empty?
  end

  def get_public_site_config
    cfg = redact_public_config(get_site_config)
    cfg['onlinePaymentsEnabled'] = stripe_enabled?
    cfg
  end

  def update_site_config(new_config)
    return { error: 'Formato configurazione non valido' } unless new_config.is_a?(Hash)
    existing = get_site_config
    merged = Marshal.load(Marshal.dump(new_config))

    # Preserva eventuali segreti Instagram esistenti se il CMS salva senza reinserire il token
    clear_tok = merged.delete('clearInstagramToken') == true
    if clear_tok
      merged.delete('instagram_access_token')
      merged['instagram'].delete('accessToken') if merged['instagram'].is_a?(Hash)
    else
      existing_token = existing['instagram_access_token'] || existing.dig('instagram', 'accessToken')
      incoming_ig = merged['instagram'].is_a?(Hash) ? merged['instagram'] : {}
      incoming_token = merged['instagram_access_token'] || incoming_ig['accessToken']
      if incoming_token.to_s.strip.empty? && !existing_token.to_s.strip.empty?
        merged['instagram_access_token'] = existing_token
        merged['instagram'] = incoming_ig.merge('accessToken' => existing_token)
      end
    end

    # Validazione schemi URL CMS (blocca javascript: / vbscript:)
    if merged['contacts'].is_a?(Hash) && merged['contacts']['btn2Link']
      merged['contacts']['btn2Link'] = 'https://instagram.com/nip.burger' unless safe_http_or_relative_url?(merged['contacts']['btn2Link'])
    end
    %w[logoUrl heroVideoUrl heroVideoPoster smallSpacesPhoto1 smallSpacesPhoto2].each do |k|
      merged[k] = '' if merged[k] && !safe_http_or_relative_url?(merged[k])
    end

    db = get_db
    db.execute("INSERT OR REPLACE INTO site_config (config_key, config_value, updated_at) VALUES ('main_config', ?, CURRENT_TIMESTAMP)", [merged.to_json])
    public_cfg = redact_public_config(merged)
    broadcast_event('config_updated', public_cfg)
    { success: true, config: public_cfg }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  # STORES & SCHEDULES
  # wday: 0=Domenica, 1=Lunedì, 2=Martedì, 3=Mercoledì, 4=Giovedì, 5=Venerdì, 6=Sabato
  STORE_SCHEDULES_BACKEND = {
    'milano' => {
      name: 'Milano',
      wip: false,
      delivery_cutoff: 22 * 60 + 30,
      windows_by_day: (0..6).each_with_object({}) { |d, h| h[d] = [[11 * 60, 23 * 60]] }
    },
    'bologna' => {
      name: 'Bologna',
      wip: false,
      delivery_cutoff: 23 * 60,
      windows_by_day: {
        0 => [[19 * 60, 24 * 60 + 30]],
        1 => [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
        2 => [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
        3 => [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
        4 => [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
        5 => [[12 * 60, 15 * 60 + 30], [19 * 60, 24 * 60 + 30]],
        6 => [[12 * 60, 15 * 60 + 30], [19 * 60, 24 * 60 + 30]]
      }
    },
    'messina' => {
      name: 'Messina',
      wip: false,
      delivery_cutoff: 23 * 60,
      windows_by_day: {
        0 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        1 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        2 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        3 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        4 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        5 => [[12 * 60, 15 * 60], [19 * 60, 28 * 60]],
        6 => [[12 * 60, 15 * 60], [19 * 60, 28 * 60]]
      }
    },
    'ortigia' => {
      name: 'Ortigia, Siracusa',
      wip: true,
      delivery_cutoff: nil,
      windows_by_day: {}
    },
    'sant-agata' => {
      name: "Sant'Agata li Battiati",
      wip: false,
      delivery_cutoff: 23 * 60,
      windows_by_day: {
        0 => [[19 * 60, 23 * 60 + 30]],
        1 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        2 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        3 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        4 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        5 => [[12 * 60, 15 * 60], [19 * 60, 24 * 60]],
        6 => [[12 * 60, 15 * 60], [19 * 60, 24 * 60]]
      }
    },
    'catania' => {
      name: 'Catania',
      wip: false,
      delivery_cutoff: 23 * 60,
      windows_by_day: {
        0 => [[19 * 60, 23 * 60 + 15]],
        1 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
        2 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
        3 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
        4 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
        5 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
        6 => [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]]
      }
    }
  }.freeze

  def fmt_sched_min(m)
    mm = m % 1440
    format('%02d:%02d', mm / 60, mm % 60)
  end

  def store_open_status(store_id, now = Time.now, order_type = nil)
    sid = store_id.to_s.strip
    sid = 'sant-agata' if sid == 'santagata'
    cfg = STORE_SCHEDULES_BACKEND[sid]
    return { isOpen: true, isPickupOpen: true, isDeliveryOpen: true, isWip: false } unless cfg

    if cfg[:wip]
      return {
        isOpen: false,
        isPickupOpen: false,
        isDeliveryOpen: false,
        isWip: true,
        errorMessage: "La sede di #{cfg[:name]} è al momento chiusa (Work in progress per apertura nuova sede)."
      }
    end

    wday = now.wday
    mins = now.hour * 60 + now.min
    today_wins = cfg[:windows_by_day][wday] || []
    prev_wday = (wday + 6) % 7
    prev_wins = cfg[:windows_by_day][prev_wday] || []

    today_match = today_wins.find { |s, e| mins >= s && mins < e }
    prev_match = prev_wins.find { |s, e| e > 1440 && (mins + 1440) >= s && (mins + 1440) < e }
    pickup_match = today_match || prev_match
    is_pickup_open = !pickup_match.nil?

    cutoff = cfg[:delivery_cutoff]
    cutoff_label = cutoff ? fmt_sched_min(cutoff) : nil
    # Delivery with rider ends strictly at delivery_cutoff on today's shifts; post-midnight rollovers are pickup-only
    is_delivery_open = !today_match.nil? && (cutoff.nil? || mins < cutoff)

    if order_type.to_s == 'domicilio'
      if is_delivery_open
        effective_close = cutoff ? [today_match[1], cutoff].min : today_match[1]
        return {
          isOpen: true,
          isPickupOpen: true,
          isDeliveryOpen: true,
          isWip: false,
          closesAt: fmt_sched_min(effective_close),
          deliveryCutoff: cutoff_label
        }
      elsif is_pickup_open
        return {
          isOpen: false,
          isPickupOpen: true,
          isDeliveryOpen: false,
          isWip: false,
          closesAt: fmt_sched_min(pickup_match[1]),
          deliveryCutoff: cutoff_label,
          errorMessage: "Le ordinazioni a domicilio con rider per #{cfg[:name]} sono attive fino alle #{cutoff_label}. Puoi ancora ordinare con Ritiro in Sede fino alle #{fmt_sched_min(pickup_match[1])}."
        }
      end
    elsif is_pickup_open
      return {
        isOpen: true,
        isPickupOpen: true,
        isDeliveryOpen: is_delivery_open,
        isWip: false,
        closesAt: fmt_sched_min(pickup_match[1]),
        deliveryCutoff: cutoff_label
      }
    end

    next_today = today_wins.find { |s, _| s > mins }
    next_msg = if next_today
                 "Riapre oggi alle #{fmt_sched_min(next_today[0])}"
               else
                 tomorrow_wins = cfg[:windows_by_day][(wday + 1) % 7] || []
                 tomorrow_wins.any? ? "Riapre domani alle #{fmt_sched_min(tomorrow_wins[0][0])}" : "Attualmente chiusa"
               end

    today_str = today_wins.empty? ? 'Chiuso oggi' : today_wins.map { |s, e| "#{fmt_sched_min(s)}-#{fmt_sched_min(e)}" }.join(' / ')
    {
      isOpen: false,
      isPickupOpen: false,
      isDeliveryOpen: false,
      isWip: false,
      deliveryCutoff: cutoff_label,
      errorMessage: "Ordinazioni attualmente chiuse per #{cfg[:name]} (Orari di oggi: #{today_str}). #{next_msg}."
    }
  end

  def valid_today_slot?(store_id, order_type, slot_str, now = Time.now)
    sid = store_id.to_s.strip
    sid = 'sant-agata' if sid == 'santagata'
    cfg = STORE_SCHEDULES_BACKEND[sid]
    return false unless cfg && !cfg[:wip]

    m = slot_str.to_s.strip.match(/\A(\d{2}):(\d{2})[–-](\d{2}):(\d{2})\z/)
    return false unless m

    sh, sm, eh, em = m[1].to_i, m[2].to_i, m[3].to_i, m[4].to_i
    return false if sh > 23 || sm >= 60 || eh > 24 || em >= 60

    start_min = sh * 60 + sm
    end_min = eh * 60 + em
    end_min = 1440 if eh == 0 && em == 0 && start_min > 1380
    return false unless (end_min - start_min) == 15 && (start_min % 15) == 0 && end_min <= 1440

    now_mins = now.hour * 60 + now.min
    return false if start_min < now_mins # Non prenotabile nel passato

    today_wins = cfg[:windows_by_day][now.wday] || []
    cutoff = cfg[:delivery_cutoff]

    today_wins.any? do |w_start, w_end|
      effective_end = [w_end, 1440].min
      effective_end = [effective_end, cutoff].min if order_type.to_s == 'domicilio' && cutoff
      start_min >= w_start && end_min <= effective_end
    end
  end

  MAX_ORDERS_PER_SLOT = 8

  def normalize_slot_label(slot_str)
    slot_str.to_s.strip.tr('-', '–')
  end

  def slot_booking_counts(store_id, now = Time.now, db = nil)
    own_db = db.nil?
    conn = db || get_db
    sid = store_id.to_s.strip
    sid = 'sant-agata' if sid == 'santagata'
    today_date = now.strftime('%Y-%m-%d')
    rows = conn.execute(
      "SELECT scheduled_slot, COUNT(*) AS cnt FROM orders WHERE store_id = ? AND is_scheduled = 1 AND COALESCE(status, '') != 'annullato' AND scheduled_slot IS NOT NULL AND DATE(created_at, 'localtime') = ? GROUP BY scheduled_slot",
      [sid, today_date]
    )
    counts = Hash.new(0)
    rows.each do |r|
      key = normalize_slot_label(r['scheduled_slot'])
      counts[key] += r['cnt'].to_i unless key.empty?
    end
    counts
  ensure
    conn&.close if own_db
  end

  def get_slot_availability(store_id, now = Time.now)
    counts = slot_booking_counts(store_id, now)
    slots = {}
    counts.each do |slot_label, cnt|
      slots[slot_label] = {
        count: cnt,
        remaining: [MAX_ORDERS_PER_SLOT - cnt, 0].max,
        full: cnt >= MAX_ORDERS_PER_SLOT
      }
    end
    {
      success: true,
      maxPerSlot: MAX_ORDERS_PER_SLOT,
      slots: slots
    }
  end

  def get_stores
    db = get_db
    stores = db.execute("SELECT * FROM stores ORDER BY id ASC")
    stores.map do |s|
      {
        id: s['id'],
        name: s['name'],
        city: s['city'],
        address: s['address'],
        phone: s['phone'],
        priceLabel: s['price_label'],
        priceTier: s['price_tier'],
        status: s['status'],
        rating: s['rating'].to_f,
        reviewsCount: s['reviews_count'].to_i
      }
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def update_store_phones(phones_map)
    return { error: 'Formato non valido' } unless phones_map.is_a?(Hash)
    db = get_db
    phones_map.each do |store_id, phone_val|
      clean_id = store_id.to_s.strip
      clean_phone = phone_val.to_s.strip[0, 40]
      next if clean_id.empty?
      db.execute("UPDATE stores SET phone = ? WHERE id = ?", [clean_phone, clean_id])
      db.execute("UPDATE stores SET phone = ? WHERE id = 'santagata'", [clean_phone]) if clean_id == 'sant-agata'
    end
    broadcast_event('stores_updated', { storePhones: phones_map })
    { success: true, storePhones: phones_map }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  # MENU & INVENTORY
  def get_menu(store_id = nil)
    db = get_db
    products = db.execute("SELECT * FROM products ORDER BY sort_order ASC, rowid ASC")

    # Store price overrides: map product_id => { store_id => price }
    all_store_prices = Hash.new { |h, k| h[k] = {} }
    db.execute("SELECT store_id, product_id, price FROM store_product_prices").each do |row|
      val = row['price'].to_f
      all_store_prices[row['product_id']][row['store_id']] = val if val > 0
    end

    # Store availability
    availability = {}
    if store_id
      db.execute("SELECT product_id, is_available FROM store_inventory WHERE store_id = ?", [store_id]).each do |row|
        availability[row['product_id']] = row['is_available'] == 1
      end
    end

    products.map do |p|
      pid = p['id']
      sp_map = all_store_prices[pid]
      price = (store_id && sp_map[store_id]) ? sp_map[store_id] : p['base_price'].to_f
      is_avail = availability.key?(pid) ? availability[pid] : (p['available'].nil? ? true : p['available'] == 1)

      {
        id: pid,
        name: p['name'],
        tagline: p['tagline'] || '',
        category: p['category'],
        description: p['description'] || '',
        basePrice: p['base_price'].to_f,
        price: p['base_price'].to_f,
        effectivePrice: price,
        storePrices: sp_map,
        image: p['image'] || '',
        badge: p['badge'] || '',
        badgeColor: p['badge_color'] || '',
        calories: p['calories'] || '',
        available: p['available'].nil? ? true : p['available'] == 1,
        isSpicy: p['is_spicy'] == 1,
        isPopular: p['is_popular'] == 1,
        isGta: p['is_gta'] == 1,
        pattyLock: p['patty_lock'],
        isAvailable: is_avail,
        removableIngredients: (JSON.parse(p['removable_ingredients_json']) rescue []),
        extraToppings: (JSON.parse(p['extra_toppings_json']) rescue []),
        sizeOptions: (JSON.parse(p['size_options_json']) rescue []),
        allergens: (JSON.parse(p['allergens_json']) rescue nil),
        haccpNote: p['haccp_note'] || ''
      }
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def get_store_availability(store_id)
    db = get_db
    rows = db.execute("SELECT product_id, is_available FROM store_inventory WHERE store_id = ?", [store_id])
    map = {}
    rows.each { |r| map[r['product_id']] = r['is_available'] == 1 }
    map
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def set_store_availability(store_id, product_id, is_available)
    db = get_db
    val = is_available ? 1 : 0
    db.execute("INSERT OR REPLACE INTO store_inventory (store_id, product_id, is_available, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)", [store_id, product_id, val])
    
    broadcast_event('inventory_updated', { storeId: store_id, productId: product_id, isAvailable: is_available }, store_id)
    { success: true, storeId: store_id, productId: product_id, isAvailable: is_available }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def save_product(product_data, store_prices = {})
    db = get_db
    pid = product_data['id'].to_s.strip
    pid = "nip-custom-#{SecureRandom.hex(4)}" if pid.empty?
    name = product_data['name'].to_s.strip
    tagline = product_data['tagline'].to_s.strip
    category = product_data['category'].to_s.strip
    desc = product_data['description'].to_s.strip
    base_price = (product_data['price'] || product_data['basePrice']).to_f
    image = product_data['image'].to_s.strip
    is_spicy = product_data['isSpicy'] ? 1 : 0
    is_popular = product_data['isPopular'] ? 1 : 0
    badge = product_data['badge'].to_s.strip
    badge_color = product_data['badgeColor'].to_s.strip
    calories = product_data['calories'].to_s.strip
    available = product_data.key?('available') ? (product_data['available'] ? 1 : 0) : 1
    rem_json = (product_data['removableIngredients'] || []).to_json
    ext_json = (product_data['extraToppings'] || []).to_json
    siz_json = (product_data['sizeOptions'] || []).to_json
    alg_json = product_data['allergens'].nil? ? nil : product_data['allergens'].to_json
    haccp_note = product_data['haccpNote'].to_s.strip
    is_gta = product_data['isGta'] ? 1 : 0
    patty_lock = product_data['pattyLock']
    sort_order = product_data['sortOrder'] ? product_data['sortOrder'].to_i : 0

    existing = db.get_first_row("SELECT sort_order FROM products WHERE id = ?", [pid])
    sort_order = existing['sort_order'].to_i if existing && !product_data.key?('sortOrder')

    db.execute(<<-SQL, [pid, name, tagline, category, desc, base_price, image, is_spicy, is_popular, sort_order, badge, badge_color, calories, available, rem_json, ext_json, siz_json, alg_json, haccp_note, is_gta, patty_lock])
      INSERT OR REPLACE INTO products (
        id, name, tagline, category, description, base_price, image, is_spicy, is_popular, sort_order,
        badge, badge_color, calories, available, removable_ingredients_json, extra_toppings_json, size_options_json, allergens_json, haccp_note, is_gta, patty_lock
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    SQL

    effective_prices = store_prices.is_a?(Hash) && !store_prices.empty? ? store_prices : (product_data['storePrices'] || {})
    if effective_prices.is_a?(Hash)
      effective_prices.each do |sid, p_val|
        if p_val.nil? || p_val.to_s.strip.empty? || p_val.to_f <= 0
          db.execute("DELETE FROM store_product_prices WHERE store_id = ? AND product_id = ?", [sid, pid])
        else
          db.execute("INSERT OR REPLACE INTO store_product_prices (store_id, product_id, price) VALUES (?, ?, ?)", [sid, pid, p_val.to_f])
        end
      end
    end

    broadcast_event('menu_updated', { productId: pid, action: 'save' })
    { success: true, productId: pid }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def delete_product(product_id)
    db = get_db
    db.execute("DELETE FROM products WHERE id = ?", [product_id])
    broadcast_event('menu_updated', { productId: product_id, action: 'delete' })
    { success: true, productId: product_id }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def reset_menu(products_list)
    return { error: 'Lista prodotti non valida' } unless products_list.is_a?(Array) && !products_list.empty?
    db = get_db
    insert_sql = <<-SQL
      INSERT INTO products (
        id, name, tagline, category, description, base_price, image, is_spicy, is_popular, sort_order,
        badge, badge_color, calories, available, removable_ingredients_json, extra_toppings_json, size_options_json, allergens_json, haccp_note, is_gta, patty_lock
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    SQL
    db.transaction do
      db.execute("DELETE FROM store_product_prices")
      db.execute("DELETE FROM store_inventory")
      db.execute("DELETE FROM products")
      products_list.each_with_index do |p, idx|
        db.execute(insert_sql, [
          p['id'], p['name'].to_s, p['tagline'].to_s, p['category'].to_s, p['description'].to_s,
          (p['price'] || p['basePrice']).to_f, p['image'].to_s,
          p['isSpicy'] ? 1 : 0, p['isPopular'] ? 1 : 0, idx,
          p['badge'].to_s, p['badgeColor'].to_s, p['calories'].to_s,
          p.key?('available') ? (p['available'] ? 1 : 0) : 1,
          (p['removableIngredients'] || []).to_json,
          (p['extraToppings'] || []).to_json,
          (p['sizeOptions'] || []).to_json,
          p['allergens'].nil? ? nil : p['allergens'].to_json,
          p['haccpNote'].to_s,
          p['isGta'] ? 1 : 0,
          p['pattyLock']
        ])
      end
    end
    broadcast_event('menu_updated', { action: 'reset' })
    { success: true, count: products_list.size }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  DELIVERY_ZONES_BACKEND = {
    'catania' => { max_km: 5.0, valid_caps: ['95121', '95122', '95123', '95124', '95125', '95126', '95127', '95128', '95129', '95131'] },
    'sant-agata' => { max_km: 5.0, valid_caps: ['95030', '95027', '95037', '95041', '95039'] },
    'santagata' => { max_km: 5.0, valid_caps: ['95030', '95027', '95037', '95041', '95039'] },
    'ortigia' => { max_km: 5.0, valid_caps: ['96100'] },
    'messina' => { max_km: 5.0, valid_caps: ['98121', '98122', '98123', '98124', '98125'] },
    'bologna' => { max_km: 5.0, valid_caps: ['40121', '40122', '40123', '40124', '40125', '40126', '40131', '40134'] },
    'milano' => { max_km: 5.0, valid_caps: ['20121', '20122', '20123', '20124', '20135', '20136', '20144', '20145'] }
  }

  # PAYMENTS & STRIPE
  def create_stripe_checkout_session(order_id:, total_eur:, store_name:, tracking_token:)
    secret_key = ENV['STRIPE_SECRET_KEY'].to_s.strip
    return { error: 'Pagamenti online Stripe non configurati sul server' } if secret_key.empty?

    app_url = ENV.fetch('APP_URL', ENV.fetch('NEXT_PUBLIC_APP_URL', 'http://localhost:3000')).sub(%r{/+\z}, '')
    amount_cents = (total_eur.to_f * 100).round
    return { error: 'Importo non valido per Stripe' } if amount_cents < 50

    uri = URI('https://api.stripe.com/v1/checkout/sessions')
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true
    http.open_timeout = 5
    http.read_timeout = 10

    req = Net::HTTP::Post.new(uri.request_uri)
    req.basic_auth(secret_key, '')
    req.set_form_data(
      'mode' => 'payment',
      'payment_method_types[0]' => 'card',
      'client_reference_id' => order_id,
      'metadata[order_id]' => order_id,
      'line_items[0][price_data][currency]' => 'eur',
      'line_items[0][price_data][product_data][name]' => "Ordine Nip Burger #{order_id} (#{store_name})",
      'line_items[0][price_data][unit_amount]' => amount_cents.to_s,
      'line_items[0][quantity]' => '1',
      'success_url' => "#{app_url}/?paid_order=#{CGI.escape(order_id)}&token=#{CGI.escape(tracking_token)}",
      'cancel_url' => "#{app_url}/?canceled_order=#{CGI.escape(order_id)}"
    )

    res = http.request(req)
    parsed = (JSON.parse(res.body) rescue {})
    if res.is_a?(Net::HTTPSuccess) && parsed['url']
      { success: true, sessionId: parsed['id'], url: parsed['url'] }
    else
      err = parsed.dig('error', 'message') || "Errore Stripe HTTP #{res.code}"
      { error: err }
    end
  rescue => e
    { error: "Connessione Stripe non riuscita: #{e.message}" }
  end

  def handle_stripe_webhook(raw_body, sig_header)
    webhook_secret = ENV['STRIPE_WEBHOOK_SECRET'].to_s.strip
    return { error: 'STRIPE_WEBHOOK_SECRET non configurato' } if webhook_secret.empty?
    return { error: 'Firma Stripe mancante' } if sig_header.to_s.strip.empty?

    parts = {}
    sig_header.to_s.split(',').each do |kv|
      k, v = kv.strip.split('=', 2)
      parts[k] = v
    end
    timestamp = parts['t'].to_s
    v1_sig = parts['v1'].to_s
    return { error: 'Header Stripe-Signature non valido' } if timestamp.empty? || v1_sig.empty?

    age = (Time.now.to_i - timestamp.to_i).abs
    return { error: 'Timestamp webhook scaduto' } if age > 300

    expected = OpenSSL::HMAC.hexdigest('SHA256', webhook_secret, "#{timestamp}.#{raw_body}")
    return { error: 'Firma webhook non valida' } unless secure_compare_str(expected, v1_sig)

    event = JSON.parse(raw_body)
    event_type = event['type'].to_s
    obj = event.dig('data', 'object') || {}

    if %w[checkout.session.completed checkout.session.async_payment_succeeded].include?(event_type) && obj['payment_status'] == 'paid'
      order_id = obj.dig('metadata', 'order_id') || obj['client_reference_id']
      amount_total = obj['amount_total'].to_i
      if order_id && !order_id.to_s.empty?
        db = get_db
        row = db.get_first_row("SELECT id, store_id, total FROM orders WHERE id = ?", [order_id])
        if row && (row['total'].to_f * 100).round == amount_total
          pi_id = obj['payment_intent'].to_s
          db.execute(
            "UPDATE orders SET payment_status = 'PAID', payment_method_label = 'Carta Online (Stripe • Verificata)', stripe_payment_intent_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [pi_id.empty? ? nil : pi_id, order_id]
          )
          broadcast_event('order_status_updated', { orderId: order_id, storeId: row['store_id'], status: 'ricevuto', paymentStatus: 'PAID' }, row['store_id'])
        end
      end
    end
    { received: true }
  rescue JSON::ParserError
    { error: 'Payload webhook non valido' }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def create_payment_intent(amount, currency = 'eur', metadata = {})
    return { error: 'Stripe non configurato' } unless stripe_enabled?
    { success: true, mode: 'checkout_session_required', amount: amount, currency: currency }
  end

  # ORDERS
  STORE_MULTIPLIERS_BACKEND = {
    'catania' => 1.0,
    'sant-agata' => 1.0,
    'ortigia' => 1.05,
    'messina' => 1.0,
    'bologna' => 1.10,
    'milano' => 1.20
  }.freeze

  MENU_FRIES_OPTIONS_BACKEND = {
    'Classiche' => 0.0,
    'Dolci' => 1.0
  }.freeze

  MENU_DRINK_OPTIONS_BACKEND = {
    'Coca Cola' => 0.0,
    'Coca Cola Zero' => 0.0,
    'Fanta' => 0.0,
    'Sprite' => 0.0,
    'Lemon Soda' => 0.0,
    'Chinotto' => 0.0,
    'Acqua Naturale' => 0.0,
    'Acqua Frizzante' => 0.0,
    'Birra 33CL' => 0.0
  }.freeze

  BURGER_DIET_OPTIONS_BACKEND = {
    'Classico' => 0.0,
    'Vegano' => 1.5,
    'Senza Glutine' => 2.0,
    'Senza Glutine e Vegano' => 2.0
  }.freeze

  BURGER_EXTRAS_BACKEND = {
    'Fried Eggo' => 1.5,
    'Jalapenos' => 0.5,
    'Bacon' => 1.0,
    'Bacon Jam' => 2.0,
    'Onions' => 0.5,
    'Lettuce' => 0.5,
    'Tomato' => 0.5,
    'Pickles' => 0.5,
    'Ufo Burger' => 2.0
  }.freeze

  def apply_store_multiplier(amount, mult)
    val = amount.to_f
    return (val * 100.0).round / 100.0 if mult.nil? || (mult - 1.0).abs < 1e-6
    (val * mult * 10.0).round / 10.0
  end

  def create_order(params)
    db = get_db
    store_id = params['storeId'].to_s.strip
    store_row = db.get_first_row("SELECT * FROM stores WHERE id = ?", [store_id])
    return { error: 'Sede non valida' } unless store_row

    order_type = params['orderType'] == 'domicilio' ? 'domicilio' : 'asporto'
    requested_slot = params['scheduledSlot'].to_s.strip.tr('–', '-')
    is_scheduled = !requested_slot.empty?

    open_check = store_open_status(store_id, Time.now, order_type)
    if is_scheduled
      return { error: open_check[:errorMessage] } if open_check[:isWip]
      unless valid_today_slot?(store_id, order_type, params['scheduledSlot'], Time.now)
        return { error: 'Fascia oraria non valida, già passata o non disponibile per oggi.' }
      end
    else
      unless open_check[:isOpen]
        return { error: open_check[:errorMessage] }
      end
    end
    cust_name = params['customerName'].to_s.strip
    cust_phone = params['customerPhone'].to_s.strip
    return { error: 'Nome cliente obbligatorio' } if cust_name.empty?
    return { error: 'Telefono cliente obbligatorio' } if cust_phone.empty?

    address = order_type == 'domicilio' ? params['address'].to_s.strip : nil
    cap = order_type == 'domicilio' ? params['deliveryCap'].to_s.strip : nil
    extra = order_type == 'domicilio' ? params['deliveryExtra'].to_s.strip : nil

    if order_type == 'domicilio'
      if address.nil? || address.empty?
        return { error: 'Indirizzo di consegna obbligatorio' }
      end
      if cap.nil? || cap.empty?
        return { error: 'CAP di consegna obbligatorio a 5 cifre' }
      end
      zone_info = DELIVERY_ZONES_BACKEND[store_id]
      if zone_info && !zone_info[:valid_caps].include?(cap)
        return { error: "L'indirizzo indicato (CAP #{cap}) è fuori dal raggio di consegna di #{zone_info[:max_km]} km per la sede di #{store_row['name']}. Scegli 'Ritiro in Sede' o verifica l'indirizzo." }
      end
    end

    # Payment method validation
    payment_method = params['paymentMethod'].to_s.strip
    allowed_methods = %w[cash pos_delivery card apple_pay paypal stripe]
    payment_method = 'cash' unless allowed_methods.include?(payment_method)
    if payment_method == 'stripe' && !stripe_enabled?
      return { error: 'Gateway Stripe non attivo. Seleziona Carta di Credito, Apple Pay / Google Pay o PayPal.' }
    end
    if order_type == 'asporto' && payment_method == 'pos_delivery'
      payment_method = 'cash'
    end

    # Regola anti-overbooking: le prenotazioni orarie di oggi richiedono pagamento online immediato
    online_methods = %w[card apple_pay paypal stripe]
    if is_scheduled && !online_methods.include?(payment_method)
      return { error: 'Per prenotare una fascia oraria oggi è obbligatorio pagare subito online (Carta, Apple Pay / Google Pay o PayPal). Contanti e pagamento alla consegna non sono consentiti per evitare overbooking.' }
    end

    payment_status = case payment_method
                     when 'cash'
                       order_type == 'asporto' ? 'ALLA_CASSA' : 'CONTANTI_ALLA_CONSEGNA'
                     when 'pos_delivery'
                       'POS_ALLA_CONSEGNA'
                     when 'card', 'apple_pay', 'paypal'
                       'PAID'
                     when 'stripe'
                       'PENDING_STRIPE_VERIFICATION'
                     else
                       'PENDING'
                     end

    payment_label = case payment_method
                    when 'cash'
                      order_type == 'asporto' ? 'Alla Cassa (al Ritiro)' : 'Contanti alla Consegna'
                    when 'pos_delivery'
                      'POS Portatile al Rider'
                    when 'card'
                      'Carta Online (Pagata ✓)'
                    when 'apple_pay'
                      'Apple Pay / Google Pay (Pagato ✓)'
                    when 'paypal'
                      'PayPal (Pagato ✓)'
                    when 'stripe'
                      'Carta Online (Stripe • In attesa verifica)'
                    else
                      'Da definire'
                    end

    # Server-side price calculation
    raw_items = params['items'] || []
    return { error: 'Carrello vuoto' } if raw_items.empty?

    # Check store inventory availability
    unavail = []
    verified_items = []
    subtotal = 0.0

    mult = STORE_MULTIPLIERS_BACKEND[store_id] || 1.0

    raw_items.each do |item|
      pid = item['id'].to_s.strip
      p_row = if !pid.empty?
                db.get_first_row("SELECT * FROM products WHERE id = ?", [pid])
              else
                db.get_first_row("SELECT * FROM products WHERE name = ?", [item['name'].to_s])
              end
      resolved_pid = p_row ? p_row['id'] : pid

      inv = resolved_pid && !resolved_pid.empty? ? db.get_first_row("SELECT is_available FROM store_inventory WHERE store_id = ? AND product_id = ?", [store_id, resolved_pid]) : nil
      if inv && inv['is_available'] == 0
        unavail << (p_row ? p_row['name'] : item['name'] || resolved_pid)
      end

      qty = [[item['quantity'].to_i, 1].max, 20].min
      extras = (item['extras'] || []).first(12)

      if p_row
        price_row = db.get_first_row("SELECT price FROM store_product_prices WHERE store_id = ? AND product_id = ?", [store_id, p_row['id']])
        base_p = price_row ? price_row['price'].to_f : apply_store_multiplier(p_row['base_price'].to_f, mult)

        is_combo = (p_row['category'] == 'combo')
        has_burger_opts = is_combo || p_row['category'] == 'burgers'

        fries_label = is_combo ? item['friesOption'] : nil
        fries_p = (is_combo && fries_label && MENU_FRIES_OPTIONS_BACKEND.key?(fries_label)) ? apply_store_multiplier(MENU_FRIES_OPTIONS_BACKEND[fries_label], mult) : 0.0

        drink_label = is_combo ? item['drinkOption'] : nil
        drink_p = (is_combo && drink_label && MENU_DRINK_OPTIONS_BACKEND.key?(drink_label)) ? apply_store_multiplier(MENU_DRINK_OPTIONS_BACKEND[drink_label], mult) : 0.0

        size_opts = (JSON.parse(p_row['size_options_json'] || '[]') rescue [])
        matched_size = size_opts.find { |s| s['label'] == item['size'] }
        size_p = matched_size ? apply_store_multiplier(matched_size['priceDelta'].to_f, mult) : 0.0

        diet_label = has_burger_opts ? item['dietOption'] : nil
        diet_p = (has_burger_opts && diet_label && BURGER_DIET_OPTIONS_BACKEND.key?(diet_label)) ? apply_store_multiplier(BURGER_DIET_OPTIONS_BACKEND[diet_label], mult) : 0.0

        db_extras = (JSON.parse(p_row['extra_toppings_json'] || '[]') rescue [])
        extras_cost = extras.sum do |extra_name|
          found = db_extras.find { |ex| ex['name'] == extra_name }
          if found
            apply_store_multiplier(found['price'].to_f, mult)
          elsif has_burger_opts && BURGER_EXTRAS_BACKEND.key?(extra_name)
            apply_store_multiplier(BURGER_EXTRAS_BACKEND[extra_name], mult)
          else
            0.0
          end
        end

        item_unit_price = (base_p + fries_p + drink_p + size_p + diet_p + extras_cost).round(2)
      else
        return { error: "Prodotto non trovato nel catalogo: #{item['name'].to_s[0, 60]}" }
      end

      item_total = (item_unit_price * qty).round(2)
      subtotal = (subtotal + item_total).round(2)

      verified_items << {
        id: resolved_pid,
        name: p_row ? p_row['name'] : item['name'],
        price: item_unit_price,
        quantity: qty,
        friesOption: (p_row && p_row['category'] == 'combo') ? (item['friesOption'] || 'Classiche') : nil,
        drinkOption: (p_row && p_row['category'] == 'combo') ? (MENU_DRINK_OPTIONS_BACKEND.key?(item['drinkOption']) ? item['drinkOption'] : 'Coca Cola') : nil,
        size: item['size'],
        dietOption: (p_row && %w[combo burgers].include?(p_row['category'])) ? (item['dietOption'] || 'Classico') : nil,
        extras: extras,
        removed: (item['removed'] || []).first(10),
        notes: item['notes'].to_s[0, 150]
      }
    end

    if unavail.any?
      return { error: "I seguenti prodotti sono esauriti presso questa sede: #{unavail.join(', ')}" }
    end

    discount = 0.0
    delivery_fee = (order_type == 'domicilio') ? (subtotal >= 25.0 ? 0.0 : 2.50) : 0.0
    total = (subtotal - discount + delivery_fee).round(2)

    order_id = "NIP-#{SecureRandom.alphanumeric(6).upcase}"
    tracking_token = SecureRandom.hex(16)

    normalized_slot = is_scheduled ? normalize_slot_label(params['scheduledSlot']) : nil

    if is_scheduled
      counts = slot_booking_counts(store_id, Time.now, db)
      if counts[normalized_slot] >= MAX_ORDERS_PER_SLOT
        return { error: "La fascia oraria #{normalized_slot} è al completo (massimo #{MAX_ORDERS_PER_SLOT} ordini raggiunti per oggi). Scegli un altro orario." }
      end
    end

    db.execute("BEGIN IMMEDIATE")
    in_tx = true
    if is_scheduled
      tx_counts = slot_booking_counts(store_id, Time.now, db)
      if tx_counts[normalized_slot] >= MAX_ORDERS_PER_SLOT
        db.execute("ROLLBACK")
        in_tx = false
        return { error: "La fascia oraria #{normalized_slot} è al completo (massimo #{MAX_ORDERS_PER_SLOT} ordini raggiunti per oggi). Scegli un altro orario." }
      end
    end

    db.execute(<<-SQL, [order_id, store_id, store_row['name'], order_type, cust_name, cust_phone, address, cap, extra, payment_method, payment_status, payment_label, 'ricevuto', subtotal, discount, delivery_fee, total, verified_items.to_json, tracking_token, is_scheduled ? 1 : 0, normalized_slot])
      INSERT INTO orders (
        id, store_id, store_name, order_type, customer_name, customer_phone,
        address, delivery_cap, delivery_extra, payment_method, payment_status,
        payment_method_label, status, subtotal, discount, delivery_fee, total, items_json, tracking_token, is_scheduled, scheduled_slot
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    SQL
    db.execute("COMMIT")
    in_tx = false

    created_order = {
      id: order_id,
      trackingToken: tracking_token,
      storeId: store_id,
      storeName: store_row['name'],
      orderType: order_type,
      isScheduled: is_scheduled,
      scheduledSlot: normalized_slot,
      customerName: cust_name,
      customerPhone: cust_phone,
      address: address,
      deliveryCap: cap,
      deliveryExtra: extra,
      paymentMethod: payment_method,
      paymentStatus: payment_status,
      paymentMethodLabel: payment_label,
      status: 'ricevuto',
      subtotal: subtotal,
      discount: discount,
      deliveryFee: delivery_fee,
      total: total,
      items: verified_items,
      createdAt: Time.now.iso8601
    }

    checkout_url = nil
    if payment_method == 'stripe'
      stripe_res = create_stripe_checkout_session(
        order_id: order_id,
        total_eur: total,
        store_name: store_row['name'],
        tracking_token: tracking_token
      )
      if stripe_res[:error]
        db.execute("DELETE FROM orders WHERE id = ?", [order_id])
        return { error: stripe_res[:error] }
      end
      checkout_url = stripe_res[:url]
    end

    # Broadcast real-time event to Store Kitchen KDS & Superadmin
    broadcast_event('new_order', created_order, store_id)

    res = { success: true, order: created_order }
    res[:checkoutUrl] = checkout_url if checkout_url
    res
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def mask_customer_name(name)
    parts = name.to_s.strip.split(/\s+/)
    return 'Cliente' if parts.empty?
    return parts[0] if parts.size == 1
    "#{parts[0]} #{parts[1][0]}."
  end

  def get_orders(store_id = nil, limit = 50, caller_user = nil)
    db = get_db
    effective_store = store_id
    if caller_user && caller_user[:role] != 'superadmin' && caller_user[:storeId]
      effective_store = caller_user[:storeId]
      effective_store = 'sant-agata' if effective_store == 'santagata'
    end

    query = "SELECT * FROM orders"
    params = []

    if effective_store && effective_store != 'all'
      query += " WHERE store_id = ?"
      params << effective_store
    end

    query += " ORDER BY created_at DESC LIMIT ?"
    params << [[limit.to_i, 1].max, 200].min

    rows = db.execute(query, params)
    rows.map do |r|
      {
        id: r['id'],
        storeId: r['store_id'],
        storeName: r['store_name'],
        orderType: r['order_type'],
        isScheduled: r['is_scheduled'].to_i == 1,
        scheduledSlot: r['scheduled_slot'],
        customerName: r['customer_name'],
        customerPhone: r['customer_phone'],
        address: r['address'],
        deliveryCap: r['delivery_cap'],
        deliveryExtra: r['delivery_extra'],
        paymentMethod: r['payment_method'],
        paymentStatus: r['payment_status'],
        paymentMethodLabel: r['payment_method_label'],
        refundStatus: r['refund_status'] || 'NONE',
        refundAmount: r['refund_amount'].to_f,
        refundReason: r['refund_reason'],
        refundId: r['refund_id'],
        refundedAt: r['refunded_at'],
        refundedBy: r['refunded_by'],
        status: r['status'],
        subtotal: r['subtotal'].to_f,
        discount: r['discount'].to_f,
        deliveryFee: r['delivery_fee'].to_f,
        total: r['total'].to_f,
        items: (JSON.parse(r['items_json'] || '[]') rescue []),
        createdAt: r['created_at']
      }
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def get_order_by_id(order_id, caller_user = nil, tracking_token = nil)
    db = get_db
    r = db.get_first_row("SELECT * FROM orders WHERE id = ?", [order_id.to_s.strip])
    return { not_found: true } unless r

    if tracking_token && !tracking_token.to_s.empty? && secure_compare_str(tracking_token.to_s, r['tracking_token'].to_s)
      return {
        success: true,
        order: {
          id: r['id'],
          storeId: r['store_id'],
          storeName: r['store_name'],
          orderType: r['order_type'],
          isScheduled: r['is_scheduled'].to_i == 1,
          scheduledSlot: r['scheduled_slot'],
          customerName: mask_customer_name(r['customer_name']),
          paymentMethod: r['payment_method'],
          paymentStatus: r['payment_status'],
          paymentMethodLabel: r['payment_method_label'],
          refundStatus: r['refund_status'] || 'NONE',
          refundAmount: r['refund_amount'].to_f,
          refundReason: r['refund_reason'],
          refundId: r['refund_id'],
          refundedAt: r['refunded_at'],
          refundedBy: r['refunded_by'],
          status: r['status'],
          subtotal: r['subtotal'].to_f,
          discount: r['discount'].to_f,
          deliveryFee: r['delivery_fee'].to_f,
          total: r['total'].to_f,
          items: (JSON.parse(r['items_json'] || '[]') rescue []),
          createdAt: r['created_at']
        }
      }
    end

    if caller_user
      user_store = caller_user[:storeId] == 'santagata' ? 'sant-agata' : caller_user[:storeId]
      if caller_user[:role] != 'superadmin' && user_store && r['store_id'] != user_store
        return { forbidden: true, error: 'Accesso negato per questa sede' }
      end
      return {
        success: true,
        order: {
          id: r['id'],
          storeId: r['store_id'],
          storeName: r['store_name'],
          orderType: r['order_type'],
          isScheduled: r['is_scheduled'].to_i == 1,
          scheduledSlot: r['scheduled_slot'],
          customerName: r['customer_name'],
          customerPhone: r['customer_phone'],
          address: r['address'],
          deliveryCap: r['delivery_cap'],
          deliveryExtra: r['delivery_extra'],
          paymentMethod: r['payment_method'],
          paymentStatus: r['payment_status'],
          paymentMethodLabel: r['payment_method_label'],
          refundStatus: r['refund_status'] || 'NONE',
          refundAmount: r['refund_amount'].to_f,
          refundReason: r['refund_reason'],
          refundId: r['refund_id'],
          refundedAt: r['refunded_at'],
          refundedBy: r['refunded_by'],
          status: r['status'],
          subtotal: r['subtotal'].to_f,
          discount: r['discount'].to_f,
          deliveryFee: r['delivery_fee'].to_f,
          total: r['total'].to_f,
          items: (JSON.parse(r['items_json'] || '[]') rescue []),
          createdAt: r['created_at']
        }
      }
    end

    { unauthorized: true, error: 'Token di tracciamento o autorizzazione richiesta' }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def update_order_status(order_id, new_status, caller_user = nil)
    db = get_db
    status_clean = new_status.to_s.strip.downcase.tr('-', '_').tr(' ', '_')
    valid_statuses = ['ricevuto', 'in_preparazione', 'pronto', 'completato', 'annullato']
    return { error: "Stato non valido: #{new_status}" } unless valid_statuses.include?(status_clean)

    row = db.get_first_row("SELECT * FROM orders WHERE id = ?", [order_id.to_s.strip])
    return { not_found: true, error: "Ordine non trovato: #{order_id}" } if row.nil?

    if caller_user
      user_store = caller_user[:storeId] == 'santagata' ? 'sant-agata' : caller_user[:storeId]
      if caller_user[:role] != 'superadmin' && user_store && row['store_id'] != user_store
        return { forbidden: true, error: 'Non autorizzato per questa sede' }
      end
    end

    if status_clean == 'annullato' && row['payment_status'].to_s == 'PAID' && row['refund_status'].to_s != 'REFUNDED'
      db&.close
      db = nil
      return refund_order(order_id, nil, 'Ordine annullato', caller_user)
    end

    db.execute("UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [status_clean, order_id])

    target_store = row['store_id']
    payload = { orderId: order_id, storeId: target_store, status: status_clean }
    broadcast_event('order_status_updated', payload, target_store)

    { success: true, orderId: order_id, status: status_clean }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def create_stripe_refund(payment_intent_id:, amount_eur:)
    secret_key = ENV['STRIPE_SECRET_KEY'].to_s.strip
    return { error: 'Stripe non configurato' } if secret_key.empty? || payment_intent_id.to_s.empty?

    amount_cents = (amount_eur.to_f * 100).round
    return { error: 'Importo rimborso non valido' } if amount_cents <= 0

    uri = URI('https://api.stripe.com/v1/refunds')
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true
    http.open_timeout = 8
    http.read_timeout = 12

    req = Net::HTTP::Post.new(uri.request_uri)
    req['Authorization'] = "Bearer #{secret_key}"
    req.set_form_data({
      'payment_intent' => payment_intent_id,
      'amount' => amount_cents.to_s
    })

    res = http.request(req)
    parsed = JSON.parse(res.body.to_s) rescue {}
    if res.code.to_i >= 200 && res.code.to_i < 300 && parsed['id']
      { success: true, refund_id: parsed['id'] }
    else
      err = parsed.dig('error', 'message') || "Errore rimborso Stripe HTTP #{res.code}"
      { error: err }
    end
  rescue => e
    { error: "Connessione Stripe non riuscita: #{e.message}" }
  end

  def refund_order(order_id, amount_eur = nil, reason = nil, caller_user = nil, tracking_token = nil)
    db = get_db
    clean_id = order_id.to_s.strip
    row = db.get_first_row("SELECT * FROM orders WHERE id = ?", [clean_id])
    return { not_found: true, error: "Ordine non trovato: #{clean_id}" } unless row

    if tracking_token && !tracking_token.to_s.empty? && secure_compare_str(tracking_token.to_s, row['tracking_token'].to_s)
      if row['status'].to_s != 'ricevuto'
        return { error: 'Ordine già in preparazione o completato: non è più possibile annullarlo online. Chiama la sede.' }
      end
      actor = 'cliente'
    elsif caller_user
      user_store = caller_user[:storeId] == 'santagata' ? 'sant-agata' : caller_user[:storeId]
      if caller_user[:role] != 'superadmin' && user_store && row['store_id'] != user_store
        return { forbidden: true, error: 'Non autorizzato per questa sede' }
      end
      if caller_user[:role] != 'superadmin' && row['status'].to_s != 'ricevuto'
        return { forbidden: true, error: 'Il cassiere può annullare/rimborsare solo ordini nuovi non ancora in preparazione. Contatta il Superadmin.' }
      end
      if caller_user[:role] != 'superadmin' && !amount_eur.nil? && amount_eur.to_f < row['total'].to_f - 0.01
        return { forbidden: true, error: 'Solo il Superadmin può emettere rimborsi parziali.' }
      end
      actor = caller_user[:username] || caller_user[:displayName] || 'staff'
    else
      return { unauthorized: true, error: 'Autorizzazione o token di tracciamento richiesto' }
    end

    if row['refund_status'].to_s == 'REFUNDED'
      return { error: 'Ordine già rimborsato integralmente.' }
    end

    clean_reason = reason.to_s.gsub(/[<>]/, '').strip[0, 200]
    clean_reason = (actor == 'cliente' ? 'Annullato dal cliente prima della preparazione' : 'Rimborso emesso da gestionale') if clean_reason.empty?

    order_total = row['total'].to_f.round(2)
    already_refunded = row['refund_amount'].to_f.round(2)
    max_refundable = (order_total - already_refunded).round(2)
    is_paid_online = %w[PAID PARTIAL_REFUNDED].include?(row['payment_status'].to_s)

    if is_paid_online
      req_amt = amount_eur.nil? || amount_eur.to_s.strip.empty? ? max_refundable : amount_eur.to_f.round(2)
      return { error: "Importo rimborso non valido (massimo rimborsabile: €#{format('%.2f', max_refundable)})." } if req_amt <= 0 || req_amt > max_refundable + 0.01

      req_amt = max_refundable if req_amt > max_refundable
      refund_id = "RE-#{SecureRandom.alphanumeric(6).upcase}"

      if stripe_enabled? && !row['stripe_payment_intent_id'].to_s.empty?
        stripe_res = create_stripe_refund(
          payment_intent_id: row['stripe_payment_intent_id'],
          amount_eur: req_amt
        )
        return { error: stripe_res[:error] } if stripe_res[:error]
        refund_id = stripe_res[:refund_id]
      end

      new_total_refunded = (already_refunded + req_amt).round(2)
      is_full_refund = (new_total_refunded >= order_total - 0.01)
      new_refund_status = is_full_refund ? 'REFUNDED' : 'PARTIAL_REFUNDED'
      new_payment_status = is_full_refund ? 'REFUNDED' : 'PARTIAL_REFUNDED'
      new_status = (is_full_refund && row['status'].to_s != 'completato') ? 'annullato' : row['status'].to_s
      refunded_at = Time.now.iso8601

      db.execute(
        "UPDATE orders SET status = ?, payment_status = ?, refund_status = ?, refund_amount = ?, refund_reason = ?, refund_id = ?, refunded_at = ?, refunded_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [new_status, new_payment_status, new_refund_status, new_total_refunded, clean_reason, refund_id, refunded_at, actor, clean_id]
      )

      payload = {
        orderId: clean_id,
        storeId: row['store_id'],
        status: new_status,
        paymentStatus: new_payment_status,
        refundStatus: new_refund_status,
        refundAmount: new_total_refunded,
        refundReason: clean_reason,
        refundId: refund_id,
        refundedAt: refunded_at,
        refundedBy: actor
      }
      broadcast_event('order_status_updated', payload, row['store_id'])
      { success: true }.merge(payload)
    else
      # Ordine non pagato online (contanti / POS alla consegna): annulla senza movimento monetario
      new_status = 'annullato'
      refunded_at = Time.now.iso8601
      db.execute(
        "UPDATE orders SET status = ?, refund_status = 'NONE', refund_reason = ?, refunded_at = ?, refunded_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [new_status, clean_reason, refunded_at, actor, clean_id]
      )
      payload = {
        orderId: clean_id,
        storeId: row['store_id'],
        status: new_status,
        paymentStatus: row['payment_status'],
        refundStatus: 'NONE',
        refundAmount: 0.0,
        refundReason: clean_reason,
        refundedAt: refunded_at,
        refundedBy: actor
      }
      broadcast_event('order_status_updated', payload, row['store_id'])
      { success: true }.merge(payload)
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  # =========================================================================
  # INSTAGRAM FEED INTEGRATION (Meta Graph API / Basic Display / Live Feed)
  # =========================================================================
  DEFAULT_INSTAGRAM_POSTS = [
    {
      'id' => 'ig-real-1',
      'image' => 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
      'caption' => 'Doppio smash croccante sulla piastra a 260° con doppio cheddar e cipolla caramellata 🔥 #nipburger #smashburger',
      'permalink' => 'https://www.instagram.com/nip.burger/',
      'media_type' => 'IMAGE',
      'timestamp' => '2026-11-24T12:00:00Z'
    },
    {
      'id' => 'ig-real-2',
      'image' => 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80',
      'caption' => 'Crispy Fries dorate con salsa cheddar fusa e granella di bacon croccante 🍟 #crispyfries #foodporn',
      'permalink' => 'https://www.instagram.com/nip.burger/',
      'media_type' => 'IMAGE',
      'timestamp' => '2026-11-23T18:30:00Z'
    },
    {
      'id' => 'ig-real-3',
      'image' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      'caption' => 'The Original Nip: bun artigianale burrato, crosticina irresistibile e maionese al pepe nero 🍔',
      'permalink' => 'https://www.instagram.com/nip.burger/',
      'media_type' => 'IMAGE',
      'timestamp' => '2026-11-22T19:15:00Z'
    },
    {
      'id' => 'ig-real-4',
      'image' => 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80',
      'caption' => 'Box Take Away della serata pronta a partire per la consegna a domicilio 🛍️🛵 #takeaway #delivery',
      'permalink' => 'https://www.instagram.com/nip.burger/',
      'media_type' => 'IMAGE',
      'timestamp' => '2026-11-21T20:45:00Z'
    },
    {
      'id' => 'ig-real-5',
      'image' => 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80',
      'caption' => 'Smoke & Crunch: bacon affumicato glassato e fonduta di provola delle Madonie ✨',
      'permalink' => 'https://www.instagram.com/nip.burger/',
      'media_type' => 'IMAGE',
      'timestamp' => '2026-11-20T18:00:00Z'
    },
    {
      'id' => 'ig-real-6',
      'image' => 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=800&q=80',
      'caption' => 'Milkshake cremoso alle fragole fresche e vaniglia bourbon per rinfrescare il palato 🍓🥛',
      'permalink' => 'https://www.instagram.com/nip.burger/',
      'media_type' => 'IMAGE',
      'timestamp' => '2026-11-19T16:30:00Z'
    }
  ].freeze

  def fetch_instagram_graph_api(token)
    require 'net/http'
    require 'uri'

    clean_token = token.to_s.strip
    return { error: 'Token API Instagram mancante o vuoto' } if clean_token.empty?

    uri = URI("https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp&limit=12&access_token=#{URI.encode_www_form_component(clean_token)}")
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true
    http.open_timeout = 4
    http.read_timeout = 6

    req = Net::HTTP::Get.new(uri.request_uri)
    req['User-Agent'] = 'NipBurgerApp/2.0'
    res = http.request(req)

    if res.is_a?(Net::HTTPSuccess)
      parsed = JSON.parse(res.body)
      items = parsed['data'] || []
      posts = items.map do |item|
        img = item['media_type'] == 'VIDEO' ? (item['thumbnail_url'] || item['media_url']) : item['media_url']
        {
          'id' => item['id'],
          'image' => img,
          'caption' => item['caption'] || 'Nip Burger - Smash in Town',
          'permalink' => item['permalink'] || 'https://www.instagram.com/nip.burger/',
          'media_type' => item['media_type'],
          'timestamp' => item['timestamp']
        }
      end
      { success: true, posts: posts }
    else
      err_msg = 'Risposta non valida da Meta'
      begin
        err_msg = JSON.parse(res.body)['error']['message']
      rescue
        err_msg = "HTTP #{res.code}: #{res.body[0..100]}"
      end
      { error: "Errore Instagram Graph API: #{err_msg}" }
    end
  rescue => e
    { error: "Impossibile contattare i server Instagram: #{e.message}" }
  end

  def get_instagram_feed(force_refresh = false)
    config = get_site_config
    ig_conf = config['instagram'] || {}
    token = ig_conf['accessToken'] || config['instagram_access_token']

    cached_posts = ig_conf['posts']
    last_sync = ig_conf['lastSync']

    if token && !token.strip.empty?
      if force_refresh || cached_posts.nil? || cached_posts.empty?
        api_res = fetch_instagram_graph_api(token)
        if api_res[:success] && api_res[:posts].any?
          new_posts = api_res[:posts][0...6]
          ig_conf['posts'] = new_posts
          ig_conf['lastSync'] = Time.now.iso8601
          config['instagram'] = ig_conf
          update_site_config(config)
          return { success: true, live: true, refreshed: true, posts: new_posts, lastSync: ig_conf['lastSync'] }
        else
          fallback = (cached_posts && cached_posts.any?) ? cached_posts : DEFAULT_INSTAGRAM_POSTS
          return { success: true, live: false, warning: api_res[:error], posts: fallback, lastSync: last_sync }
        end
      end

      return { success: true, live: true, refreshed: false, posts: cached_posts[0...6], lastSync: last_sync }
    end

    posts = (cached_posts && cached_posts.any?) ? cached_posts[0...6] : DEFAULT_INSTAGRAM_POSTS
    { success: true, live: false, message: 'Nessun token Graph API configurato', posts: posts, lastSync: last_sync }
  end

  def sync_instagram_feed(token = nil)
    config = get_site_config
    ig_conf = config['instagram'] || {}
    target_token = (token && !token.strip.empty?) ? token.strip : (ig_conf['accessToken'] || config['instagram_access_token'])

    return { error: 'Inserisci un Access Token valido di Instagram Graph API prima di sincronizzare' } if target_token.nil? || target_token.empty?

    api_res = fetch_instagram_graph_api(target_token)
    if api_res[:success] && api_res[:posts].any?
      new_posts = api_res[:posts][0...6]
      ig_conf['accessToken'] = target_token
      ig_conf['posts'] = new_posts
      ig_conf['lastSync'] = Time.now.iso8601
      config['instagram'] = ig_conf
      config['instagram_access_token'] = target_token
      update_site_config(config)
      broadcast_event('instagram_feed_updated', { posts: new_posts, lastSync: ig_conf['lastSync'] })
      { success: true, live: true, count: new_posts.size, posts: new_posts, lastSync: ig_conf['lastSync'] }
    else
      { error: api_res[:error] || 'Nessun post trovato su questo account Instagram' }
    end
  end

  def resolve_instagram_post_url(post_url, uploads_dir)
    require 'net/http'
    require 'uri'
    require 'cgi'
    require 'fileutils'
    require 'securerandom'

    raw = post_url.to_s.strip
    m = raw.match(%r{\Ahttps?://(?:www\.|m\.)?instagram\.com/(?:[A-Za-z0-9_.-]+/)?(p|reel|reels|tv)/([A-Za-z0-9_-]+)}i)
    return { error: 'Inserisci un link valido di un post o reel Instagram (es. https://www.instagram.com/p/... o /reel/...)' } unless m

    kind_raw = m[1].downcase
    kind = kind_raw == 'p' ? 'p' : 'reel'
    shortcode = m[2]
    canonical_permalink = "https://www.instagram.com/#{kind}/#{shortcode}/"

    # 1. Se esiste un Access Token Graph API configurato, controlla se il post appartiene al profilo collegato
    config = get_site_config
    ig_conf = config['instagram'] || {}
    token = (ig_conf['accessToken'] || config['instagram_access_token']).to_s.strip
    if !token.empty?
      graph_res = fetch_instagram_graph_api(token)
      if graph_res[:success] && graph_res[:posts].is_a?(Array)
        matched = graph_res[:posts].find { |p| p['permalink'].to_s.include?(shortcode) }
        if matched && matched['image']
          cached = download_remote_media_to_uploads(matched['image'], uploads_dir, "ig_#{shortcode}", matched['media_type'] == 'VIDEO')
          return {
            success: true,
            permalink: matched['permalink'] || canonical_permalink,
            image: cached[:url] || matched['image'],
            media_type: cached[:media_type] || matched['media_type'] || 'IMAGE',
            caption: matched['caption'] || ''
          }
        end
      end
    end

    # 2. Lettura pagina pubblica /embed/captioned/ e OpenGraph
    embed_url = "https://www.instagram.com/#{kind}/#{shortcode}/embed/captioned/"
    fetch_res = fetch_public_instagram_html(embed_url)
    extracted = fetch_res[:html] ? parse_instagram_html_media(fetch_res[:html]) : nil

    if extracted.nil? || (extracted[:image_url].to_s.empty? && extracted[:video_url].to_s.empty?)
      page_res = fetch_public_instagram_html(canonical_permalink)
      if page_res[:html]
        page_extracted = parse_instagram_html_media(page_res[:html])
        if extracted.nil?
          extracted = page_extracted
        else
          extracted[:video_url] = page_extracted[:video_url] if extracted[:video_url].to_s.empty?
          extracted[:image_url] = page_extracted[:image_url] if extracted[:image_url].to_s.empty?
          extracted[:caption] = page_extracted[:caption] if extracted[:caption].to_s.empty?
        end
      elsif fetch_res[:error] && extracted.nil?
        return { error: fetch_res[:error] }
      end
    end

    if extracted.nil? || (extracted[:video_url].to_s.empty? && extracted[:image_url].to_s.empty?)
      return {
        error: fetch_res[:error] || 'Instagram non espone più foto/video e didascalia sui link pubblici senza accesso API Meta: configura l\'Access Token Instagram in alto oppure carica foto/video e didascalia manualmente.'
      }
    end

    is_video = !extracted[:video_url].to_s.empty?
    remote_media = is_video ? extracted[:video_url] : extracted[:image_url]
    cached = download_remote_media_to_uploads(remote_media, uploads_dir, "ig_#{shortcode}", is_video)

    {
      success: true,
      permalink: canonical_permalink,
      image: cached[:url] || remote_media,
      media_type: cached[:media_type] || (is_video ? 'VIDEO' : 'IMAGE'),
      caption: extracted[:caption].to_s,
      cachedLocally: !cached[:url].nil?
    }
  end

  PRIVATE_IP_RANGES = [
    IPAddr.new('127.0.0.0/8'),
    IPAddr.new('10.0.0.0/8'),
    IPAddr.new('172.16.0.0/12'),
    IPAddr.new('192.168.0.0/16'),
    IPAddr.new('169.254.0.0/16'),
    IPAddr.new('0.0.0.0/8'),
    IPAddr.new('100.64.0.0/10'),
    IPAddr.new('::1/128'),
    IPAddr.new('fc00::/7'),
    IPAddr.new('fe80::/10')
  ].freeze

  ALLOWED_REMOTE_MEDIA_HOST_RE = /\A(?:[a-z0-9-]+\.)*(?:instagram\.com|cdninstagram\.com|fbcdn\.net|fbsbx\.com)\z/i

  def safe_remote_instagram_uri?(uri)
    return false unless uri.is_a?(URI::HTTPS) && !uri.host.to_s.empty?
    return false unless uri.host =~ ALLOWED_REMOTE_MEDIA_HOST_RE

    addrs = Resolv.getaddresses(uri.host)
    return false if addrs.empty?
    addrs.each do |addr_str|
      ip = IPAddr.new(addr_str)
      return false if PRIVATE_IP_RANGES.any? { |range| range.include?(ip) }
    end
    true
  rescue
    false
  end

  def valid_media_bytes?(ext, bytes)
    return false unless bytes.is_a?(String) && !bytes.empty?
    case ext
    when 'png' then bytes.start_with?("\x89PNG\r\n\x1A\n".b)
    when 'jpg', 'jpeg' then bytes.start_with?("\xFF\xD8\xFF".b)
    when 'gif' then bytes.start_with?("GIF87a".b) || bytes.start_with?("GIF89a".b)
    when 'webp' then bytes.bytesize >= 12 && bytes.byteslice(0, 4) == "RIFF".b && bytes.byteslice(8, 4) == "WEBP".b
    when 'mp4', 'm4v', 'mov' then bytes.bytesize >= 12 && bytes.byteslice(4, 4) == "ftyp".b
    when 'webm' then bytes.start_with?("\x1A\x45\xDF\xA3".b)
    when 'ogv' then bytes.start_with?("OggS".b)
    else false
    end
  end

  def fetch_public_instagram_html(target_url, limit = 4)
    return { error: 'Troppi redirect da Instagram' } if limit <= 0

    uri = URI(target_url)
    return { error: 'Dominio remoto non consentito' } unless safe_remote_instagram_uri?(uri)

    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true
    http.open_timeout = 5
    http.read_timeout = 8

    req = Net::HTTP::Get.new(uri.request_uri)
    req['User-Agent'] = 'NipBurgerApp/2.0'
    req['Accept'] = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    req['Accept-Language'] = 'it-IT,it;q=0.9,en-US;q=0.8,en;q=0.7'
    res = http.request(req)

    if res.is_a?(Net::HTTPRedirection) && res['location']
      loc = res['location']
      return { error: 'Instagram richiede login per visualizzare questo contenuto (account privato o limite richieste).' } if loc.include?('/accounts/login') || loc.include?('/challenge')
      next_uri = URI.join(uri, loc).to_s
      return fetch_public_instagram_html(next_uri, limit - 1)
    end

    if res.is_a?(Net::HTTPSuccess)
      body = res.body.to_s[0, 5 * 1024 * 1024].dup.force_encoding('UTF-8')
      body = body.encode('UTF-8', invalid: :replace, undef: :replace, replace: '')
      return { html: body }
    end

    { error: "Instagram ha risposto HTTP #{res.code}" }
  rescue Errno::EPERM, SocketError
    { error: "Rete esterna bloccata nell'ambiente server. Carica foto/video e didascalia manualmente oppure consenti rete." }
  rescue => _e
    { error: "Errore connessione a Instagram." }
  end

  def parse_instagram_html_media(html)
    unescape_url = lambda do |u|
      s = u.to_s.dup
      s.gsub!('\\/', '/')
      s.gsub!(/\\u0026/i, '&')
      CGI.unescapeHTML(s).strip
    end

    video_url = nil
    if html =~ /"video_url"\s*:\s*"([^"]+)"/
      video_url = unescape_url.call($1)
    elsif html =~ /<video[^>]+src="([^"]+)"/i
      video_url = unescape_url.call($1)
    elsif html =~ /<meta\s+(?:property|name)="og:video(?::secure_url)?"\s+content="([^"]+)"/i
      video_url = unescape_url.call($1)
    end

    image_url = nil
    if html =~ /<img[^>]+class="[^"]*EmbeddedMediaImage[^"]*"[^>]+src="([^"]+)"/i ||
       html =~ /<img[^>]+src="([^"]+)"[^>]+class="[^"]*EmbeddedMediaImage[^"]*"/i
      image_url = unescape_url.call($1)
    elsif html =~ /"display_url"\s*:\s*"([^"]+)"/
      image_url = unescape_url.call($1)
    elsif html =~ /<meta\s+(?:property|name)="og:image"\s+content="([^"]+)"/i ||
          html =~ /<meta\s+content="([^"]+)"\s+(?:property|name)="og:image"/i
      image_url = unescape_url.call($1)
    end

    caption = ''
    if html =~ /"edge_media_to_caption"\s*:\s*\{\s*"edges"\s*:\s*\[\s*\{\s*"node"\s*:\s*\{\s*"text"\s*:\s*"((?:\\.|[^"\\])*)"/m
      begin
        caption = JSON.parse(%("#{ $1 }"))
      rescue
        caption = $1.gsub('\n', "\n")
      end
    elsif html =~ %r{<div[^>]+class="[^"]*\bCaption\b[^"]*"[^>]*>(.*?)</div>}mi
      cap_inner = $1.dup
      cap_inner.gsub!(%r{<a[^>]+class="[^"]*CaptionUsername[^"]*"[^>]*>.*?</a>}mi, '')
      cap_inner.gsub!(%r{<span[^>]+class="[^"]*CaptionComments[^"]*"[^>]*>.*?</span>}mi, '')
      cap_inner.gsub!(/<br\s*\/?>/i, "\n")
      cap_inner.gsub!(/<[^>]+>/, ' ')
      caption = CGI.unescapeHTML(cap_inner).gsub(/[ \t]+/, ' ').strip
    elsif html =~ /<meta\s+(?:property|name)="og:description"\s+content="([^"]+)"/i ||
          html =~ /<meta\s+content="([^"]+)"\s+(?:property|name)="og:description"/i
      raw_og = CGI.unescapeHTML($1).strip
      if raw_og =~ /\A.*?\bon\s+[^:]+:\s*"(.*)"\s*\z/m
        caption = $1.strip
      else
        caption = raw_og
      end
    end

    {
      video_url: video_url,
      image_url: image_url,
      caption: caption.to_s.strip
    }
  end

  def download_remote_media_to_uploads(remote_url, uploads_dir, prefix = 'ig', is_video = false, limit = 3)
    return {} if remote_url.to_s.empty? || uploads_dir.to_s.empty? || limit <= 0

    uri = URI(remote_url)
    return {} unless safe_remote_instagram_uri?(uri)

    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true
    http.open_timeout = 5
    http.read_timeout = 10
    req = Net::HTTP::Get.new(uri.request_uri)
    req['User-Agent'] = 'NipBurgerApp/2.0'
    res = http.request(req)

    if res.is_a?(Net::HTTPRedirection) && res['location']
      next_uri = URI.join(uri, res['location']).to_s
      return download_remote_media_to_uploads(next_uri, uploads_dir, prefix, is_video, limit - 1)
    end

    return {} unless res.is_a?(Net::HTTPSuccess)
    raw = res.body.to_s
    return {} if raw.empty? || raw.bytesize > 25 * 1024 * 1024

    ctype = res['content-type'].to_s.downcase
    detected_video = is_video || ctype.include?('video/')
    ext = case ctype
          when /video\/mp4/ then 'mp4'
          when /video\/webm/ then 'webm'
          when /video\/quicktime/ then 'mov'
          when /image\/png/ then 'png'
          when /image\/webp/ then 'webp'
          when /image\/gif/ then 'gif'
          else detected_video ? 'mp4' : 'jpg'
          end
    return {} unless valid_media_bytes?(ext, raw)

    safe_prefix = prefix.to_s.gsub(/[^a-zA-Z0-9_-]/, '')[0, 32]
    safe_prefix = 'ig' if safe_prefix.empty?
    FileUtils.mkdir_p(uploads_dir)
    fname = "#{safe_prefix}_#{Time.now.to_i}_#{SecureRandom.hex(4)}.#{ext}"
    File.binwrite(File.join(uploads_dir, fname), raw)
    { url: "/uploads/#{fname}", media_type: detected_video ? 'VIDEO' : 'IMAGE' }
  rescue
    {}
  end

  # CONTACT MESSAGES
  def change_user_pin(caller_user, target_user_id, new_pin)
    clean_pin = new_pin.to_s.strip
    return { error: 'Il nuovo PIN deve essere lungo tra 4 e 16 caratteri' } unless clean_pin.length >= 4 && clean_pin.length <= 16

    target_id = target_user_id.to_s.strip
    target_id = caller_user[:id] if target_id.empty?
    if target_id != caller_user[:id] && caller_user[:role] != 'superadmin'
      return { error: 'Solo il Superadmin può cambiare il PIN di altri account' }
    end

    db = get_db
    row = db.get_first_row("SELECT id FROM users WHERE id = ?", [target_id])
    return { error: 'Utente non trovato' } unless row

    new_salt = SecureRandom.hex(16)
    new_hash = hash_pin(clean_pin, new_salt)
    db.execute("UPDATE users SET salt = ?, pin_hash = ? WHERE id = ?", [new_salt, new_hash, target_id])
    db.execute("DELETE FROM sessions WHERE user_id = ?", [target_id]) if target_id != caller_user[:id]
    { success: true, userId: target_id }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def send_contact_email_notification(contact)
    smtp_host = ENV['SMTP_HOST'].to_s.strip
    notify_to = ENV['CONTACT_NOTIFY_EMAIL'].to_s.strip
    return if smtp_host.empty? || notify_to.empty?

    Thread.new do
      begin
        require 'net/smtp'
        smtp_port = ENV.fetch('SMTP_PORT', '587').to_i
        smtp_user = ENV['SMTP_USER'].to_s.strip
        smtp_pass = ENV['SMTP_PASS'].to_s.strip
        smtp_from = ENV.fetch('SMTP_FROM', 'no-reply@nipburger.it')

        # Strip CRLF per prevenire header injection SMTP
        safe_email = contact[:email].to_s.gsub(/[\r\n]/, '')
        safe_name = "#{contact[:firstName]} #{contact[:lastName]}".gsub(/[\r\n]/, '')
        msg_body = <<~MAIL
          From: Nip Burger Web <#{smtp_from}>
          To: <#{notify_to}>
          Reply-To: <#{safe_email}>
          Subject: Nuovo messaggio Contattaci da #{safe_name}

          Mittente: #{safe_name} (#{safe_email})
          Data: #{contact[:createdAt]}

          Messaggio:
          #{contact[:message]}
        MAIL

        smtp = Net::SMTP.new(smtp_host, smtp_port)
        smtp.enable_starttls_auto if smtp_port == 587
        if !smtp_user.empty? && !smtp_pass.empty?
          smtp.start(smtp_host, smtp_user, smtp_pass, :login) { |s| s.send_message(msg_body, smtp_from, notify_to) }
        else
          smtp.start(smtp_host) { |s| s.send_message(msg_body, smtp_from, notify_to) }
        end
      rescue => e
        warn "SMTP notify error: #{e.message}"
      end
    end
  end

  def create_contact_message(params)
    first_name = params['firstName'].to_s.strip
    last_name = params['lastName'].to_s.strip
    email = params['email'].to_s.strip
    message = params['message'].to_s.strip

    return { error: 'Inserisci il tuo nome' } if first_name.empty?
    return { error: 'Inserisci il tuo cognome' } if last_name.empty?
    return { error: 'Inserisci un indirizzo email valido' } unless email =~ /\A[^@\s]+@[^@\s]+\.[^@\s]+\z/
    return { error: 'Scrivi cosa vuoi chiedere' } if message.empty?

    db = get_db
    db.execute(
      "INSERT INTO contact_messages (first_name, last_name, email, message) VALUES (?, ?, ?, ?)",
      [first_name[0, 100], last_name[0, 100], email[0, 150], message[0, 2000]]
    )
    row = db.get_first_row("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 1")
    contact = {
      id: row['id'],
      firstName: row['first_name'],
      lastName: row['last_name'],
      email: row['email'],
      message: row['message'],
      status: row['status'],
      createdAt: row['created_at']
    }
    broadcast_event('new_contact_message', contact)
    send_contact_email_notification(contact)
    { success: true, contact: contact }
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end

  def get_contact_messages(limit = 50)
    db = get_db
    rows = db.execute("SELECT * FROM contact_messages ORDER BY id DESC LIMIT ?", [limit.to_i])
    rows.map do |r|
      {
        id: r['id'],
        firstName: r['first_name'],
        lastName: r['last_name'],
        email: r['email'],
        message: r['message'],
        status: r['status'],
        createdAt: r['created_at']
      }
    end
  ensure
    (db.execute("ROLLBACK") rescue nil) if defined?(in_tx) && in_tx && db
    db&.close
  end
end

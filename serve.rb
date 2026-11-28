require 'socket'
require 'json'
require 'uri'
require 'base64'
require 'securerandom'
require 'fileutils'
require_relative 'backend_api'

port = ENV.fetch('PORT', '3000').to_i
bind_host = ENV.fetch('BIND_HOST', '127.0.0.1')
server = TCPServer.new(bind_host, port)
puts "Serving securely on http://#{bind_host}:#{port} with full SQLite Backend & Realtime SSE"

base_dir = File.realpath(File.expand_path(File.join(__dir__, 'public')))
backend = BackendAPI.new

MIME_TYPES = {
  '.html' => 'text/html; charset=utf-8',
  '.jpg'  => 'image/jpeg',
  '.jpeg' => 'image/jpeg',
  '.png'  => 'image/png',
  '.gif'  => 'image/gif',
  '.webp' => 'image/webp',
  '.mp4'  => 'video/mp4',
  '.m4v'  => 'video/mp4',
  '.webm' => 'video/webm',
  '.mov'  => 'video/quicktime',
  '.ogv'  => 'video/ogg',
  '.css'  => 'text/css',
  '.js'   => 'application/javascript',
  '.json' => 'application/manifest+json; charset=utf-8',
  '.ico'  => 'image/x-icon',
}

CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'"
].join('; ')

SECURITY_HEADERS = [
  "X-Content-Type-Options: nosniff",
  "X-Frame-Options: SAMEORIGIN",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "Permissions-Policy: camera=(), microphone=(), geolocation=()",
  "Cache-Control: no-cache, no-store, must-revalidate",
  "Content-Security-Policy: #{CSP_POLICY}"
].join("\r\n")

ALLOWED_ORIGINS = ENV.fetch('ALLOWED_ORIGINS', "http://localhost:#{port},http://127.0.0.1:#{port}").split(',').map(&:strip)
MAX_CONCURRENT_CONNS = 64
conn_mutex = Mutex.new
active_conns = 0

def cors_headers_for(origin)
  return "Vary: Origin" if origin.to_s.empty? || !ALLOWED_ORIGINS.include?(origin)
  [
    "Access-Control-Allow-Origin: #{origin}",
    "Vary: Origin",
    "Access-Control-Allow-Credentials: true",
    "Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers: Content-Type, Authorization"
  ].join("\r\n")
end

def extract_auth_token(headers)
  auth = headers['authorization'].to_s.strip
  return auth unless auth.empty?
  cookie_hdr = headers['cookie'].to_s
  cookie_hdr.split(';').each do |pair|
    k, v = pair.strip.split('=', 2)
    return CGI.unescape(v.to_s) if k == 'nip_session' && !v.to_s.empty?
  end
  nil
end

def status_text_for(code)
  case code
  when 200 then 'OK'
  when 201 then 'Created'
  when 400 then 'Bad Request'
  when 401 then 'Unauthorized'
  when 403 then 'Forbidden'
  when 404 then 'Not Found'
  when 405 then 'Method Not Allowed'
  when 429 then 'Too Many Requests'
  else 'Error'
  end
end

def send_json(client, data, status = 200, origin = nil, extra_headers = [])
  body = data.to_json
  cors = cors_headers_for(origin)
  extras = extra_headers.empty? ? '' : "#{extra_headers.join("\r\n")}\r\n"
  response = "HTTP/1.1 #{status} #{status_text_for(status)}\r\n" \
             "#{SECURITY_HEADERS}\r\n" \
             "Content-Type: application/json; charset=utf-8\r\n" \
             "#{cors}\r\n" \
             "#{extras}" \
             "Content-Length: #{body.bytesize}\r\n" \
             "Connection: close\r\n\r\n#{body}"
  client.write(response)
end

loop do
  sock = server.accept
  accept_conn = conn_mutex.synchronize do
    if active_conns >= MAX_CONCURRENT_CONNS
      false
    else
      active_conns += 1
      true
    end
  end
  unless accept_conn
    sock.write("HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n") rescue nil
    sock.close rescue nil
    next
  end

  Thread.start(sock) do |client|
    begin
      next unless IO.select([client], nil, nil, 15)
      request_line = client.gets
      next unless request_line
      request_line = request_line.dup.force_encoding('UTF-8')

      headers = {}
      while IO.select([client], nil, nil, 10) && (line = client.gets)
        clean_line = line.dup.force_encoding('UTF-8').strip
        break if clean_line.empty?
        if clean_line =~ /^([^:]+):\s*(.*)$/
          headers[$1.downcase] = $2.force_encoding('UTF-8')
        end
        break if headers.size > 64
      end
      origin_hdr = headers['origin']
      client_ip = (client.peeraddr[3] rescue 'unknown')

      parts = request_line.split
      next if parts.length < 2

      method = parts[0].upcase
      full_uri = parts[1].to_s
      raw_path, query_str = full_uri.split('?', 2)

      # Parse query params
      query_params = {}
      if query_str
        URI.decode_www_form(query_str).each do |k, v|
          query_params[k] = v
        end
      end

      # Handle CORS preflight
      if method == 'OPTIONS'
        response = "HTTP/1.1 204 No Content\r\n" \
                   "#{cors_headers_for(origin_hdr)}\r\n" \
                   "Connection: close\r\n\r\n"
        client.write(response)
        next
      end

      # Read Request Body if present (skip JSON.parse for raw binary uploads)
      content_length = headers['content-length'].to_i
      max_upload_bytes = 50 * 1024 * 1024
      if content_length < 0 || content_length > max_upload_bytes
        send_json(client, { error: 'Payload non valido o troppo grande (massimo 50 MB)' }, 400, origin_hdr)
        next
      end
      raw_body = ''
      while raw_body.bytesize < content_length
        break unless IO.select([client], nil, nil, 20)
        chunk = client.readpartial([content_length - raw_body.bytesize, 65_536].min)
        raw_body << chunk
      end
      json_body = {}
      if raw_path != '/api/upload-media' && !raw_body.empty?
        begin
          parsed = JSON.parse(raw_body)
          json_body = parsed if parsed.is_a?(Hash)
        rescue => _e
          # invalid json
        end
      end

      # ------------------------------------------------------------------
      # API ROUTING (/api/...)
      # ------------------------------------------------------------------
      if raw_path.start_with?('/api/')
        case raw_path

        # REAL-TIME SSE STREAM: /api/events
        when '/api/events'
          sse_user = backend.authenticate_token(extract_auth_token(headers))
          raw_store = query_params['store_id'].to_s[/\A[a-z0-9_-]{1,32}\z/] || 'all'
          effective_store = if sse_user && sse_user[:role] != 'superadmin' && sse_user[:storeId]
                              sse_user[:storeId] == 'santagata' ? 'sant-agata' : sse_user[:storeId]
                            else
                              raw_store
                            end
          client.write("HTTP/1.1 200 OK\r\n" \
                       "Content-Type: text/event-stream; charset=utf-8\r\n" \
                       "Cache-Control: no-cache, no-transform\r\n" \
                       "Connection: keep-alive\r\n" \
                       "#{cors_headers_for(origin_hdr)}\r\n\r\n")
          client.write("data: #{{ type: 'connected', storeId: effective_store, authenticated: !sse_user.nil? }.to_json}\n\n")
          client.flush

          backend.add_sse_subscriber(client, effective_store, !sse_user.nil?, sse_user&.dig(:role))

          begin
            loop do
              sleep 15
              client.write(": keep-alive\n\n")
              client.flush
            end
          rescue
            # client disconnected
          ensure
            backend.remove_sse_subscriber(client)
            client.close rescue nil
          end
          next

        # AUTH: /api/auth/login
        when '/api/auth/login'
          if method == 'POST'
            res = backend.login(json_body['pin'], client_ip, json_body['loginTab'], json_body['storeId'])
            status = res[:rateLimited] ? 429 : (res[:error] ? 401 : 200)
            extra = []
            if res[:success] && res[:token]
              secure_flag = ENV['FORCE_SECURE_COOKIE'] == 'true' ? '; Secure' : ''
              extra << "Set-Cookie: nip_session=#{CGI.escape(res[:token])}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800#{secure_flag}"
            end
            send_json(client, res, status, origin_hdr, extra)
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # AUTH: /api/auth/logout
        when '/api/auth/logout'
          tok = extract_auth_token(headers)
          backend.logout(tok) if tok
          extra = ["Set-Cookie: nip_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"]
          send_json(client, { success: true }, 200, origin_hdr, extra)

        # AUTH: /api/auth/me
        when '/api/auth/me'
          user = backend.authenticate_token(extract_auth_token(headers))
          if user
            send_json(client, { success: true, user: user }, 200, origin_hdr)
          else
            send_json(client, { error: 'Non autorizzato' }, 401, origin_hdr)
          end

        # AUTH: /api/auth/change-pin
        when '/api/auth/change-pin'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user
              res = backend.change_user_pin(user, json_body['targetUserId'], json_body['newPin'])
              send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
            else
              send_json(client, { error: 'Non autorizzato' }, 401, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # SITE CONFIG: /api/config
        when '/api/config'
          if method == 'GET'
            cfg = backend.get_public_site_config
            send_json(client, { success: true, config: cfg }, 200, origin_hdr)
          elsif method == 'POST' || method == 'PUT'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              res = backend.update_site_config(json_body)
              send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          end

        # STORES: /api/stores
        when '/api/stores'
          stores = backend.get_stores
          send_json(client, { success: true, stores: stores }, 200, origin_hdr)

        # SLOT AVAILABILITY: /api/slot-availability?store_id=...
        when '/api/slot-availability'
          store_id = query_params['store_id'].to_s.strip
          if store_id.empty?
            send_json(client, { error: 'store_id richiesto' }, 400, origin_hdr)
          else
            res = backend.get_slot_availability(store_id)
            send_json(client, res, 200, origin_hdr)
          end

        # STORE PHONES UPDATE: /api/stores/phones
        when '/api/stores/phones'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              res = backend.update_store_phones(json_body['storePhones'] || json_body)
              send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # MENU: /api/menu
        when '/api/menu'
          if method == 'GET'
            store_id = query_params['store_id']
            menu = backend.get_menu(store_id)
            send_json(client, { success: true, menu: menu }, 200, origin_hdr)
          elsif method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              res = backend.save_product(json_body['product'], json_body['prices'])
              send_json(client, res, 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          end

        # MENU RESET: /api/menu/reset
        when '/api/menu/reset'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              res = backend.reset_menu(json_body['products'])
              send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # PHOTO & VIDEO UPLOAD (JSON Base64): /api/upload
        when '/api/upload'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              raw_data = (json_body['image'] || json_body['media'] || json_body['video']).to_s
              if raw_data =~ /\Adata:(image|video)\/([a-zA-Z0-9\+\-\.]+);base64,(.+)\z/m
                kind = $1
                subtype = $2.downcase
                ext = case subtype
                      when 'jpeg' then 'jpg'
                      when 'quicktime' then 'mov'
                      when 'x-m4v' then 'm4v'
                      when 'ogg' then 'ogv'
                      else subtype
                      end
                allowed_exts = %w[jpg jpeg png webp gif mp4 webm mov m4v ogv]
                b64 = $3
                bytes = Base64.decode64(b64)
                if allowed_exts.include?(ext) && backend.valid_media_bytes?(ext, bytes)
                  uploads_dir = File.join(base_dir, 'uploads')
                  FileUtils.mkdir_p(uploads_dir)
                  prefix = kind == 'video' ? 'video' : 'media'
                  fname = "#{prefix}_#{Time.now.to_i}_#{SecureRandom.hex(4)}.#{ext}"
                  fpath = File.join(uploads_dir, fname)
                  File.binwrite(fpath, bytes)
                  send_json(client, { success: true, url: "/uploads/#{fname}", mediaType: kind.upcase }, 200, origin_hdr)
                else
                  send_json(client, { error: 'Contenuto o formato file non valido/non supportato (SVG bloccato; usa JPG, PNG, WEBP, GIF, MP4, WEBM, MOV)' }, 400, origin_hdr)
                end
              else
                send_json(client, { error: 'Formato file non supportato (usa JPG, PNG, WEBP, GIF, MP4, WEBM, MOV)' }, 400, origin_hdr)
              end
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # RAW BINARY MEDIA UPLOAD (Videos & Large Images): /api/upload-media
        when '/api/upload-media'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              ctype = headers['content-type'].to_s.downcase
              qname = query_params['filename'].to_s
              ext = File.extname(qname).downcase.sub(/^\./, '')
              ext_from_type = case ctype
                              when /video\/mp4/ then 'mp4'
                              when /video\/webm/ then 'webm'
                              when /video\/quicktime/ then 'mov'
                              when /video\/x-m4v/ then 'm4v'
                              when /video\/ogg/ then 'ogv'
                              when /image\/jpeg/ then 'jpg'
                              when /image\/png/ then 'png'
                              when /image\/webp/ then 'webp'
                              when /image\/gif/ then 'gif'
                              else ''
                              end
              ext = ext_from_type if !ext_from_type.empty?
              allowed_exts = %w[jpg jpeg png webp gif mp4 webm mov m4v ogv]
              if raw_body && !raw_body.empty? && allowed_exts.include?(ext) && backend.valid_media_bytes?(ext, raw_body)
                uploads_dir = File.join(base_dir, 'uploads')
                FileUtils.mkdir_p(uploads_dir)
                is_vid = %w[mp4 webm mov m4v ogv].include?(ext)
                prefix = is_vid ? 'video' : 'media'
                fname = "#{prefix}_#{Time.now.to_i}_#{SecureRandom.hex(4)}.#{ext}"
                fpath = File.join(uploads_dir, fname)
                File.binwrite(fpath, raw_body)
                send_json(client, { success: true, url: "/uploads/#{fname}", mediaType: is_vid ? 'VIDEO' : 'IMAGE' }, 200, origin_hdr)
              else
                send_json(client, { error: 'File vuoto, firma binaria non valida o formato non supportato (MP4, WEBM, MOV, JPG, PNG, WEBP, GIF)' }, 400, origin_hdr)
              end
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # PAYMENTS: /api/payments/create-intent & /api/payments/webhook
        when '/api/payments/create-intent'
          amount = json_body['amount'].to_f
          if amount <= 0
            send_json(client, { error: 'Importo non valido' }, 400, origin_hdr)
          else
            metadata = json_body['metadata'].is_a?(Hash) ? json_body['metadata'] : {}
            res = backend.create_payment_intent(amount, 'eur', metadata)
            send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
          end

        when '/api/payments/webhook'
          if method == 'POST'
            res = backend.handle_stripe_webhook(raw_body, headers['stripe-signature'])
            send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # ORDERS: /api/orders
        when '/api/orders'
          if method == 'GET'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user
              store_id = query_params['store_id']
              orders = backend.get_orders(store_id, 50, user)
              send_json(client, { success: true, orders: orders }, 200, origin_hdr)
            else
              send_json(client, { error: 'Autenticazione staff richiesta per leggere gli ordini' }, 401, origin_hdr)
            end
          elsif method == 'POST'
            res = backend.create_order(json_body)
            send_json(client, res, res[:error] ? 400 : 201, origin_hdr)
          end

        # INSTAGRAM FEED: /api/instagram/feed
        when '/api/instagram/feed'
          force_refresh = query_params['refresh'] == 'true'
          res = backend.get_instagram_feed(force_refresh)
          send_json(client, res, 200, origin_hdr)

        # INSTAGRAM SYNC: /api/instagram/sync
        when '/api/instagram/sync'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              token = json_body['token']
              res = backend.sync_instagram_feed(token)
              send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # INSTAGRAM RESOLVE POST LINK: /api/instagram/resolve-link
        when '/api/instagram/resolve-link'
          if method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              post_url = json_body['url'].to_s
              uploads_dir = File.join(base_dir, 'uploads')
              res = backend.resolve_instagram_post_url(post_url, uploads_dir)
              send_json(client, res, res[:error] ? 400 : 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        # CONTACT FORM MESSAGES: /api/contact
        when '/api/contact'
          if method == 'POST'
            res = backend.create_contact_message(json_body)
            send_json(client, res, res[:error] ? 400 : 201, origin_hdr)
          elsif method == 'GET'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              msgs = backend.get_contact_messages
              send_json(client, { success: true, messages: msgs }, 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end
          else
            send_json(client, { error: 'Metodo non consentito' }, 405, origin_hdr)
          end

        else
          # Check dynamic routes
          # PATCH /api/stores/:id/availability
          if raw_path =~ %r{^/api/stores/([^/]+)/availability$}
            user = backend.authenticate_token(extract_auth_token(headers))
            unless user
              send_json(client, { error: 'Autenticazione staff richiesta' }, 401, origin_hdr)
              next
            end
            store_id = $1
            user_store = user[:storeId] == 'santagata' ? 'sant-agata' : user[:storeId]
            if user[:role] != 'superadmin' && user_store && user_store != store_id
              send_json(client, { error: 'Non autorizzato per questa sede' }, 403, origin_hdr)
              next
            end
            pid = json_body['productId']
            is_avail = json_body['isAvailable']
            res = backend.set_store_availability(store_id, pid, is_avail)
            send_json(client, res, 200, origin_hdr)

          # GET /api/orders/:id
          elsif raw_path =~ %r{^/api/orders/([^/]+)$} && method == 'GET'
            order_id = URI.decode_www_form_component($1)
            user = backend.authenticate_token(extract_auth_token(headers))
            res = backend.get_order_by_id(order_id, user, query_params['token'])
            if res[:not_found]
              send_json(client, { error: 'Ordine non trovato' }, 404, origin_hdr)
            elsif res[:forbidden]
              send_json(client, { error: res[:error] || 'Accesso negato' }, 403, origin_hdr)
            elsif res[:unauthorized]
              send_json(client, { error: res[:error] || 'Non autorizzato' }, 401, origin_hdr)
            else
              send_json(client, { success: true, order: res[:order] }, 200, origin_hdr)
            end

          # PATCH or POST /api/orders/:id/status
          elsif raw_path =~ %r{^/api/orders/([^/]+)/status$}
            user = backend.authenticate_token(extract_auth_token(headers))
            unless user
              send_json(client, { error: 'Autenticazione staff richiesta' }, 401, origin_hdr)
              next
            end
            order_id = URI.decode_www_form_component($1)
            new_status = json_body['status'] || query_params['status']
            res = backend.update_order_status(order_id, new_status, user)
            code = res[:not_found] ? 404 : (res[:forbidden] ? 403 : (res[:error] ? 400 : 200))
            send_json(client, res, code, origin_hdr)

          # POST /api/orders/:id/refund (Staff solo ordini nuovi propria sede, Superadmin qualsiasi ordine/importo)
          elsif raw_path =~ %r{^/api/orders/([^/]+)/refund$} && method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            unless user
              send_json(client, { error: 'Autenticazione staff richiesta' }, 401, origin_hdr)
              next
            end
            order_id = URI.decode_www_form_component($1)
            res = backend.refund_order(order_id, json_body['amount'], json_body['reason'], user, nil)
            code = res[:not_found] ? 404 : (res[:forbidden] ? 403 : (res[:error] ? 400 : 200))
            send_json(client, res, code, origin_hdr)

          # POST /api/orders/:id/cancel (Cliente con trackingToken prima della piastra, o Staff/Superadmin)
          elsif raw_path =~ %r{^/api/orders/([^/]+)/cancel$} && method == 'POST'
            user = backend.authenticate_token(extract_auth_token(headers))
            order_id = URI.decode_www_form_component($1)
            tok = json_body['trackingToken'] || query_params['token']
            res = backend.refund_order(order_id, nil, json_body['reason'], user, tok)
            code = res[:not_found] ? 404 : (res[:forbidden] ? 403 : (res[:unauthorized] ? 401 : (res[:error] ? 400 : 200)))
            send_json(client, res, code, origin_hdr)

          # DELETE /api/menu/:id
          elsif raw_path =~ %r{^/api/menu/([^/]+)$} && method == 'DELETE'
            user = backend.authenticate_token(extract_auth_token(headers))
            if user && user[:role] == 'superadmin'
              pid = $1
              res = backend.delete_product(pid)
              send_json(client, res, 200, origin_hdr)
            else
              send_json(client, { error: 'Richiesto ruolo Superadmin' }, 403, origin_hdr)
            end

          else
            send_json(client, { error: 'API endpoint not found' }, 404, origin_hdr)
          end
        end

        next
      end

      # ------------------------------------------------------------------
      # STATIC FILE SERVING
      # ------------------------------------------------------------------
      req_file = raw_path.sub(/^\/+/, '')
      target_path = req_file.empty? ? File.join(base_dir, 'index.html') : File.join(base_dir, req_file)

      resolved_path = begin
        File.realpath(File.expand_path(target_path))
      rescue Errno::ENOENT
        File.realpath(File.join(base_dir, 'index.html'))
      end

      allowed_prefix = base_dir + File::SEPARATOR
      if resolved_path != base_dir && !resolved_path.start_with?(allowed_prefix)
        body = "403 Forbidden: Access Denied\n"
        response = "HTTP/1.1 403 Forbidden\r\n" \
                   "#{SECURITY_HEADERS}\r\n" \
                   "Content-Type: text/plain; charset=utf-8\r\n" \
                   "Content-Length: #{body.bytesize}\r\n" \
                   "Connection: close\r\n\r\n#{body}"
        client.write(response)
        next
      end

      if File.file?(resolved_path)
        ext = File.extname(resolved_path).downcase
        content_type = MIME_TYPES[ext] || 'application/octet-stream'
        is_upload_path = resolved_path.start_with?(File.join(base_dir, 'uploads') + File::SEPARATOR)
        upload_sandbox_hdr = is_upload_path ? "Content-Security-Policy: default-src 'none'; sandbox\r\n" : ''
        file_size = File.size(resolved_path)
        range_hdr = headers['range']

        if range_hdr && range_hdr =~ /bytes=(\d*)-(\d*)/
          start_byte = $1.empty? ? 0 : $1.to_i
          end_byte = $2.empty? ? (file_size - 1) : [$2.to_i, file_size - 1].min
          if start_byte <= end_byte && start_byte < file_size
            chunk_len = end_byte - start_byte + 1
            chunk = File.binread(resolved_path, chunk_len, start_byte)
            response = "HTTP/1.1 206 Partial Content\r\n" \
                       "#{SECURITY_HEADERS}\r\n" \
                       "#{upload_sandbox_hdr}" \
                       "Content-Type: #{content_type}\r\n" \
                       "Accept-Ranges: bytes\r\n" \
                       "Content-Range: bytes #{start_byte}-#{end_byte}/#{file_size}\r\n" \
                       "Content-Length: #{chunk.bytesize}\r\n" \
                       "Connection: close\r\n\r\n"
            client.write(response)
            client.write(chunk)
          else
            response = "HTTP/1.1 416 Range Not Satisfiable\r\n" \
                       "Content-Range: bytes */#{file_size}\r\n" \
                       "Connection: close\r\n\r\n"
            client.write(response)
          end
        else
          content = File.binread(resolved_path)
          response = "HTTP/1.1 200 OK\r\n" \
                     "#{SECURITY_HEADERS}\r\n" \
                     "#{upload_sandbox_hdr}" \
                     "Content-Type: #{content_type}\r\n" \
                     "Accept-Ranges: bytes\r\n" \
                     "Content-Length: #{content.bytesize}\r\n" \
                     "Connection: close\r\n\r\n"
          client.write(response)
          client.write(content)
        end
      else
        body = "404 Not Found\n"
        response = "HTTP/1.1 404 Not Found\r\n" \
                   "#{SECURITY_HEADERS}\r\n" \
                   "Content-Type: text/plain; charset=utf-8\r\n" \
                   "Content-Length: #{body.bytesize}\r\n" \
                   "Connection: close\r\n\r\n#{body}"
        client.write(response)
      end

    rescue => e
      warn "Request error: #{e.class}: #{e.message}"
    ensure
      conn_mutex.synchronize { active_conns -= 1 if active_conns > 0 }
      begin
        client.close
      rescue
      end
    end
  end
end

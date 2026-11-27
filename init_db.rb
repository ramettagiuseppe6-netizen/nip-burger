require 'sqlite3'
require 'fileutils'
require 'json'
require 'openssl'
require 'securerandom'

db_dir = File.expand_path(ENV.fetch('DB_DIR', File.join(__dir__, 'db')))
FileUtils.mkdir_p(db_dir)
db_path = ENV.fetch('DB_PATH', File.join(db_dir, 'nip.sqlite3'))

puts "Initializing database at: #{db_path}"

db = SQLite3::Database.new(db_path)
db.results_as_hash = true

# Enable WAL mode for high concurrency
db.execute("PRAGMA journal_mode = WAL;")
db.execute("PRAGMA synchronous = NORMAL;")
db.execute("PRAGMA foreign_keys = ON;")

db.execute_batch <<-SQL
  -- 1. STORES
  CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    price_label TEXT NOT NULL,
    price_tier TEXT NOT NULL DEFAULT 'standard',
    status TEXT NOT NULL DEFAULT 'open',
    rating REAL NOT NULL DEFAULT 4.9,
    reviews_count INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- 2. PRODUCTS
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT,
    category TEXT NOT NULL,
    description TEXT,
    base_price REAL NOT NULL,
    image TEXT,
    is_spicy INTEGER DEFAULT 0,
    is_popular INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- 3. STORE PRICING (Per-store price overrides)
  CREATE TABLE IF NOT EXISTS store_product_prices (
    store_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    price REAL NOT NULL,
    PRIMARY KEY (store_id, product_id),
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  -- 4. STORE INVENTORY (Store manual item availability)
  CREATE TABLE IF NOT EXISTS store_inventory (
    store_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    is_available INTEGER NOT NULL DEFAULT 1,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (store_id, product_id),
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  -- 5. ORDERS
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    store_name TEXT NOT NULL,
    order_type TEXT NOT NULL, -- 'asporto' | 'domicilio'
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    address TEXT,
    delivery_cap TEXT,
    delivery_extra TEXT,
    payment_method TEXT NOT NULL, -- 'cash' | 'pos_delivery' | 'stripe'
    payment_status TEXT NOT NULL, -- 'ALLA_CASSA' | 'CONTANTI_ALLA_CONSEGNA' | 'POS_ALLA_CONSEGNA' | 'PAID'
    payment_method_label TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ricevuto', -- 'ricevuto' | 'in_preparazione' | 'pronto' | 'completato' | 'annullato'
    subtotal REAL NOT NULL,
    discount REAL NOT NULL DEFAULT 0,
    delivery_fee REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    items_json TEXT NOT NULL,
    tracking_token TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id)
  );

  -- 6. USERS & STAFF ACCOUNTS (Hashed PINs & passwords)
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    pin_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    role TEXT NOT NULL, -- 'superadmin' | 'store_manager' | 'kitchen_staff'
    store_id TEXT, -- NULL for superadmin
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id)
  );

  -- 7. AUTH SESSIONS
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  -- 8. SITE CONFIGURATION (Structural CMS: hero, photos, posts, contacts)
  CREATE TABLE IF NOT EXISTS site_config (
    config_key TEXT PRIMARY KEY,
    config_value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
SQL

# Helper to hash PIN con PBKDF2-HMAC-SHA256 e pepper da ENV
PIN_PEPPER = ENV.fetch('NIP_PIN_PEPPER', 'dev_local_nip_pepper_change_me')
PBKDF2_ITERATIONS = 100_000

def hash_pin(pin, salt)
  derived = OpenSSL::PKCS5.pbkdf2_hmac("#{pin}:#{PIN_PEPPER}", salt, PBKDF2_ITERATIONS, 32, OpenSSL::Digest::SHA256.new)
  "pbkdf2_sha256$#{PBKDF2_ITERATIONS}$#{derived.unpack1('H*')}"
end

# Seed Stores (Indirizzi e sedi ufficiali allineati alla sezione sedi in basso)
stores = [
  { id: 'catania', name: 'Catania', city: 'Catania', address: 'Via Vittorio Emanuele Orlando, 44', phone: '+39 095 223344', price_label: 'Listino Catania', price_tier: 'standard' },
  { id: 'sant-agata', name: "Sant'Agata li Battiati", city: "Sant'Agata li Battiati", address: 'Via Umberto, 105A', phone: '+39 095 778899', price_label: "Listino S.A. li Battiati", price_tier: 'standard' },
  { id: 'santagata', name: "Sant'Agata li Battiati", city: "Sant'Agata li Battiati", address: 'Via Umberto, 105A', phone: '+39 095 778899', price_label: "Listino S.A. li Battiati", price_tier: 'standard' },
  { id: 'ortigia', name: 'Ortigia, Siracusa', city: 'Siracusa', address: 'Via Savoia, 12', phone: '+39 0931 445566', price_label: 'Listino Ortigia (+5%)', price_tier: 'tourist' },
  { id: 'messina', name: 'Messina', city: 'Messina', address: 'Via Risorgimento, 16', phone: '+39 090 334455', price_label: 'Listino Messina', price_tier: 'standard' },
  { id: 'bologna', name: 'Bologna', city: 'Bologna', address: 'Via Don Giovanni Minzoni, 11/A', phone: '+39 051 667788', price_label: 'Listino Bologna (+10%)', price_tier: 'centronord' },
  { id: 'milano', name: 'Milano', city: 'Milano', address: 'Via Cesare Correnti, 23', phone: '+39 02 889900', price_label: 'Listino Milano (+20%)', price_tier: 'milano' }
]

stores.each do |s|
  db.execute("INSERT OR REPLACE INTO stores (id, name, city, address, phone, price_label, price_tier) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [s[:id], s[:name], s[:city], s[:address], s[:phone], s[:price_label], s[:price_tier]]
  )
end

# Seed Initial Products
products = [
  { id: 'classic', name: 'Nip Original Smash', tagline: 'Doppio patty 90g Black Angus, cheddar americano fuso, cetriolini pickled, cipolla bianca cruda a dadini e salsa segreta Nip su potato bun tostato nel burro chiarificato.', category: 'smash', description: 'Il classico intramontabile che ha dato inizio alla rivoluzione.', base_price: 9.50, is_popular: 1, sort_order: 1 },
  { id: 'double-bacon', name: 'Bacon Cheese Monster', tagline: 'Doppio patty smashed con bordi croccanti e pizzo perfetto, 4 fette di bacon croccante cotto a legna, doppio cheddar fuso e salsa BBQ Nip artigianale affumicata.', category: 'smash', description: 'Per i veri amanti del bacon croccante e del sapore intenso.', base_price: 11.50, is_popular: 1, sort_order: 2 },
  { id: 'spicy-habanero', name: 'Inferno Habanero', tagline: 'Doppio patty 90g con crosta pepata, jalapeños freschi a rondelle, scaglie di provola affumicata e maionese speziata all\'habanero rosso.', category: 'smash', description: 'Piccantezza equilibrata e travolgente per palati audaci.', base_price: 10.50, is_spicy: 1, is_popular: 0, sort_order: 3 },
  { id: 'truffle-deluxe', name: 'Truffle & Porcini Smash', tagline: 'Doppio patty Black Angus arricchito con crema di tartufo nero estivo, funghi porcini trifolati al burro, fontina DOP fusa e mayo al pepe nero.', category: 'smash', description: 'L\'incontro tra street food estremo e ricercatezza gourmet.', base_price: 13.50, is_popular: 1, sort_order: 4 },
  { id: 'crispy-chicken', name: 'Crispy Butter-Chicken', tagline: 'Coscia di pollo marinata 24h nel latticello, panatura dorata super crunchy ai cereali, lattuga iceberg croccante, cetriolini e mayo al lime.', category: 'smash', description: 'Croccantezza che si sente al primo morso.', base_price: 10.00, is_popular: 0, sort_order: 5 },
  { id: 'veggie-avocado', name: 'Green Plant Smashed', tagline: 'Patty 100% vegetale smashed alla piastra, crema di avocado fresco hass al lime, pomodoro cuore di bue, spinacino novello e mayo vegana.', category: 'smash', description: 'Tutto il gusto e la consistenza smash in versione 100% plant-based.', base_price: 11.00, is_popular: 0, sort_order: 6 },
  { id: 'loaded-fries', name: 'Nip Loaded Cheesy Fries', tagline: 'Patatine fritte cut con buccia, colata di formaggio cheddar caldo e fuso, dadini di bacon croccante e granella di cipolla fritta.', category: 'sides', description: 'L\'accompagnamento definitivo da condividere.', base_price: 5.50, is_popular: 1, sort_order: 7 },
  { id: 'onion-rings', name: 'Beer Battered Onion Rings', tagline: 'Anelli di cipolla dorati pastellati alla birra artigianale, serviti caldissimi con salsa smoke Nip a parte.', category: 'sides', description: 'Dorati, leggeri e irresistibilmente croccanti.', base_price: 4.50, is_popular: 0, sort_order: 8 },
  { id: 'cola-zero', name: 'Coca-Cola Zero 33cl', tagline: 'Lattina ghiacciata servita con fetta di limone bio e ghiaccio.', category: 'drinks', description: 'Gusto rinfrescante senza calorie.', base_price: 2.80, is_popular: 0, sort_order: 9 },
  { id: 'craft-beer', name: 'Nip IPA Artigianale 33cl', tagline: 'Birra artigianale non filtrata ad alta fermentazione con note agrumate e finale amaro persistente. 5.8% Vol.', category: 'drinks', description: 'La compagna perfetta per pulire il palato dopo un morso succulento.', base_price: 4.80, is_popular: 1, sort_order: 10 }
]

products.each do |p|
  db.execute("INSERT OR REPLACE INTO products (id, name, tagline, category, description, base_price, is_spicy, is_popular, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [p[:id], p[:name], p[:tagline], p[:category], p[:description], p[:base_price], p[:is_spicy], p[:is_popular], p[:sort_order]]
  )
end

# Seed Store-specific prices
stores.each do |s|
  tier = s[:price_tier]
  products.each do |p|
    # Price rules based on tier
    multiplier = case tier
                 when 'milano' then 1.25
                 when 'centronord' then 1.15
                 when 'tourist' then 1.10
                 else 1.00
                 end
    store_price = (p[:base_price] * multiplier).round(1)
    # round to .00 or .50 for neat pricing
    store_price = (store_price * 2).round / 2.0

    db.execute("INSERT OR REPLACE INTO store_product_prices (store_id, product_id, price) VALUES (?, ?, ?)",
      [s[:id], p[:id], store_price]
    )

    # Initial inventory: all available
    db.execute("INSERT OR IGNORE INTO store_inventory (store_id, product_id, is_available) VALUES (?, ?, 1)",
      [s[:id], p[:id]]
    )
  end
end

# Seed Users (Credenziali lette da ENV o generate casualmente al primo setup; mai hardcoded)
users = [
  { id: 'u_superadmin', username: 'superadmin', display_name: 'Super Amministratore', env_key: 'NIP_PIN_SUPERADMIN', role: 'superadmin', store_id: nil },
  { id: 'u_catania', username: 'staff_catania', display_name: 'Staff Catania', env_key: 'NIP_PIN_CATANIA', role: 'kitchen_staff', store_id: 'catania' },
  { id: 'u_santagata', username: 'staff_santagata', display_name: 'Staff Sant\'Agata', env_key: 'NIP_PIN_SANTAGATA', role: 'kitchen_staff', store_id: 'santagata' },
  { id: 'u_ortigia', username: 'staff_ortigia', display_name: 'Staff Ortigia', env_key: 'NIP_PIN_ORTIGIA', role: 'kitchen_staff', store_id: 'ortigia' },
  { id: 'u_messina', username: 'staff_messina', display_name: 'Staff Messina', env_key: 'NIP_PIN_MESSINA', role: 'kitchen_staff', store_id: 'messina' },
  { id: 'u_bologna', username: 'staff_bologna', display_name: 'Staff Bologna', env_key: 'NIP_PIN_BOLOGNA', role: 'kitchen_staff', store_id: 'bologna' },
  { id: 'u_milano', username: 'staff_milano', display_name: 'Staff Milano', env_key: 'NIP_PIN_MILANO', role: 'kitchen_staff', store_id: 'milano' }
]

users.each do |u|
  salt = SecureRandom.hex(16)
  raw_pin = ENV[u[:env_key]]
  if raw_pin.nil? || raw_pin.strip.empty?
    raw_pin = SecureRandom.random_number(100_000..999_999).to_s
    puts "[INIT] Generated initial PIN for #{u[:username]} (override via #{u[:env_key]}): #{raw_pin}"
  end
  hash = hash_pin(raw_pin, salt)
  db.execute("INSERT OR REPLACE INTO users (id, username, display_name, pin_hash, salt, role, store_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [u[:id], u[:username], u[:display_name], hash, salt, u[:role], u[:store_id]]
  )
end

# Seed Initial Site Config (Hero, brand, etc.)
initial_config = {
  brandName: "Nip Burger - Smash In Town",
  logoUrl: "/logo.png",
  heroVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-top-view-of-a-gourmet-burger-with-fries-41618-large.mp4",
  heroVideoPoster: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=1200&q=80",
  heroTitle: "SMASH REVOLUTION",
  heroSubtitle: "AUTENTICA CARNE BLACK ANGUS SULLA PIASTRA",
  smallSpacesTitle: "Small Spaces. Huge Flavors.",
  smallSpacesSubtitle: "I nostri locali sono accoglienti, essenziali e pensati per concentrare tutta l'attenzione sulla piastra rovente.",
  smallSpacesPhoto1: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
  smallSpacesPhoto2: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
  contactPhone: "+39 095 223344",
  contactEmail: "info@nipburger.it",
  contactAddress: "Via Vittorio Emanuele Orlando, 44, Catania",
  instagramHandle: "@NIP.BURGER"
}

db.execute("INSERT OR REPLACE INTO site_config (config_key, config_value) VALUES (?, ?)",
  ['main_config', initial_config.to_json]
)

puts "Database seeded successfully!"
puts "Stores count: #{db.get_first_value('SELECT count(*) FROM stores')}"
puts "Products count: #{db.get_first_value('SELECT count(*) FROM products')}"
puts "Users count: #{db.get_first_value('SELECT count(*) FROM users')}"

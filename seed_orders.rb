require_relative 'backend_api'

api = BackendAPI.new
db = api.get_db

initial_orders = [
  { id: "NIP-1042", store_id: "catania", store_name: "Catania", order_type: "asporto", customer_name: "Marco Rossi", customer_phone: "+39 347 1234567", payment_method: "stripe", payment_status: "PAID", payment_method_label: "Carta Online (Stripe)", status: "in_preparazione", subtotal: 26.30, total: 26.30, items_json: [].to_json },
  { id: "NIP-1043", store_id: "milano", store_name: "Milano", order_type: "domicilio", customer_name: "Giulia Bianchi", customer_phone: "+39 338 9988776", address: "Corso Magenta 45, 3° piano", payment_method: "stripe", payment_status: "PAID", payment_method_label: "Carta Online (Stripe)", status: "ricevuto", subtotal: 25.10, delivery_fee: 2.50, total: 27.60, items_json: [].to_json },
  { id: "NIP-1044", store_id: "catania", store_name: "Catania", order_type: "asporto", customer_name: "Alessandro Greco", customer_phone: "+39 349 5566778", payment_method: "cash", payment_status: "ALLA_CASSA", payment_method_label: "Alla Cassa (al Ritiro)", status: "ricevuto", subtotal: 15.90, total: 15.90, items_json: [].to_json },
  { id: "NIP-1045", store_id: "bologna", store_name: "Bologna", order_type: "domicilio", customer_name: "Elena Moretti", customer_phone: "+39 340 1122334", address: "Via delle Belle Arti 12", payment_method: "pos_delivery", payment_status: "POS_ALLA_CONSEGNA", payment_method_label: "POS Portatile al Rider", status: "pronto", subtotal: 19.50, total: 22.00, items_json: [].to_json },
  { id: "NIP-9175", store_id: "catania", store_name: "Catania", order_type: "asporto", customer_name: "Test Customer", customer_phone: "+39 340 1112233", payment_method: "cash", payment_status: "ALLA_CASSA", payment_method_label: "Alla Cassa (al Ritiro)", status: "ricevuto", subtotal: 9.50, total: 9.50, items_json: [].to_json }
]

initial_orders.each do |o|
  db.execute("INSERT OR REPLACE INTO orders (id, store_id, store_name, order_type, customer_name, customer_phone, address, payment_method, payment_status, payment_method_label, status, subtotal, total, items_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [o[:id], o[:store_id], o[:store_name], o[:order_type], o[:customer_name], o[:customer_phone], o[:address], o[:payment_method], o[:payment_status], o[:payment_method_label], o[:status], o[:subtotal], o[:total], o[:items_json]]
  )
end

count = db.get_first_value("SELECT count(*) FROM orders")
puts "Database successfully seeded with orders! Total orders: #{count}"

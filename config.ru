require 'rack'
require 'json'
require 'base64'
require 'securerandom'
require 'fileutils'
require 'cgi'
require_relative 'backend_api'

# Entrypoint Rack/Puma per produzione (avvio: bundle exec puma -C puma.rb)
# Espone le stesse API sicure di serve.rb su un server HTTP/1.1 multi-thread maturo.
backend = BackendAPI.new
base_dir = File.realpath(File.expand_path('public', __dir__))

ALLOWED_ORIGINS = ENV.fetch('ALLOWED_ORIGINS', 'http://localhost:3000,http://127.0.0.1:3000').split(',').map(&:strip)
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

BASE_HEADERS = {
  'X-Content-Type-Options' => 'nosniff',
  'X-Frame-Options' => 'SAMEORIGIN',
  'Referrer-Policy' => 'strict-origin-when-cross-origin',
  'Permissions-Policy' => 'camera=(), microphone=(), geolocation=()',
  'Cache-Control' => 'no-cache, no-store, must-revalidate',
  'Content-Security-Policy' => CSP_POLICY
}.freeze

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
  '.ico'  => 'image/x-icon'
}.freeze

def cors_for(origin)
  return { 'Vary' => 'Origin' } if origin.to_s.empty? || !ALLOWED_ORIGINS.include?(origin)
  {
    'Access-Control-Allow-Origin' => origin,
    'Vary' => 'Origin',
    'Access-Control-Allow-Credentials' => 'true',
    'Access-Control-Allow-Methods' => 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers' => 'Content-Type, Authorization'
  }
end

def json_res(data, status = 200, origin = nil, extra = {})
  hdrs = BASE_HEADERS.merge(cors_for(origin)).merge('Content-Type' => 'application/json; charset=utf-8').merge(extra)
  [status, hdrs, [data.to_json]]
end

def auth_token_from_env(req)
  auth = req.get_header('HTTP_AUTHORIZATION').to_s.strip
  return auth unless auth.empty?
  req.cookies['nip_session']
end

app = lambda do |env|
  req = Rack::Request.new(env)
  origin = req.get_header('HTTP_ORIGIN')
  path = req.path_info
  method = req.request_method.upcase

  return [204, cors_for(origin), []] if method == 'OPTIONS'

  if path.start_with?('/api/')
    raw_body = req.body.read(50 * 1024 * 1024).to_s
    json_body = {}
    if path != '/api/upload-media' && path != '/api/payments/webhook' && !raw_body.empty?
      parsed = (JSON.parse(raw_body) rescue nil)
      json_body = parsed if parsed.is_a?(Hash)
    end

    case path
    when '/api/auth/login'
      return json_res({ error: 'Metodo non consentito' }, 405, origin) unless method == 'POST'
      res = backend.login(json_body['pin'], req.ip)
      status = res[:rateLimited] ? 429 : (res[:error] ? 401 : 200)
      extra = {}
      if res[:success] && res[:token]
        sec = ENV['FORCE_SECURE_COOKIE'] == 'true' ? '; Secure' : ''
        extra['Set-Cookie'] = "nip_session=#{CGI.escape(res[:token])}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800#{sec}"
      end
      json_res(res, status, origin, extra)
    when '/api/auth/logout'
      tok = auth_token_from_env(req)
      backend.logout(tok) if tok
      json_res({ success: true }, 200, origin, { 'Set-Cookie' => 'nip_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' })
    when '/api/auth/me'
      user = backend.authenticate_token(auth_token_from_env(req))
      user ? json_res({ success: true, user: user }, 200, origin) : json_res({ error: 'Non autorizzato' }, 401, origin)
    when '/api/auth/change-pin'
      return json_res({ error: 'Metodo non consentito' }, 405, origin) unless method == 'POST'
      user = backend.authenticate_token(auth_token_from_env(req))
      return json_res({ error: 'Non autorizzato' }, 401, origin) unless user
      res = backend.change_user_pin(user, json_body['targetUserId'], json_body['newPin'])
      json_res(res, res[:error] ? 400 : 200, origin)
    when '/api/config'
      if method == 'GET'
        json_res({ success: true, config: backend.get_public_site_config }, 200, origin)
      else
        user = backend.authenticate_token(auth_token_from_env(req))
        return json_res({ error: 'Richiesto ruolo Superadmin' }, 403, origin) unless user && user[:role] == 'superadmin'
        res = backend.update_site_config(json_body)
        json_res(res, res[:error] ? 400 : 200, origin)
      end
    when '/api/stores'
      json_res({ success: true, stores: backend.get_stores }, 200, origin)
    when '/api/menu'
      if method == 'GET'
        json_res({ success: true, menu: backend.get_menu(req.params['store_id']) }, 200, origin)
      else
        user = backend.authenticate_token(auth_token_from_env(req))
        return json_res({ error: 'Richiesto ruolo Superadmin' }, 403, origin) unless user && user[:role] == 'superadmin'
        json_res(backend.save_product(json_body['product'], json_body['prices']), 200, origin)
      end
    when '/api/payments/webhook'
      return json_res({ error: 'Metodo non consentito' }, 405, origin) unless method == 'POST'
      res = backend.handle_stripe_webhook(raw_body, req.get_header('HTTP_STRIPE_SIGNATURE'))
      json_res(res, res[:error] ? 400 : 200, origin)
    when '/api/orders'
      if method == 'GET'
        user = backend.authenticate_token(auth_token_from_env(req))
        return json_res({ error: 'Autenticazione staff richiesta' }, 401, origin) unless user
        json_res({ success: true, orders: backend.get_orders(req.params['store_id'], 50, user) }, 200, origin)
      elsif method == 'POST'
        res = backend.create_order(json_body)
        json_res(res, res[:error] ? 400 : 201, origin)
      end
    when '/api/contact'
      if method == 'POST'
        res = backend.create_contact_message(json_body)
        json_res(res, res[:error] ? 400 : 201, origin)
      elsif method == 'GET'
        user = backend.authenticate_token(auth_token_from_env(req))
        return json_res({ error: 'Richiesto ruolo Superadmin' }, 403, origin) unless user && user[:role] == 'superadmin'
        json_res({ success: true, messages: backend.get_contact_messages }, 200, origin)
      end
    when '/api/instagram/feed'
      json_res(backend.get_instagram_feed(req.params['refresh'] == 'true'), 200, origin)
    when '/api/instagram/sync'
      return json_res({ error: 'Metodo non consentito' }, 405, origin) unless method == 'POST'
      user = backend.authenticate_token(auth_token_from_env(req))
      return json_res({ error: 'Richiesto ruolo Superadmin' }, 403, origin) unless user && user[:role] == 'superadmin'
      res = backend.sync_instagram_feed(json_body['token'])
      json_res(res, res[:error] ? 400 : 200, origin)
    else
      if path =~ %r{^/api/orders/([^/]+)$} && method == 'GET'
        user = backend.authenticate_token(auth_token_from_env(req))
        res = backend.get_order_by_id(URI.decode_www_form_component($1), user, req.params['token'])
        code = res[:not_found] ? 404 : (res[:forbidden] ? 403 : (res[:unauthorized] ? 401 : 200))
        json_res(res, code, origin)
      elsif path =~ %r{^/api/orders/([^/]+)/status$}
        user = backend.authenticate_token(auth_token_from_env(req))
        return json_res({ error: 'Autenticazione staff richiesta' }, 401, origin) unless user
        res = backend.update_order_status(URI.decode_www_form_component($1), json_body['status'] || req.params['status'], user)
        code = res[:not_found] ? 404 : (res[:forbidden] ? 403 : (res[:error] ? 400 : 200))
        json_res(res, code, origin)
      else
        json_res({ error: 'API endpoint not found' }, 404, origin)
      end
    end
  else
    req_file = path.sub(%r{^/+}, '')
    target = req_file.empty? ? File.join(base_dir, 'index.html') : File.join(base_dir, req_file)
    resolved = (File.realpath(File.expand_path(target)) rescue File.realpath(File.join(base_dir, 'index.html')))
    return [403, BASE_HEADERS, ['Forbidden']] unless resolved == base_dir || resolved.start_with?(base_dir + File::SEPARATOR)
    if File.file?(resolved)
      ext = File.extname(resolved).downcase
      hdrs = BASE_HEADERS.merge('Content-Type' => MIME_TYPES[ext] || 'application/octet-stream')
      hdrs['Content-Security-Policy'] = "default-src 'none'; sandbox" if resolved.start_with?(File.join(base_dir, 'uploads') + File::SEPARATOR)
      [200, hdrs, [File.binread(resolved)]]
    else
      [404, BASE_HEADERS, ['Not Found']]
    end
  end
end

run app

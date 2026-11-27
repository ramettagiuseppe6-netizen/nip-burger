# Configurazione Puma per produzione dietro reverse proxy HTTPS (Caddy / Nginx)
bind "tcp://#{ENV.fetch('BIND_HOST', '127.0.0.1')}:#{ENV.fetch('PORT', '3000')}"
threads Integer(ENV.fetch('PUMA_MIN_THREADS', 2)), Integer(ENV.fetch('PUMA_MAX_THREADS', 16))
workers Integer(ENV.fetch('WEB_CONCURRENCY', 1))
environment ENV.fetch('RACK_ENV', 'production')
preload_app!

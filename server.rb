require 'webrick'

root = File.expand_path('/Users/pepperametta/.gemini/antigravity/scratch/fastfood-app/public')
server = WEBrick::HTTPServer.new(
  Port: 3000,
  DocumentRoot: root,
  Logger: WEBrick::Log.new($stderr, WEBrick::Log::INFO),
  AccessLog: []
)

server.mount_proc '/' do |req, res|
  file_path = File.join(root, req.path == '/' ? 'index.html' : req.path)
  if File.file?(file_path)
    res['Content-Type'] = 'text/html; charset=utf-8'
    body = File.binread(file_path)
    res['Content-Length'] = body.bytesize.to_s
    res.body = body
  else
    res.status = 404
    res.body = "Not found"
  end
end

trap('INT') { server.shutdown }
trap('TERM') { server.shutdown }

server.start

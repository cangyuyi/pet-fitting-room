import json, os, subprocess, base64, threading, webbrowser, secrets, sys, urllib.request
from urllib.parse import urlsplit
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
token = secrets.token_urlsafe(26)
lock = threading.Lock()
engine = None

def infer(mode, data):
    global engine
    if not (ROOT/'.check/vision').is_file():
        return {'error':'此功能需要 Mac 本机识别组件。'}
    with lock:
        if not engine or engine.poll() is not None:
            engine = subprocess.Popen([ROOT/'.check/vision'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
        engine.stdin.write(mode.encode()+b' '+base64.b64encode(data)+b'\n')
        engine.stdin.flush()
        return json.loads(engine.stdout.readline())

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self, body, mime):
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Permissions-Policy","camera=(self),microphone=()")
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.headers.get('Host') != host:
            return self.send_error(404)
        path = urlsplit(self.path).path
        if path == '/ready':
            return self.reply(b'pet-joy-mirror-v3','text/plain')
        pages = {'/':'三维试穿.html','/studio':'三维试穿.html','/mirror':'AI宠物试衣镜.html','/mirror/':'AI宠物试衣镜.html'}
        if path not in pages:
            return self.send_error(404)
        page=(ROOT/pages[path]).read_text(encoding='utf-8')
        if (ROOT/'.check/vision').is_file():
            page=page.replace('content="offline"', 'content="'+token+'"',1)
        self.reply(page.encode('utf-8'),'text/html; charset=utf-8')
    def do_POST(self):
        if self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host or self.headers.get('X-Local')!=token or self.path not in ['/cut','/pose','/matte','/hand']:
            return self.send_error(403)
        length=self.headers.get('Content-Length','0')
        if not length.isdigit() or not (0<int(length)<=4500000):
            return self.send_error(413)
        try: result=infer(self.path[1:],self.rfile.read(int(length)))
        except Exception: result={'error':'本机识别服务暂不可用，请手动定位'}
        self.reply(json.dumps(result).encode(),'application/json')

if __name__=='__main__':
    entry='/mirror' if '--mirror' in sys.argv else '/'
    port=int(os.getenv('PET_TEST_PORT','54856')) if os.getenv('PET_TEST') else 54856
    try:
        server=ThreadingHTTPServer(('127.0.0.1',port),Handler)
    except OSError:
        if not os.getenv('PET_TEST'):
            try:
                with urllib.request.urlopen('http://127.0.0.1:54856/ready',timeout=0.6) as r:
                    if r.read(48)==b'pet-joy-mirror-v3':
                        webbrowser.open('http://127.0.0.1:54856'+entry)
                        sys.exit()
            except OSError: pass
        server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    host='127.0.0.1:'+str(server.server_port)
    print('访问 http://'+host+entry+' ，按 Control + C 结束。',flush=True)
    if not os.environ.get('PET_TEST'): webbrowser.open('http://'+host+entry)
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally:
        server.server_close()
        if engine: engine.terminate()

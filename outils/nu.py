"""Chromium seul, sans outil attaché : une page porte le puits dans un cadre, le recharge après une mise à jour ; le journal du serveur dit quand sw.js est redemandé."""
import http.server,functools,threading,sys,shutil,pathlib,tempfile,subprocess,time,os
puits,chrome,mode=sys.argv[1],sys.argv[2],sys.argv[3]
R=pathlib.Path(tempfile.mkdtemp());P=R/'puits-de-mimir';shutil.copytree(puits,P,ignore=shutil.ignore_patterns('.git'))
E={k:v for k,v in os.environ.items() if k!='GITHUB_ACTIONS'};J=[];t0=time.monotonic()
(R/'porte.html').write_text("<iframe id=f width=400 height=800></iframe><script>const s=n=>new Promise(o=>setTimeout(o,n*1000));(async()=>{f.src='/puits-de-mimir/';await s(20);await fetch('/change',{cache:'no-store'});f.contentWindow.location.reload();await s(25);fetch('/fin1');"+("f.contentWindow.location.reload();" if mode=='deux' else "")+"await s(75);fetch('/fin2')})()</script>")
fin=threading.Event()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','max-age=600');super().end_headers()
    def do_GET(s):
        p=s.path.split('?')[0]
        if p in('/change','/fin1','/fin2','/puits-de-mimir/sw.js','/puits-de-mimir/'): J.append(f'{time.monotonic()-t0:.0f}s {p}')
        if p=='/change':
            f=P/'sons.js';f.write_text(f.read_text()+'\n/* essai */\n');subprocess.run(['node','outils/versions.mjs','--ecrire'],cwd=P,env=E,capture_output=True)
        if p=='/fin2': fin.set()
        if p[:2] in('/c','/f'): s.send_response(204);s.end_headers();return
        super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R)));srv.daemon_threads=True;threading.Thread(target=srv.serve_forever,daemon=True).start()
b=subprocess.Popen([chrome,'--headless','--no-sandbox','--user-data-dir='+tempfile.mkdtemp(),'--window-size=500,900',*(['--remote-debugging-port=0'] if 1 else []),f'http://localhost:{srv.server_address[1]}/porte.html'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
fin.wait(170);b.terminate();print(mode,' | '.join(J))

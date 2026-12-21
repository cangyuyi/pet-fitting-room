from pathlib import Path
import json,base64,gzip,io
D=Path(__file__).resolve().parent
ROOT=D.parent
WORK=ROOT/'assets/mirror'
ASSETS=WORK/'mp'
def take(f): return f.read_bytes()
def enc(b): return base64.b64encode(b).decode('ascii')
def compressed(b):
 # 不让 Python 或系统版本把不同的平台标识写进同一份资源头。
 out=io.BytesIO()
 with gzip.GzipFile(fileobj=out,mode="wb",compresslevel=7,mtime=0,filename="") as f:
  f.write(b)
 return enc(out.getvalue())
def dump(data): return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
mp=ASSETS/'package'
def mask_section():
 files={'js':mp/'vision_bundle.mjs','wasm':mp/'wasm/vision_wasm_internal.wasm','loader':mp/'wasm/vision_wasm_internal.js','model':ASSETS/'deeplab.tflite'}
 values={k:compressed(take(f)) for k,f in files.items()}
 return '<script type="application/json" id="guardAssets">'+dump(values)+'</script>'

def jpg(f):return 'data:image/jpeg;base64,'+enc(take(f))
def text(f):return (D/f).read_text(encoding='utf-8')
wardrobe={'ref'+str(i):jpg(D/('ref'+str(i)+'.jpg')) for i in range(6)}
wardrobe['green']=jpg(D/'green.jpg')
wardrobe['beagle']='data:image/png;base64,'+enc(take(ROOT/'比格犬-原始画面.png'))
wardrobe['beagleOutput']='data:image/png;base64,'+enc(take(ROOT/'比格犬-格纹试穿.png'))
wardrobe['beagleInput']='data:image/png;base64,'+enc(take(ROOT/'比格犬-分离后输入.png'))
wardrobe['cat']=jpg(WORK/'cat/000.jpg')
wardrobe['dog']=jpg(WORK/'test/000.jpg')
atelier=ROOT/'assets/atelier'
real=json.loads((atelier/'real.json').read_text())
trials=json.loads((atelier/'trials.json').read_text())
for r in real['runs']:
 assert real['catalog'][r['refid']-6][4]==r['ref'], '参考图编号不相符'
 original=next(m for m in trials if m['name'].startswith(r['name']+'-'))
 assert all(original[k]==r[k] for k in ('prompt','ref','video'))
 r['n']=next(m['n'] for m in trials if m['name'].startswith(r['name']+'-'))
 r['snapshot']=jpg(atelier/'shoot'/r['name']/'000.jpg')
for row in real['catalog']:row.append(jpg(atelier/'cases'/(row[4]+'.jpg')))
wardrobe['real']=real
data=mask_section()+'<script id="wardrobeData" type="application/json">'+dump(wardrobe)+'</script>'
for k,f in [('cat','真猫参考图试穿'),('dog','柴犬换装')]:
 data+='<script type="application/octet-stream" id="'+k+'Video">'+enc(take(WORK/'dist'/(f+'.mp4')))+'</script>'
for row in real['runs']:
 k=row['name']
 data+='<script type="application/octet-stream" id="'+k+'Video">'+enc(take(atelier/'review'/k/'pair.mp4'))+'</script>'
code='/* '+(WORK/'mp4/package/LICENSE').read_text()+' */\n'+(WORK/'mp4/package/build/mp4-muxer.js').read_text()+'\n;\n'+'\n;\n'.join(text(f) for f in ['joy.js','matte.js','protect.js','mirror.js','inputs.js','stream-view.js','real.js','controls.js'])
body=text('mirror.tpl').replace('__CSS__',text('mirror.css')).replace('__POSTER__',jpg(WORK/'catlive/000.jpg')).replace('__PACK__',data).replace('__CODE__',code.replace('</script','<\\/script'))
license_text=(ROOT/'Apache-2.0.txt').read_text()
body+='\n<!--\nGoogle MediaPipe Tasks Vision, Apache License 2.0. Copyright 2023 The MediaPipe Authors.\n'+license_text+'\n-->'
(ROOT/'AI宠物试衣镜.html').write_text(body,encoding='utf-8')

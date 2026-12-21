import base64,json,pathlib
D=pathlib.Path
r=D('assets')
def read(n):return D(n).read_text()
body=read('index.tpl')
assets='const raw='+json.dumps([base64.b64encode((r/(f+'.glb')).read_bytes()).decode() for f in ['shiba-inu','beagle','dach']])+'; const profiles='+read(r/'fitted.json')+';'
assets+='const imgs='+json.dumps({f+str(i):'data:image/png;base64,'+base64.b64encode((r/(f+str(i)+'.png')).read_bytes()).decode() for f in ['style','avatar','suit'] for i in range(6 if f!='avatar' else 3) if (r/(f+str(i)+'.png')).exists()})+';'
net=json.loads(read(r/'mobilenet.json'))
weights=[]
blob=b''
for entry in net['weightsManifest']:
 weights+=entry['weights']
 for f in entry['paths']:blob+=(r/'weights'/f).read_bytes()
assets+='const netPack='+json.dumps([net['modelTopology'],weights,base64.b64encode(blob).decode()],separators=(',',':'))+';const gallery='+(read(r/'gallery.json') if (r/'gallery.json').exists() else '[]')+';'
assets+='const pbrFiles='+json.dumps({name:'data:image/jpeg;base64,'+base64.b64encode((r/'atelier'/'mat'/(name+'.jpg')).read_bytes()).decode() for name in ['normal','roughness','diffuse','ao']})+';'
assets+='const photoReferences='+json.dumps(['data:image/jpeg;base64,'+base64.b64encode((r/'atelier'/('thumbs' if name=='vigdog0' else 'cases')/(name+'.jpg')).read_bytes()).decode() for name in ['vigcloth3','vigclou3','vigcloth1','vigdog0']])+';'
code='\n'.join([assets,read('appearance.js'),read('shape.js'),read('scene.js'),read('ui.js')])
out=body+'<script>'+(read(r/'tf.min.js')+'\n'+read(r/'vendor.js')).replace('</script','<\\/script')+'</script><script>'+code+'</script></body></html>'
D('三维试穿.html').write_text(out+'\n<!--\n'+read(r/'license')+'\nTensorFlow.js and MobileNet · TensorFlow Authors / Google LLC\n'+read(r/'tf-license')+'\nModels adapted from Mint, CC0 1.0: https://mint.gg/free-3d-models/shiba-inu-dog | https://mint.gg/free-3d-models/beagle-dog | https://mint.gg/free-3d-models/dachshund-dog\n-->')

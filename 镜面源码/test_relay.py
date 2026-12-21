"""仅在本机做协议、断开和输入一致性回归。原图回显，绝不作为模型效果展示。"""
import asyncio, json, base64, io, sys, pathlib
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed
async def relay(ws):
    sid=None
    data=None
    meta=None
    count=0
    try:
        async def tell(t,**kw):
            await ws.send(json.dumps({'type':t,**kw}))
        await tell('queue_position',ahead=1)
        await tell('session_granted')
        async for value in ws:
            if isinstance(value,bytes):
                assert data and meta and value[:2]==b'\xff\xd8'
                count+=1
                await tell('output_frame',session_id=sid,source_seq=meta['seq'],t_capture_ms=meta['t_capture_ms'],index=0,count=1)
                await ws.send(value)
                if count%8==1:await tell('chunk_done',session_id=sid)
                meta=None
                continue
            msg=json.loads(value)
            if msg['type']=='start':
                if sid:await tell('output_frame',session_id=sid,source_seq=1)
                sid=msg['session_id']
                data=msg
                assert data['detection_mode']=='off' and not data['use_pe']
                assert data['output_codec']==data['input_codec']=='mjpeg'
                if data.get('ref_image'):assert base64.b64decode(data['ref_image'].split(',')[-1])[:2]==b'\xff\xd8'
                print('session',sid,'total input',count,'dimensions',data['width'],data['height'],'reference',bool(data.get('ref_image')),flush=True)
                await tell('started',session_id=sid,width=data['width'],height=data['height'],frames_per_next_chunk=1,output_codec='mjpeg',input_codec='mjpeg',detection_mode='off',ref_image=bool(data.get('ref_image')))
            elif msg['type']=='frame_meta':
                assert msg['session_id']==sid
                meta=msg
            elif msg['type']=='stop':
                print('finished',count,flush=True);break
    except ConnectionClosed:
        pass
async def main():
    async with serve(relay,'127.0.0.1',54925,max_size=4000000):
        await asyncio.Future()
asyncio.run(main())

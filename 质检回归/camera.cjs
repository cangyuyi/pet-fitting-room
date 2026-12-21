const {run,r,path,files,fs}=require('./helpers.cjs');
run(async({p,goto,click,ok,assertev,ev,pause,snap,errors})=>{
  const wait=expr=>p.waitForFunction(expr,null,{timeout:18000});
  const grant=`(async()=>{
    const im=new Image();im.src='data:image/png;base64,${fs.readFileSync(files('比格犬-原始画面.png')).toString('base64')}';await im.decode();
    const can=document.createElement('canvas');can.width=840;can.height=480;const g=can.getContext('2d');g.drawImage(im,0,0);window._testFrame=can;
    let tick=0;window._clock=setInterval(()=>{tick++;g.drawImage(im,Math.round(2*Math.sin(tick/10)),0)},88);
    window._sessions=[];window._mode="ok";
    navigator.mediaDevices.getUserMedia=async options=>{
     if(options.audio!==false)throw Error('不应采集音频');
     if(_mode==='deny')throw new DOMException('拒绝','NotAllowedError');
     let src=can.captureStream(10);_sessions.push(src);if(_mode==='late')await new Promise(r=>setTimeout(r,900));return src
    }
  })()`;
  const last="window._sessions.at(-1).getVideoTracks()[0]";
  await goto('/mirror');await ev(grant);
  await ev("_mode='deny'");await click('#webcam');await pause(360);
  await assertev('拒绝相机权限仍可播放样片',"!stream&&movie.readyState>=2&&!link&&!camTransition");
  await ev("_mode='late';$('webcam').click();sample('dog');true");await pause(1300);await assertev('换素材取消迟到的授权',last+".readyState==='ended'&&!stream&&!link");
  await ev("_mode='ok'");await click('#webcam');await wait("!!stream&&clip.readyState>=2");await pause(450);
  await assertev('启动仅本机视频，不采音频',"!clip.paused&&clip.currentTime>.1&&!link&&stream.getAudioTracks().length===0&&state.protect");
  await click('#checkGuard');await wait("!$('maskHint').hidden");await assertev('本机分离测试帧',"$('maskDetails').innerText.includes('已遮挡')&&!link");
  await click('#start');await click('#petDog');await wait("$('yesSend')&&!$('yesSend').disabled");await ev("window.dispatchEvent(new Event('pagehide'))");await pause(300);await assertev('离开确认页会释放相机并取消请求',last+".readyState==='ended'&&!stream&&!link&&!modal.open&&!busy");
  await click('#webcam');await wait("!!stream&&clip.readyState>=2");await ev("window.track0=stream.getVideoTracks()[0]");
  await click('#swapCamera');await wait("track0.readyState==='ended'&&!camTransition&&!!stream");await assertev('更换镜头后停止旧轨道','_sessions.filter(v=>v.active).length===1');
  await click('#offCamera');await assertev('手动关闭释放相机',"!stream&&!clip.srcObject&&_sessions.every(s=>!s.active)");
  await click('#webcam');await wait("!!stream&&clip.readyState>=2");await click('[data-animal=dog]');await click('#service');await p.selectOption('#backend','self');await p.fill('#endpoint','ws://127.0.0.1:54925/ws');await click('#applyServer');
  await click('#start');await wait("$('yesSend')&&!$('yesSend').disabled");await click('#yesSend');await wait("archive.length>=4");await click('#choices [data-idx="2"]');await wait("link?.cycle===2&&archive.length>=4");await click('#offCamera');await pause(500);await assertev('关闭相机后仍能访问前一款',"!$('recentBlock').hidden&&memoryLooks.length===1&&!!lastCameraFrame");await assertev('运行中关闭相机保留已解码结果',"!link&&!stream&&archive.length>=3&&!$('download').disabled&&_sessions.every(s=>!s.active)");
  await ev("clearInterval(_clock);true");await goto('/');await ev(grant);
  await click('#liveBtn');await ev("_mode='late';$('startCam').click();$('close').click();true");await pause(1100);await assertev('3D 预览关闭后忽略迟到的相机',last+".readyState==='ended'&&!stream");
  await click('#liveBtn');await ev("_mode='ok'");await click('#startCam');await wait("!!stream&&playing");await pause(1100);await assertev("3D 预览可定格",'!!vid.videoWidth&&!vid.paused');await click('#freeze');await pause(250);await assertev("定格关闭相机",last+".readyState==='ended'&&!stream&&!!livePhoto&&!$('liveSave').hidden");
  await click('#close');await pause(200);await click('#liveBtn');await wait("!!shot");await click('#startCam');await wait("!!stream&&playing");await click('#close');await pause(500);await assertev('关闭 3D 弹窗释放全部轨道',"_sessions.every(x=>!x.active)&&!stream&&!playing");
  await ev("clearInterval(_clock);true");ok('相机生命周期无未处理报错',!errors.length)
});

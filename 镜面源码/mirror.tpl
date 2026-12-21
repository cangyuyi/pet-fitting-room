<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="engine" content="offline"><meta name="color-scheme" content="light">
<title>AI 试衣镜 · 宠物试衣间</title>
<style>__CSS__</style>
</head>
<body>
<header id="top">
 <div class="limit topbar">
  <div class="brand row"><span class="brandmark"><svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="5" cy="13" rx="3" ry="4.6" transform="rotate(-20 5 13)"/><ellipse cx="12" cy="7" rx="3.3" ry="4.9"/><ellipse cx="21" cy="7" rx="3.3" ry="4.9"/><ellipse cx="27.5" cy="13" rx="3" ry="4.6" transform="rotate(20 27 13)"/><path d="M5 24Q16 2 27 24Q30 32 16 28Q3 32 6 24Z"/></svg></span><b>宠物试衣间</b></div>
  <nav class="row mainNav"><a id="toStudio" href="三维试穿.html" data-icon="box">3D 定制</a><button aria-current="page" id="toLive" data-icon="spark">AI 试衣镜</button></nav>
  <div class="row options"><button id="about" class="iconbox" data-icon="help" aria-label="试穿说明"></button><button class="soft" data-icon="settings" id="service" aria-label="JoyAI 服务设置"><span id="linkName">JoyAI</span><small class="desktop">服务设置</small></button></div>
 </div>
</header>
<main class="limit">
 <section class="preview">
  <div class="row apart frameHead">
   <div class="row titleLine"><h1 id="headline">试穿画面</h1><span id="indicator"><i></i><span id="tagText">实测回放</span></span></div>
   <div class="seg" id="modes" aria-label="画面显示模式"><button data-mode="plain">原片</button><button data-mode="split" data-icon="contrast">对比</button><button data-mode="edited" class="chosen">试穿</button></div>
  </div>
  <div id="viewer">
   <div id="screen">
    <canvas width="64" height="112" id="ambient" aria-hidden="true"></canvas><canvas id="screenCanvas" width="1260" height="720" aria-label="试衣画面，切换对比后可拖动分界线"></canvas>
    <img alt="JoyAI 实测结果预览" id="poster" src="__POSTER__">
    <div class="row glass" id="sourceStamp"><span id="liveLight"></span><span id="stamp">黑猫实拍</span></div>
    <div class="row shotTools"><button class="glass sq" id="flipCam" data-icon="flip" aria-label="镜像显示"></button><button class="glass sq" id="enterFull" data-icon="expand" aria-label="全屏试衣镜"></button></div>
    <div id="busy" hidden><div class="statusPane"><div class="orb"></div><b id="busyMain" role="status"></b><p id="busySub"></p><button id="busyStop" class="white">取消</button></div></div>
    <div id="splitBar" hidden><span>原片</span><b data-icon="drag"></b><span>试穿</span><input id="splitAmt" type="range" min="5" max="95" value="50" aria-label="拖动对比线"></div>
    <div id="hud" hidden></div>
    <div id="closetLarge"><b id="fullTitle"></b><div id="quickLarge" class="row"></div><div id="largeExtra" class="row"><button class="glass" data-icon="camera" id="snapLarge">拍照</button><button class="glass" data-icon="spark" id="startLarge" data-start="yes">开始试穿</button><button class="glass" data-icon="stop" id="haltLarge">结束</button></div></div>
    <span id="onImage" hidden></span>
   </div>
   <div id="bar" class="row">
    <button class="sq" data-icon="play" id="play" aria-label="播放"></button>
    <output id="clock" aria-live="off">0:00</output><input id="time" type="range" min="0" max="1000" value="0" aria-label="播放进度"><output id="duration" aria-live="off">0:09</output>
    <span class="divider"></span>
    <button data-icon="camera" id="photo">拍照</button>
    <button data-icon="download" id="download">保存<span class="desktop">视频</span></button>
   </div>
  </div>
  <div id="thisCase" class="row apart" hidden><b id="caseBrief"></b><button id="otherTest" class="link" data-icon="swap">同片换提示词</button></div><div class="row under apart"><span id="playMeaning"></span><button id="backToReplay" hidden>返回实测回放</button><button id="evidence" data-icon="arrowUp">实测详情</button></div>
  <div class="row apart" id="furBox" hidden><label class="row check"><input type="checkbox" id="furSlider"><b>保留毛色</b></label><small id="protectInfo">本机合成，适用于高对比度衣物</small></div><section id="recentBlock" hidden><div class="row apart"><b>同一素材 · 已试款</b><button class="link" id="eraseRecent">清空历史</button></div><div class="row" id="recentRows"></div><p class="muted">临时保存在本页，换素材或刷新后清空。</p></section>
  <section class="sourcePane">
    <div class="row apart subHead"><h2>选择宠物画面</h2><div class="row" id="moreSources"><button id="experiments" aria-label="实物试穿，6 组对照" class="link" data-icon="video">实物试穿 · 6 组对照</button><button class="link" id="clearSource" hidden>清除本次素材</button></div></div>
    <div class="sourceGrid">
     <button data-source="cat" class="sample item chosen"><img id="catThumb" alt=""><span><b>黑猫实拍</b><small>参考图试穿</small></span></button>
     <button data-source="beagle" class="sample item"><img id="beagleThumb" alt=""><span><b>比格犬实拍</b><small>照片试穿</small></span></button>
     <button data-source="dog" class="sample item"><img id="dogThumb" alt=""><span><b>柴犬犬模</b><small>文字换装</small></span></button>
     <button data-source="file" class="item" id="upload"><span class="tile" data-icon="upload"></span><span><b>导入素材</b><small>照片或视频</small></span></button>
     <button data-source="camera" class="item" id="webcam"><span class="tile" data-icon="video"></span><span><b>摄像头</b><small>实时预览</small></span></button>
    </div>
    <input hidden type="file" id="mediaFile" accept="video/mp4,video/webm,video/quicktime,image/jpeg,image/webp,image/png">
    <div id="videoCheck" class="blockCheck" hidden><div class="row apart"><strong>视频选段</strong><button id="checkClip" class="link" data-icon="eye">本机检查画面</button></div>
<div class="row apart"><span id="startAt"></span><button id="chooseAt" class="link">从当前帧开始</button><button id="clipTop" class="link">回到片头</button></div></div>
<div id="guardBox" hidden>
     <div class="row apart"><label class="row check"><input id="protect" type="checkbox" checked><b>仅发送宠物区域</b></label><button class="link" id="checkGuard" data-icon="eye">检查发送画面</button></div>
     <p id="guardLine" class="muted"></p>
     <div id="maskHint" hidden><canvas id="maskView" aria-label="仅在本机显示的待发送区域" width="420" height="240"></canvas><div><b>发送前预览</b><p class="muted" id="maskDetails"></p></div></div>
     <div class="row apart" id="cameraSettings" hidden><label id="gestureLabel" class="row check" hidden><input id="gestureToggle" type="checkbox">本机手势控制</label><button class="link" id="swapCamera" data-icon="swap">切换镜头</button><button class="link" id="offCamera" data-icon="close">关闭相机</button></div>
    </div>
  </section>
 </section>
 <aside>
  <div class="sideTop row apart"><h2>试穿衣橱</h2><span class="muted" id="outfitNumber"></span></div>
  <div class="wardrobe"><div class="seg" id="wardNav"><button data-ward="0">3D 款式</button><button data-ward="1">实物照片</button></div>
   <div id="currentWear"><img id="garment" alt="当前服饰"><div id="wearCaption"><span id="itemLabel"></span><h3 id="itemName"></h3><p id="itemDetail"></p><button id="refToggle" class="link"></button></div><button id="lookCloser" class="iconbox" aria-label="查看服饰大图" data-icon="zoom"></button></div>
   <div id="choices" class="garments" aria-label="可选款式"></div>
   <div class="row apart" id="cropRow"><button class="link" data-icon="zoom" id="selectCut">裁出参考衣服</button><button id="revertCut" class="link" hidden>恢复原图</button></div><div class="row artActions"><button id="refUpload" data-icon="plus" class="outline">上传商品图</button><button class="outline" id="useStudio" data-icon="box">从 3D 搭配导入</button></div>
   <input id="referenceFile" hidden type="file" accept="image/jpeg,image/png,image/webp">
  </div>
  <div class="line"></div>
  <div class="row apart targetRow"><b>试穿对象</b><div class="seg" id="species" role="group" aria-label="选择宠物种类"><button data-animal="cat" class="chosen">猫咪</button><button data-animal="dog">狗狗</button></div></div>
  <p id="petConfirm" class="notice" role="status" hidden>这份素材还未选择宠物种类。请核对猫咪或狗狗后开始。</p>
  <div id="promptGroup">
   <div class="row apart"><label for="prompt">换装要求</label><button id="resetPrompt" class="link" data-icon="reset">恢复推荐</button></div>
   <textarea id="prompt" placeholder="请写清要穿的颜色、款式和部位" spellcheck="false" maxlength="440" rows="3" aria-label="换装要求"></textarea>
  </div>
  <div id="summaryBar" class="row apart"><span class="row smallGap"><i id="serverLed"></i><span id="provider">JoyAI 公开体验</span></span><span id="format">840 × 480</span></div>
  <div id="metricBar" hidden><span id="metricOne"></span><span id="metricTwo"></span><span id="metricThree"></span></div>
  <div class="actions"><button class="primary" id="start" data-icon="spark">开始 AI 试穿</button><button id="stop" class="danger" data-icon="stop" hidden>停止</button></div>
  <p id="explanation" aria-live="polite" class="muted">当前是实测回放。确认连接后才会将选定画面发送到模型服务。</p>
 </aside>
</main>
<footer class="limit"><span>生成画面仅供选款，衣长与松量请结合实测尺寸确认。</span><button class="link" id="referenceLinks">模型与素材来源</button></footer>
<dialog id="sheet" aria-labelledby="sheetTitle"><div class="sheetInner">
 <div class="row apart"><h2 id="sheetTitle"></h2><button data-icon="close" class="sq" id="dismiss" aria-label="关闭"></button></div>
 <div id="sheetContent"></div>
</div></dialog>
<div id="toast" role="status" hidden></div>
<video id="src" playsinline muted preload="auto" hidden></video>
<video id="replay" playsinline muted preload="auto" hidden></video>
__PACK__
<script>__CODE__</script>
</body></html>

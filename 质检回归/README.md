# 浏览器回归说明

在仓库根目录先按[开发说明](../开发说明.md)构建两个 HTML 文件。脚本先跑 7 组浏览器检查，再对照 5 条改版指令。测试使用独立的浏览器环境、虚拟摄像头、公开授权素材与本机回环，不对外部服务器发送照片。以下环境对应本轮实际运行条件。请单独打开三个终端，在同一个源码包目录执行。

**终端一，启动隔离的 Mac 本机服务**

```bash
PET_TEST=1 PET_TEST_PORT=54940 zsh 启动AI试衣镜.command
```

**终端二，启动本地回环测试器**

```bash
python3 -m venv .qa-env
.qa-env/bin/python -m pip install websockets==14.2
.qa-env/bin/python 镜面源码/test_relay.py
```

**终端三，准备并运行浏览器用例**

```bash
cd 质检回归
npm install --no-save --no-package-lock playwright-core@1.56.1 axe-core@4.10.3
bash 检查.sh
```

使用 Node.js 24 和本机 Chrome，默认可执行路径为 /Applications/Google Chrome.app/Contents/MacOS/Google Chrome。可设置 BROWSER 指向另一个 Chrome 可执行文件。测试使用 54940 和 54925，54926 需保持空闲以验证断线。相机与本机遮罩测试要求 Mac Vision 能正常工作。完成后可关闭两项测试服务。用例仅在本机创建临时浏览器与输出，不改动用户个人浏览器数据。模拟订单与测试图片不能用于生产。

vertical.mp4 为 Dzkouslavia 的 [Black Cat walking](https://commons.wikimedia.org/wiki/File:Black_Cat_walking.webm) 短片片段，经裁切转码至竖屏，CC0。

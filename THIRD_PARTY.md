# 第三方资源及许可

各组件与素材保留各自的授权和署名。下列许可仅指对应的第三方内容。本仓库暂未为项目原创代码指定开源许可证。

## 软件与本机模型

| 组件 | 用途 | 来源与许可 |
| --- | --- | --- |
| Three.js r160 | 三维渲染、轨道控制、glTF 读写 | [Three.js](https://threejs.org/) · [MIT](Three许可.txt) |
| TensorFlow.js 和 MobileNet | 在本机比较宠物照片和标准犬模的图像特征 | [TensorFlow.js](https://github.com/tensorflow/tfjs) · [MobileNet](https://github.com/tensorflow/models/blob/master/research/slim/nets/mobilenet_v1.md) · [Apache 2.0](Apache-2.0.txt) |
| MediaPipe Tasks Vision 与 DeepLab | 在浏览器中提取宠物前景 | [图像分割](https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter) · [Apache 2.0](Apache-2.0.txt) |
| mp4-muxer 5.2.2 | 封装浏览器导出的视频 | [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) · [MIT](mp4-muxer许可.txt) |
| Apple Vision | 可选的 macOS 前景检测和识别 | [Apple Vision](https://developer.apple.com/documentation/vision) 由本机系统提供 |

[JoyAI-Video-Edit](https://github.com/jd-opensource/JoyAI-Video-Edit) 通过网络接口提供视频编辑。另行部署时请核对[上游代码、模型和编码器](自有GPU可选部署/部署说明.md)各自的使用条件。

## 模型、织物和影像

- 三维犬体改编自 Mint 的[柴犬](https://mint.gg/free-3d-models/shiba-inu-dog)、[比格犬](https://mint.gg/free-3d-models/beagle-dog)和[腊肠犬](https://mint.gg/free-3d-models/dachshund-dog)，素材页标注 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。
- [Wool Knit](https://cc0materials.com/materials/wool-knit) 来自 CC0 Materials，用于织物颜色、粗糙度、法线和环境遮蔽。
- 公开照片与视频逐项列于[实测记录与来源](实测记录与来源.md)和[实物试穿说明](本轮实物实测说明.md)，后者记录了裁切、压缩、换装和对照方式。页面预览图中的宠物与服装也沿用这些来源。
- [Shiba hond die wil wandelen](https://commons.wikimedia.org/wiki/File:Shiba_hond_die_wil_wandelen,_-Oct,_2012_a.ogv) 由 noritama1954 拍摄，使用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。A02 对原视频进行了截取、静音、缩放、衣物编辑和画面对照。
- [Hundepulli 1](https://commons.wikimedia.org/wiki/File:Hundepulli_1.jpg) 由 Sciencia58 拍摄，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。[Dale of Norway sweater](https://commons.wikimedia.org/wiki/File:Dale_of_Norway_sweater.jpg) 由 Menswear Market 拍摄，按 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) 提供。这两张参考图做了缩放与压缩，保留各自原许可。
- 参考尺码数据来自 [Cooper Project](https://cooper-project.com/blogs/journal/dog-coat-and-jumper-size-chart)。README 中的双候选表是为验证边界条件构造的例子。

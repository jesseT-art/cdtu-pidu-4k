# 成都工业学院 · 郫都校区 4K 三维漫游

[进入校园](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/)　·　[建筑近景](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#look)　·　[自动导览](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#tour)　·　[4K 图集](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#photos)　·　[漫游手册](docs/guide.pdf)

[![从一号门上空看弘毅广场与图书馆](public/campus.jpg)](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/)

从弘毅广场出发，可以沿中轴走进图书馆门廊，绕过九洲湖，在学生宿舍区和运动场之间找路。左上角小地图有 41 处地点。选择「直接前往」跳转，或先点「带我走」，再用「自动走」沿校道前进。

| 游览方式 | 操作 |
| --- | --- |
| 手机或平板 | 用系统浏览器打开，左手摇杆移动，右侧滑动转向，双指缩放。右上角菜单切换视角、光照和画质。 |
| 电脑 | WASD 或方向键移动，鼠标拖动转向，滚轮调节远近。Shift 加速，空格跳跃，M 地图，V 视角，T 导览，P 相机。 |
| 建筑近景 | 点击画面上方的「实景参考」查看照片色样。变焦、转动或切换五种光照，点击「在此漫游」回到步行模式。 |
| 图集 | 横竖屏各 56 张。左右滑动切换，双指放大。可从[近景图集](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#details)直接查看十组建筑细节。 |

## 从照片到三维立面

| [图书馆门廊](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#look-libdoor) | [六舍临湖一侧](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#look-sixlake) |
| --- | --- |
| ![图书馆门廊的浅砂色门柱、赭色嵌板和蓝灰挑檐](public/libdoor.jpg) | ![六舍的开敞连廊与粉色楼梯间](public/sixlake.jpg) |
| [甲工楼遮阳板](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#look-jiafins) | [游泳池入口](https://cdtu-pidu-walk-1913.jesse-if.chatgpt.site/#look-poolentry) |
| ![甲工楼的金属折边和底层红墙](public/jiafins.jpg) | ![游泳池入口的格窗和两侧楼梯](public/poolentry.jpg) |

上图均为模型渲染。十个机位共记录 35 组照片色样，原图出处、取色矩形和像素尺寸收录于[实景取色记录](docs/colors.json)。门廊的门柱、嵌板、挑檐和入口玻璃另有[四组渲染对照](docs/color-test.json)。运行 `npm test` 可从仓库中的横图复核这四组颜色。光照、白平衡、天气和反射会改变观察到的颜色，不能将色样用作施工色号。

立面使用按米设定比例的面砖、砂岩、金属和浮雕纹理。建筑天光用半球采样烘焙，玻璃从 20 处校园机位采集环境反射。湖面使用镜像相机，树木、行人、风与水波随场景变化。

## 分辨率与兼容性

- 支持硬件加速的 WebGL 2 浏览器默认使用 4K 档。16∶9 画面为 3840 × 2160，其他比例按长短边扩展。菜单显示浏览器实际绘图缓冲区的尺寸。极端长宽比、GPU 上限与显存压力可能限制输出。
- 画质可改为 1440p 或 1080p，拍照时仍会尝试使用 4K。帧率偏低时会调节远景复杂度和反射更新频率。图集与三维运行时均不依赖外站加载模型。
- 缺少 WebGL 2、图形上下文丢失或缺少硬件加速时优先显示 4K 图集。软件光栅化设备可尝试进入 1080p 简化三维。此时取消部分法线、实时阴影和湖面反射，以便操作。
- 已用 WebKit、Chromium 和触屏模拟检查横竖屏、摇杆、画质切换与相机。设备发热、物理屏幕精度和实际帧率取决于手机及浏览器。

## 位置依据与限制

这是一份独立制作的校园室外重建，未经校方测绘或验收。地面路网、水岸和建筑轮廓结合学校入学指南、赛点图、公开照片及影像校准。高分辨率对照影像拍摄于 2025 年 4 月 30 日。2026 年 12 月的 Sentinel-2 影像用于复核片区变化。公开影像无法确认每一处新建、改名或翻修。

一至六舍按校园图定位。田径场旁斜向红顶院落与四舍东侧浅色楼群分别按可见轮廓建模。七、八舍楼号对应仍为推定，地图上用星号标记。高度、背立面、部分设施用途及被树木遮挡的细节含估算。项目不含室内，路线只供虚拟漫游。校内实际通行请遵循现场指示。

## 下载三维模型

三个 ZIP 分别包含一个原始模型。下载后解压即可使用。若已克隆仓库，运行 `npm run unpack` 可将三份文件解压至 `build/prebuilt/`，程序会核对 [SHA-256 清单](models/SHA256SUMS.txt)。

| 模型文件 | 内容 | 压缩包大小 |
| --- | --- | ---: |
| [全景 GLB](models/landscape.glb.zip) | 校舍、九洲湖、道路、桥廊、树木和室外设施，含 1,995,830 个三角面 | 24.3 MB |
| [建筑 GLB](models/architecture.glb.zip) | 便于检查校园布局，含 674,098 个三角面 | 21.1 MB |
| [桌面沙盘 USDZ](models/tabletop.usdz.zip) | 约 1∶1000，在支持快速查看的 iPhone 或 iPad 上打开 | 12.9 MB |

在 GitHub 文件页选择「Download raw file」。两份 GLB 共享坐标，分别导入即可。模型文件为静态外景，实时光影、行人和导航由网页提供。

## 本地运行

使用 Node.js 22.12+ 或 24 及 npm。在项目根目录执行以下命令。

```sh
npm ci
npm run build
npm test
npm run offline
```

`dist/` 可部署到静态服务器，须保留相对路径。可用 `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` 在本机预览。`offline/index.html` 是带全套图片和贴图的单文件版本，适合在电脑上直接打开。构建网页不要求安装 Python 或浏览器。



## 修改校园

- src/campus.js 管理坐标、地点、道路、桥廊和公开资料。pin 是地图位置，spawn 是可站立的外部落点和初始角度。+Y 向上，单位为米，+Z 从校门深入中轴。0 度看 +Z，90 度看 +X。
- src/geometry.json 是简化的轮廓与水岸。src/context.json 是周边示意数据。src/atlas-data.json 用于跳过 WebGL 的图集地图。
- buildings、living、laboratory、residences、garden 与 sports 构建楼体和场地。ground、detail、trees、arbor、context 与 traffic 处理道路、植物、街道和外围车流。mesh 与 world 提供网格、障碍、表面高度和材质管理。
- navigation、motion、controls 管理路线、相机、行走及触控。people 构建行人和玩家动画。sky、surface、shadows、radiance 管理天光、阴影、材质和烘焙遮蔽。tour、gallery、loupe、atlas、entry、template.html 与 style.css 管理界面。
- 近景的相机位置、实景参考和颜色位于 src/closeups.json。使用 npm run cladding 可再生六类外墙贴图及其法线和门楣浮雕。更改取色时请同时更新 docs/colors.json 和对应参考。
- 贴图位于 src/textures。现有建筑天光已烘焙，几何顺序校验失败时会跳过旧光照图。外部背景、交通和人物不写入 GLB。
- 七舍和八舍的楼号对应为推定，未实地测量。变更后请同步调整地图、图集、标签、落点与参考说明。更换公开站点地址还需更新 src/brand.js 中的 publicURL 与 QR、src/template.html 中的预览图链接。

## 可选工具

GLB 导出、图集渲染和路线测试用本机浏览器。先安装匹配的 Playwright 引擎。

    npx playwright install webkit chromium
    npm run test-ui
    npm run models
    npm run verify-models
    npm run paths

建筑版包含 674,098 个三角面。全景版包括独立放置的树木与设施，共 1,995,830 个三角面。GLB 使用米制坐标，Y 轴向上。USDZ 为建筑版的 1∶1000 沙盘。静态文件与网页共用建筑外形，动画、实时反射和导览由网页提供。

生成的 GLB、统计数据、验证日志和复检视图位于 build/models。路径检查结果为 build/navigation.json，记录所有 41 × 40 个非自身的有向地点对。导出字牌使用系统字体，同一几何在不同系统上的中文字形可能有所不同。需要导出 USDZ 时，在 Python 3.12 中安装 numpy、usd-core，再运行 python3 tools/tabletop.py。建议使用 Apple Silicon 或安装完整中文字体的系统。

    npm run gallery

上面的命令根据 tools/album.cjs 中的镜头生成高质量图集 build/gallery 和体积较小的网页图集 build/gallery-web，两套均使用 3840 × 2160 或 2160 × 3840，同时写出 build/atlas.json。更新三维场景后，把生成的网页 JPEG 覆盖到 public，将 build/atlas.json 复制为 src/atlas-data.json，再构建网页和离线单文件。

## 重新烘焙建筑的天光

不更改建筑时，直接使用现有贴图即可。改动面片几何或排列后，在已安装 C++17 编译器的 macOS 或 Linux 上可执行以下流程。

    node tools/run.mjs baker webkit raw 4096 2.25
    node tools/run.mjs baker chromium check 4096 2.25
    c++ -O3 -std=c++17 -pthread lighting/bake.cpp -o lighting/bake
    node -e "console.log(require('./lighting/raw.json'))"

核对两次导出的 W、H 和 sum。根据新 raw.json 的结果填写下一行的宽高。当前版本为 4096 × 4032，每个有效像素取 224 个半球方向，最后一个参数为使用的线程数。

    lighting/bake lighting/raw.bin lighting/visibility.bin 4096 4032 224 6
    node lighting/pack.cjs
    npm run reflections

pack.cjs 生成 src/textures/bounce.png 并同步 radiance.js 中的几何校验标记。reflections 按 src/reflection-sites.json 中的机位重新采集玻璃反射。再运行 GLB 导出、图集和网页构建。

## 导览短片

需要支持 libx264 的 FFmpeg，并把 ffmpeg 放在 PATH 中或设置 FFMPEG 为可执行文件路径。配乐使用 Python 和 numpy 合成。先检查镜头样片，再输出 24 段 4K 画面。完整渲染会占用数 GB 本地空间。

    node tools/run.mjs film proof
    node tools/run.mjs film final
    python3 tools/score.py
    node tools/film-finish.cjs

镜头、时间分配和标题位于 tools/film-view.js。输出在 build/film。既有镜头未修改且只想继续中断的渲染时，可以把 final 改为 resume。

## 复核颜色

npm test 可独立复算图书馆门廊横图的四处取样。若要复查原照片，可按 [实景记录](docs/colors.json) 的 id 保存相应原始图像文件，例如 reference/libdoor.jpg，保持参考版本原有像素，将目录作为第二个参数传入。程序只读取本地文件。完整复查需要 10 个文件，包括两个取自同一张照片的不同位置。未随项目分发外部照片。

    node tools/colors.cjs . reference

## 资料署名

底图与相应衍生数据使用 ODbL 1.0，© OpenStreetMap contributors，OpenFreeMap 和 OpenMapTiles。项目引用 [34 条定位、建筑实景和影像资料](资料来源与许可.txt)。[开放地图衍生数据](郫都校区地图数据-ODbL.json) 随工程提供。Three.js MIT 许可证见 Three.js-LICENSE.txt。Poly Haven 素材为 CC0。校名仅用于标识场景，模型属于独立制作的室外近似重建。

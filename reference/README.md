# 运行、重建和复验

双击 index.html 即可编辑，打开 master.mp4 可直接观看。建议使用桌面 Chrome 或 Edge 的本地文件模式或本地安全来源。页面不依赖 npm、网络、素材服务器或外部字体文件。只有界面用系统字，片内英文均以路径绘制。不要用网页截图代替母版导出。

## 编辑

先修改字段，再点「应用并看尾版」。片名按 A–Z 读取，最多 6 个字母。集号按两位显示。有未应用参数时会阻止输出。每个镜头以第一帧定位，点击「片名」时尚未排入文字。要看完整标题，按 End 或应用当前参数。文本框内操作不截获快捷键。滑块获得焦点时用原生方向键和首尾定位，页面其余区域可用左右键逐帧，空格控制播放。窗口失去可见性会暂停。

控件中的安全框不在画布上。保持导出标签页打开，等待生成并回读，或点取消。软件与浏览器版本会影响编码流和文件体积。浏览器能力不足时可直接用参考 MP4，或用下方脚本。没有音轨。不得把显示器刷新率当作成片帧率。

## 源文件

- src/lettering.js 定义片名字形、标注字形与曲线。src/engraving.js 用局部坐标绘制两片翅、躯干、林脊、色层和颗粒缓存。
- src/shots.js 的 movie(context,plate,frame) 只按指定帧重绘。输入与当前相对时间唯一确定镜头状态。图版每次换色或换种子重建，预览与导出画布相互隔离。
- src/mux.js 以 WebCodecs 编码 AVC，输出单视频轨、单 chunk 的 ISO 基础媒体文件。写入 ftyp / moov / mdat、avcC、stts、stss、stsc、stsz 和 stco。时间戳非递增、首帧不可解码、样本不足、尾帧不可读取时阻止下载。
- src/studio.html、style.css 与 controls.js 负责编辑界面。build.py 从这个目录和上级 inputs/sequence.json 内联组装。改源码后运行 python reference/build.py，再打开 index.html。第一次验收请先在原目录核对 SHA256SUMS，改版用副本。

## 可选制作环境

以下命令都在工程根目录运行。已实测 Linux x86_64、Python 3.10.12、Playwright 1.66.1、Chromium 161.0.8219.4、FFmpeg 9.0.2 系列。安装浏览器和工具须事先备妥或联网。日常编辑和上述三个标准库检查无需安装这些第三方工具。FFmpeg 需可解码 AVC，备用出片需启用 libx264。默认从 PATH 查找 ffmpeg，也可以用环境变量 FF 和 CHROMIUM 指定可执行文件绝对路径。

    python -m pip install playwright==1.66.1
    python -m playwright install chromium
    python acceptance/check_ui.py --film
    python acceptance/movie_check.py
    python reference/render.py alternate.mp4 inputs/night.json

- check_ui.py 会操作真实浏览器页面，执行保存、坏文件、回跳、循环和取消测试。加 --film 还会测试完整影片导出到临时目录。测试页面需支持 AVC 和 WebCodecs。缺少编码器的分支另做隔离测试。
- movie_check.py 检查原片容器，调用 FFmpeg 解码每帧，与现场渲染的画布比较。用 160×90 三通道平均绝对误差，允许色彩转换和有损编码。检测细微排版问题另看高清帧。decoded.csv 是随片轨道的样本序号、时间刻度、同步标记、大小、误差与解码摘要。checksums.json 是同机渲染的 15 个 RGBA 哈希，不要求不同浏览器的绘制逐字节相同。
- --capture 是制作模式，会覆盖部分证据及母版，仅在工作副本使用。常规验收不要传此开关。
- render.py 作为不支持 WebCodecs 情况下的替代方案，逐帧送无损 PNG 给 FFmpeg，同样固定 24 fps。目标路径须不存在。它不保证压缩字节与浏览器 AVC 相同。
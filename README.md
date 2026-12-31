# 蛾时　/　MOTH HOUR

B1 03491　·　Visual Coding　·　代码生成视频　·　开场片头　·　专家

**直接观看**　打开 reference/master.mp4。片长 15 秒，无声。观察蛾翅上的眼斑变成月盘时的切点，随后打开 reference/index.html 点「振翅」，按前一帧，再按后一帧。在 frame 125 与 126 的同一圆心上，整个世界从一枚翼鳞换成了夜空。

**换一个版本**　载入 inputs/night.json，查看帧 312。点击「标本」对比前后翅。开启标题安全框，改动种子后点击「应用并看尾版」，再点「导出 MP4」。有 AVC 编码能力的浏览器会逐帧绘制和封装。无编码器时静态工作台可独立运行，另有离线导出器。

| 交付部分 | 入口 |
|---|---|
| 1　原始需求 | brief/request.md 两轮委托、七组要求 |
| 2　输入 | inputs/ 下的剪辑表、构图稿、美术规范、序列数据和第二套参数 |
| 3　参考成品 | reference/index.html、master.mp4、src/、build.py、render.py、README.md |
| 4　验收 | acceptance/rubric.md 的 30 条是非项、8 张图、帧记录及两套测试 |

根目录 RIGHTS.md 列明使用范围。SHA256SUMS 针对解压后的文件内容。请在工程根目录运行以下命令，三条仅用 Python 3.10 以上标准库。

    python verify.py
    python reference/build.py --check
    python acceptance/movie_check.py --boxes

**为何需要专家级工作**　预览、回跳和出片使用同一帧函数。轮廓、分段字形、前后翅的独立投影、微距转场、可重演颗粒、成片时间戳及取消后的状态恢复须同时一致。输出路径使用单独画布和拍摄时的参数快照。用 24000 刻度的时间基避免把 1 秒内 24 个不等长的整数微秒间隔误当作帧长。评分依据是剪辑、图像、时间轴和实际输出。

范围只包括这个虚构自然栏目片头。无配乐、旁白、上传或用户账号。未采用其他委托的成品、模板或样片作为题目。
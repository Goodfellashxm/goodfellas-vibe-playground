# Goodfellas' Vibe Playground · 野路子游乐场

> Goodfellas 的个人技术与生活博客站点。采用 `LAB-01W` 原子朋克示波终端视觉风格（暗室铸铁 / 1950s 档案手册双模式），配备连续 `20–760 Hz` 互动示波器与 9 个频率彩蛋（含 8-bit 电子冲锋号与短波 CW 摩斯电码），以及图文视频并茂的技术博客笔记（覆盖技术心得、游记见闻、个人生活与心情随笔，纯静态零强交互）。

## 当前收录的 5 篇技术博客

- **TECH-01**：EMCHub：把 EMC 暗室随身工作台与双脉冲仿真装进手机（含 1 分钟 1080p 演示视频与 4 张实机特写）
- **TECH-02**：PocketScan：用原生 C++ NDK DSP 在手机里塞进一台虚拟 EMI 接收机
- **TECH-03**：MobileSPICE：把真正的 ngspice 46 求解器搬上 Android 折叠屏
- **PLAY-01**：线下沟通牌：零服务器热点直连的 Android / HarmonyOS 双端聚会扑克（游戏娱乐）
- **PLAY-02**：SSF Touch Runner：专门为 Sudden Strike® Forever 1.21 重写一套安卓触屏手势与高清视口（游戏娱乐）

## 本地运行与构建

```bash
npm install
npm run dev           # 本地开发预览
npm run build         # 生产构建（输出至 dist/，适配 Cloudflare Pages / 腾讯云 EdgeOne Pages / GitHub Pages）
npm run build:offline # 生成可双击打开的离线单文件预览版 goodfellas-vibe-playground-offline.html
```

## 新增博客文章

直接编辑 `src/data/blogPosts.ts`，在数组最上方追加一条 `BlogPost` 对象（支持 `技术心得` / `游戏娱乐` / `游记见闻` / `个人生活` / `心情随笔` 五大分类，以及可选的封面图、1080p 分镜演示视频与多图画廊）即可自动渲染。

# Gomoku - 五子棋游戏

![Gomoku Game](https://img.shields.io/badge/Gomoku-Web%20Game-blue)
![License](https://img.shields.io/badge/license-MIT-green)

一款功能完整、界面友好的现代 Web 版五子棋游戏，支持双人对战和人机对战。采用模块化 JavaScript 开发，具备精美的 UI 设计和流畅的交互体验。

## 🎮 项目简介

五子棋（Gomoku）是一款经典的双人对弈策略游戏。本项目旨在通过现代 Web 技术重现这一经典游戏，提供以下核心体验：
- **双人对战**：本地两位玩家轮流落子
- **人机对战**：内置三种难度的 AI 对手
- **精美界面**：现代化的 UI 设计与响应式布局
- **完整功能**：支持撤销、存档、音效等丰富功能

## ✨ 功能特性

### 游戏模式
- **PvP (Player vs Player)**：本地双人对战
- **PvE (Player vs Environment)**：人机对战，支持简单、中等、困难三种难度

### 核心功能
- **棋盘交互**：支持鼠标点击与悬停预览
- **胜负判定**：自动检测横、竖、斜方向的五连珠
- **撤销操作**：支持悔棋（人机模式下自动撤销两步）
- **游戏存档**：利用 LocalStorage 保存和加载游戏进度
- **实时统计**：记录回合数、用时及胜负统计

### 视觉与听觉
- **Canvas 渲染**：高性能的棋盘与棋子绘制，支持渐变与阴影效果
- **动态反馈**：最后落子标记、胜利连线高亮、悬停半透明预览
- **音效系统**：基于 Web Audio API 生成的落子、胜利及点击音效
- **响应式设计**：完美适配桌面端与移动端设备

## 🛠️ 技术栈

- **HTML5 Canvas**：用于棋盘与棋子的图形渲染
- **CSS3**：Flexbox 布局、渐变色、动画与媒体查询
- **Vanilla JavaScript (ES6+)**：
  - **模块化开发**：使用 ES Modules (`import/export`) 组织代码
  - **面向对象**：采用 Class 语法构建游戏核心逻辑
  - **AI 算法**：实现 Minimax 算法与 Alpha-Beta 剪枝优化

## 📂 项目结构

```text
com/
├── assets/          # 静态资源（图片、音频等）
├── css/
│   └── style.css    # 全局样式与响应式设计
├── js/
│   ├── ai.js        # AI 逻辑（启发式评估、Minimax）
│   ├── audio.js     # 音效管理（Web Audio API）
│   ├── board.js     # 棋盘状态管理与胜负判定
│   ├── game.js      # 游戏主控制器（流程协调）
│   ├── input.js     # 输入处理（鼠标与触摸事件）
│   ├── renderer.js  # 渲染引擎（Canvas 绘制）
│   ├── storage.js   # 数据持久化（LocalStorage）
│   └── utils.js     # 通用工具函数
├── md/              # 项目开发文档与测试报告
└── index.html       # 游戏入口文件
```

## 🚀 快速开始

1. **克隆仓库**
   ```bash
   git clone <repository-url>
   cd gomoku
   ```

2. **运行游戏**
   直接在浏览器中打开 `com/index.html` 文件即可开始游戏。

   > **推荐方式**：使用 VS Code 的 "Live Server" 插件或 Python 开启本地服务器以获得最佳体验：
   > ```bash
   > python -m http.server 8000
   > # 访问 http://localhost:8000/com/index.html
   > ```

## 💡 核心模块说明

| 模块 | 职责 |
| :--- | :--- |
| **Game** | 游戏的“大脑”，负责协调各模块交互、控制游戏流程 |
| **Board** | 维护 15x15 二维数组，处理落子合法性与胜负逻辑 |
| **Renderer** | 负责 Canvas 的每一帧绘制，包括背景、网格、棋子及特效 |
| **AI** | 智能对手，根据难度执行随机、启发式或深度搜索决策 |
| **InputHandler** | 统一处理鼠标与触摸事件，并转换为棋盘坐标 |
| **AudioManager** | 动态生成游戏音效，无需外部音频文件 |

## 📝 开发计划

- [ ] 增加联机对战功能（WebSocket）
- [ ] 提供更多棋盘主题与棋子皮肤
- [ ] 优化 AI 算法，支持更深层的搜索
- [ ] 增加开局库与残局挑战模式

## 🤝 贡献指南

欢迎提交 Issue 或 Pull Request！如果你有任何建议或发现了 Bug，请随时联系。

## 📄 许可证

本项目遵循 MIT 许可证。

---
**Made with ❤️ by a Senior Software Engineer**

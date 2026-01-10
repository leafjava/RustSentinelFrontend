# RustSentinel 前端

基于 Next.js 的 RustSentinel 智能审计终端前端界面。

## 功能特性

- 🛡️ Rust 代码智能审计
- 🚀 实时分析代码漏洞
- 📊 Markdown 格式审计报告
- 🎨 现代化 UI 设计（基于 HeroUI）

## 快速开始

### 1. 启动后端推理服务

在后端项目目录运行：

```bash
start_simple_server.bat
```

这将启动推理服务在 `http://localhost:8000`

### 2. 安装前端依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

前端将运行在 `http://localhost:3000`

## 使用说明

1. 在左侧文本框粘贴 Rust 代码
2. 点击"🚀 开始审计"按钮
3. 等待 AI 分析（通常需要几秒到几十秒）
4. 在右侧查看审计报告

## 技术栈

- **框架**: Next.js 15
- **UI 库**: HeroUI
- **样式**: Tailwind CSS
- **语言**: TypeScript

## API 接口

前端调用后端的 OpenAI 兼容 API：

- **端点**: `http://localhost:8000/v1/chat/completions`
- **方法**: POST
- **格式**: JSON

## 注意事项

- 确保后端推理服务已启动
- 首次加载模型可能需要 1-2 分钟
- 建议使用支持 GPU 的环境以获得更快的推理速度

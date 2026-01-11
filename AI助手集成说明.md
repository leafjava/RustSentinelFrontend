# RustSentinel AI 智能助手集成说明

## 概述

已成功为 RustSentinel 添加了智能客服功能，使用本地 Ollama 推理引擎，为新用户提供实时答疑解惑。

## 新增功能

### 1. 浮动 AI 助手按钮
- 位置：页面右侧浮动
- 特性：
  - 可拖动调整位置
  - 自动吸附到屏幕边缘
  - 鼠标悬停时展开
  - 点击打开对话窗口

### 2. AI 对话窗口
- 功能：
  - 实时对话交互
  - 快速问题按钮
  - 消息历史记录
  - 流畅的用户体验

### 3. 智能客服能力
- 回答平台使用问题
- 解释 Rust 安全审计流程
- 指导钱包连接
- 说明支付流程
- 介绍平台功能

## 技术实现

### 前端组件

#### 1. FloatingButton 组件
```typescript
// 位置：components/floating-button.tsx
- 可拖动的浮动按钮
- 自动吸附功能
- 响应式设计
```

#### 2. PopupAssistant 组件
```typescript
// 位置：components/popup-assistant.tsx
- 对话界面
- 消息管理
- API 调用
- 快速操作按钮
```

#### 3. Layout 集成
```typescript
// 位置：app/layout.tsx
- 全局集成 AI 助手
- 状态管理
```

### 后端 API

#### 新增端点：`/v1/assistant/chat`
```python
# 位置：simple_server_ollama_with_db.py
POST /v1/assistant/chat
{
  "messages": [
    {
      "role": "user",
      "content": "用户问题"
    }
  ]
}
```

**特点：**
- 专门的客服系统提示词
- 优化的推理参数（temperature: 0.7, max_tokens: 512）
- 更短的超时时间（60秒）
- 中文友好回答

## 使用方法

### 1. 启动后端服务
```bash
cd coconut-RustSentinel/httpsgithub.comXcoconut114514RustSentinel-of-ShanghaiOpen
start_server_with_db_ollama.bat
```

### 2. 启动前端
```bash
cd coconut-RustSentinel/RustSentinelFrontend
npm run dev
```

### 3. 使用 AI 助手
1. 打开 RustSentinel 网站
2. 点击右侧浮动的 AI 助手按钮
3. 选择快速问题或输入自定义问题
4. 获得实时回答

## 快速问题示例

预设的快速问题包括：
1. "如何使用 RustSentinel 审计代码？"
2. "支持哪些 Rust 安全检查？"
3. "如何连接钱包？"
4. "审计费用是多少？"

## 系统提示词

AI 助手配置了专门的系统提示词，包含：
- 平台介绍
- 主要功能说明
- 使用流程指导
- 安全检查类型
- 支付流程说明

## API 对比

| 端点 | 用途 | 超时 | Temperature | Max Tokens |
|------|------|------|-------------|------------|
| `/v1/chat/completions` | 代码审计 | 300s | 0.2 | 2048 |
| `/v1/assistant/chat` | 智能客服 | 60s | 0.7 | 512 |

## 配置选项

### 修改模型
编辑 `simple_server_ollama_with_db.py`：
```python
MODEL_NAME = "deepseek-coder:6.7b"  # 改为其他模型
```

### 修改推理参数
```python
"options": {
    "temperature": 0.7,    # 调整创造性（0-1）
    "num_predict": 512     # 调整回答长度
}
```

### 自定义快速问题
编辑 `components/popup-assistant.tsx`：
```typescript
const quickActions = [
  '你的问题1',
  '你的问题2',
  // ...
]
```

### 自定义系统提示词
编辑 `simple_server_ollama_with_db.py` 中的 `assistant_chat` 函数：
```python
system_prompt = """你的自定义提示词..."""
```

## 样式定制

### 浮动按钮
- 大小：80x80px（可在 FloatingButton 组件中调整）
- 颜色：蓝紫渐变（可修改 Tailwind 类）
- 位置：右侧中下部（可调整 coefficientHeight）

### 对话窗口
- 尺寸：500x600px
- 主题：支持深色/浅色模式
- 样式：使用 Tailwind CSS

## 故障排除

### 1. 连接失败
**问题：** "连接服务器失败"
**解决：**
- 确保后端服务运行在 `http://localhost:8000`
- 检查 Ollama 服务是否运行
- 查看浏览器控制台错误信息

### 2. 回答缓慢
**问题：** AI 回答时间过长
**解决：**
- 使用更小的模型（如 `deepseek-coder:1.3b`）
- 减少 `num_predict` 参数
- 确保 GPU 可用

### 3. 回答质量差
**问题：** AI 回答不准确
**解决：**
- 使用更大的模型（如 `deepseek-coder:33b`）
- 调整 temperature 参数
- 优化系统提示词

## 性能优化

### 1. 模型选择
- **快速响应：** `deepseek-coder:1.3b` 或 `qwen:4b`
- **平衡：** `deepseek-coder:6.7b`（推荐）
- **高质量：** `deepseek-coder:33b`

### 2. 缓存优化
- Ollama 会自动缓存模型
- 首次加载较慢，后续快速

### 3. 并发处理
- 后端支持多用户同时使用
- 每个请求独立处理

## 扩展功能建议

### 1. 对话历史持久化
- 保存用户对话到数据库
- 支持对话恢复

### 2. 多语言支持
- 添加英文/日文等语言
- 自动检测用户语言

### 3. 上下文记忆
- 记住用户之前的问题
- 提供更连贯的对话

### 4. 语音交互
- 添加语音输入
- 文字转语音输出

### 5. 知识库集成
- 连接文档数据库
- RAG（检索增强生成）

## 相关文件

### 前端
- `components/floating-button.tsx` - 浮动按钮组件
- `components/popup-assistant.tsx` - 对话窗口组件
- `app/layout.tsx` - 全局布局集成

### 后端
- `simple_server_ollama_with_db.py` - 服务器主程序
- `start_server_with_db_ollama.bat` - 启动脚本

### 文档
- `Ollama数据库版本说明.md` - Ollama 配置说明
- `AI助手集成说明.md` - 本文档

## 总结

RustSentinel 现在拥有了一个功能完整的 AI 智能助手，可以：
- ✅ 实时回答用户问题
- ✅ 使用本地推理（保护隐私）
- ✅ 友好的用户界面
- ✅ 快速响应
- ✅ 中文支持
- ✅ 可定制化

这将大大提升新用户的使用体验，降低学习门槛！

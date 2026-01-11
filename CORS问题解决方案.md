# CORS 错误解决方案

## 🔴 问题描述

当前端（http://localhost:3000）尝试访问后端（http://localhost:8000）时，浏览器报错：

```
Access to fetch at 'http://localhost:8000/v1/chat/completions' from origin 'http://localhost:3000' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## ✅ 解决方案

### 方案 1: 修复后端 CORS（推荐）

已经为你修复了后端代码，现在需要重启后端服务。

#### 步骤：

1. **停止当前后端服务**
   - 在运行 `start_simple_server.bat` 的窗口按 `Ctrl+C`

2. **安装 flask-cors**
   ```bash
   cd httpsgithub.comXcoconut114514RustSentinel-of-ShanghaiOpen
   fix_cors.bat
   ```
   或者手动安装：
   ```bash
   venv\Scripts\activate
   pip install flask-cors
   ```

3. **重新启动后端**
   ```bash
   start_simple_server.bat
   ```

4. **刷新前端页面**
   - 在浏览器中刷新 http://localhost:3000
   - 重新尝试审计

### 方案 2: 使用浏览器插件（临时方案）

如果方案 1 不起作用，可以临时使用浏览器插件：

#### Chrome/Edge:
1. 安装 "CORS Unblock" 或 "Allow CORS" 扩展
2. 启用扩展
3. 刷新页面

⚠️ **注意**: 这只是临时方案，生产环境不推荐

### 方案 3: 使用 Next.js 代理（备选）

前端已经配置了 API 代理，可以修改前端代码使用代理：

#### 修改 `app/page.tsx`:

```typescript
// 将这行：
const response = await fetch("http://localhost:8000/v1/chat/completions", {

// 改为：
const response = await fetch("/api/v1/chat/completions", {
```

这样请求会通过 Next.js 服务器转发，避免 CORS 问题。

## 🔍 验证修复

### 1. 检查后端是否支持 CORS

打开浏览器开发者工具（F12），在 Console 中运行：

```javascript
fetch('http://localhost:8000/health')
  .then(r => r.json())
  .then(d => console.log('✅ CORS 已修复:', d))
  .catch(e => console.error('❌ CORS 仍有问题:', e))
```

如果看到 `✅ CORS 已修复`，说明问题解决了。

### 2. 检查后端日志

后端启动时应该看到：

```
正在加载模型...
模型加载完成！
==================================================
服务器启动成功！
API 地址: http://localhost:8000/v1/chat/completions
==================================================
```

### 3. 测试审计功能

1. 在前端粘贴测试代码
2. 点击"🚀 开始审计"
3. 应该能看到加载动画和审计结果

## 📋 已修改的文件

### 后端文件：

1. **simple_server.py**
   ```python
   from flask_cors import CORS
   app = Flask(__name__)
   CORS(app)  # 启用 CORS 支持
   ```

2. **requirements.txt**
   ```
   flask-cors>=4.0.0  # 新增
   ```

3. **start_simple_server.bat**
   ```bash
   pip install flask flask-cors transformers accelerate -q
   ```

## 🐛 常见问题

### Q1: 安装 flask-cors 失败

**解决**:
```bash
# 使用国内镜像
pip install flask-cors -i https://pypi.tuna.tsinghua.edu.cn/simple
```

### Q2: 重启后端后仍然报错

**解决**:
1. 清除浏览器缓存（Ctrl+Shift+Delete）
2. 硬刷新页面（Ctrl+F5）
3. 检查后端代码是否正确修改

### Q3: 端口被占用

**解决**:
```bash
# 查找占用 8000 端口的进程
netstat -ano | findstr :8000

# 结束进程（替换 PID）
taskkill /PID <进程ID> /F
```

### Q4: 虚拟环境未激活

**解决**:
```bash
cd httpsgithub.comXcoconut114514RustSentinel-of-ShanghaiOpen
venv\Scripts\activate
```

## 🔧 技术细节

### CORS 是什么？

CORS (Cross-Origin Resource Sharing) 是浏览器的安全机制，防止恶意网站访问其他域的资源。

### 为什么会有 CORS 问题？

- 前端运行在 `http://localhost:3000`
- 后端运行在 `http://localhost:8000`
- 不同端口被视为不同的"源"（Origin）
- 浏览器默认阻止跨源请求

### flask-cors 做了什么？

在响应头中添加：
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

这告诉浏览器允许跨源请求。

## 📞 仍然无法解决？

如果以上方案都不起作用，请检查：

1. ✅ 后端服务是否正常运行
2. ✅ 端口 8000 是否可访问
3. ✅ 防火墙是否阻止连接
4. ✅ 浏览器是否是最新版本
5. ✅ 是否有其他安全软件拦截

### 调试命令：

```bash
# 测试后端健康检查
curl http://localhost:8000/health

# 测试 CORS 头
curl -H "Origin: http://localhost:3000" -I http://localhost:8000/health
```

应该看到响应头中包含：
```
Access-Control-Allow-Origin: *
```

## 🎯 快速修复清单

- [ ] 停止后端服务（Ctrl+C）
- [ ] 运行 `fix_cors.bat` 或手动安装 `flask-cors`
- [ ] 重新启动后端 `start_simple_server.bat`
- [ ] 刷新前端页面（Ctrl+F5）
- [ ] 测试审计功能

完成以上步骤后，CORS 问题应该就解决了！

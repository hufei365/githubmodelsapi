# GitHub Models 快速启动指南

## 🚀 5分钟快速开始

### 1. 克隆和安装

```bash
git clone https://github.com/your-username/github-models-demo
cd github-models-demo
npm install
```

### 2. 设置 GitHub Token

```bash
# 创建 GitHub Personal Access Token
# 访问: https://github.com/settings/tokens
# 权限: public_repo (或 repo)

export GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
```

### 3. 选择运行模式

#### 🆓 免费层模式（推荐新手）
```bash
npm run config:free
```
- ✅ 自动速率限制管理
- ✅ 友好的错误提示
- ✅ 使用统计显示
- ⚡ 15 RPM (低级模型), 10 RPM (高级模型)

#### 💼 付费层模式
```bash
# Copilot Pro
npm run config:pro

# Copilot Business
npm run config:business

# Copilot Enterprise
npm run config:enterprise
```

#### 📦 批量处理模式
```bash
npm run config:batch
```
- 🔄 优化的批量请求处理
- ⏱️ 自动请求间隔控制
- 📊 详细的进度显示

#### ⚡ 开发测试模式（谨慎使用）
```bash
npm run no-limits
```
- ⚠️ 禁用速率限制
- 🚫 可能快速触及 API 限制
- 🧪 仅用于开发测试

## 📊 速率限制对比

| 特性 | 免费层 | Copilot Pro | Copilot Business | Copilot Enterprise |
|------|--------|-------------|------------------|-------------------|
| 低级模型 RPM | 15 | 15 | 15 | 20 |
| 高级模型 RPM | 10 | 10 | 10 | 15 |
| 每日请求 (低级) | 150 | 150 | 300 | 450 |
| 每日请求 (高级) | 50 | 50 | 100 | 150 |
| 输出 Token | 4K | 4K | 4K | 8K |
| 并发请求 | 5 | 5 | 5 | 8 |

## 💡 最佳实践

### ✅ 推荐做法

1. **总是启用速率限制管理**
   ```javascript
   const demo = new GitHubModelsDemo({
     enableRateLimiting: true,  // ✅ 推荐
     respectLimits: true
   });
   ```

2. **优先使用低级模型**
   ```javascript
   // ✅ gpt-4o-mini: 15 RPM
   await demo.basicChatCompletion('gpt-4o-mini', prompt);

   // ⚠️ gpt-4o: 10 RPM
   await demo.basicChatCompletion('gpt-4o', prompt);
   ```

3. **监控使用情况**
   ```javascript
   // ✅ 显示当前使用状态
   demo.showUsageStatus('gpt-4o-mini');
   ```

4. **使用批量处理**
   ```javascript
   // ✅ 自动管理速率的批量处理
   await demo.batchRequests(prompts, 'gpt-4o-mini');
   ```

### ❌ 避免的做法

1. **禁用速率限制（生产环境）**
   ```javascript
   // ❌ 生产环境中避免
   const demo = new GitHubModelsDemo({
     enableRateLimiting: false
   });
   ```

2. **忽略错误处理**
   ```javascript
   // ❌ 没有错误处理
   await demo.basicChatCompletion('gpt-4o', prompt);

   // ✅ 正确的错误处理
   try {
     await demo.basicChatCompletion('gpt-4o', prompt);
   } catch (error) {
     if (error.status === 429) {
       console.log('速率限制，请稍后重试');
     }
   }
   ```

3. **高频调用高级模型**
   ```javascript
   // ❌ 避免在循环中频繁调用高级模型
   for (const item of items) {
     await demo.basicChatCompletion('gpt-4o', prompt); // 10 RPM 限制
   }

   // ✅ 使用低级模型或添加延迟
   for (const item of items) {
     await demo.basicChatCompletion('gpt-4o-mini', prompt); // 15 RPM 限制
     await new Promise(resolve => setTimeout(resolve, 4000)); // 安全间隔
   }
   ```

## 🔧 常见使用场景

### 1. GitHub Actions 中的 AI 功能

```yaml
# .github/workflows/ai-bot.yml
name: AI Bot
on: [push, pull_request]

permissions:
  models: read  # 🔑 必需

jobs:
  ai-task:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
    - run: npm install
    - name: Run AI Task
      run: npm run config:free  # 使用免费层配置
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 2. 本地开发环境

```bash
# 设置环境变量
export GITHUB_TOKEN=your_token_here
export COPILOT_TIER=free

# 运行演示
npm start
```

### 3. 服务器部署

```bash
# 使用 PM2 或类似工具
export GITHUB_TOKEN=your_token_here
export COPILOT_TIER=business
export ENABLE_RATE_LIMITING=true

node demo.js
```

## 🛠️ 故障排除

### 问题 1: "GITHUB_TOKEN not found"
```bash
# 解决方案
export GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
npm start
```

### 问题 2: 频繁的 429 错误
```bash
# 解决方案：启用速率限制管理
npm run config:free  # 或其他配置
```

### 问题 3: 权限错误 403
- 检查 Token 权限设置
- 确保 Token 未过期
- 在 GitHub Actions 中添加 `models: read`

### 问题 4: 请求太慢
```bash
# 如果有付费层，使用更高级的配置
npm run config:enterprise

# 或禁用速率限制（谨慎）
npm run no-limits
```

## 📈 升级建议

### 什么时候考虑升级？

1. **免费层限制不够用**
   - 每天超过 150 个请求（低级模型）
   - 需要更大的上下文窗口
   - 需要更低的延迟

2. **企业使用**
   - 需要更高的可靠性
   - 更多的并发请求
   - 商业项目使用

### 升级路径
```
免费层 → Copilot Pro → Copilot Business → Copilot Enterprise
 ↓           ↓              ↓                 ↓
基础使用    个人项目      小团队使用        企业级使用
```

## 🎯 下一步

1. **尝试不同配置**
   ```bash
   npm run config:free      # 免费层
   npm run config:pro       # Copilot Pro
   npm run examples         # 实际使用场景
   ```

2. **查看详细文档**
   - [完整 README](README.md)
   - [配置选项](config.example.js)
   - [使用示例](usage-examples.js)

3. **集成到你的项目**
   ```javascript
   import GitHubModelsDemo from './demo.js';

   const ai = new GitHubModelsDemo({
     enableRateLimiting: true,
     copilotTier: 'free'
   });

   const response = await ai.basicChatCompletion(
     'gpt-4o-mini',
     'Your prompt here'
   );
   ```

---

**🎉 恭喜！你现在可以安全、高效地使用 GitHub Models 了！**

记住：速率限制管理让你的应用更稳定，用户体验更好。

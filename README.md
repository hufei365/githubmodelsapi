# GitHub Models Node.js Demo

这是一个展示如何使用 GitHub Models API 的完整 Node.js 示例项目。GitHub Models 提供了免费的 AI 推理服务，兼容 OpenAI API，让开源项目能够轻松集成 AI 功能。

## 🌟 特性

- ✅ **免费使用**: 所有 GitHub 用户都可以免费访问
- 🔌 **完全兼容**: 兼容 OpenAI SDK 和 API
- 🚀 **零配置**: 在 GitHub Actions 中无需额外设置
- 🎯 **多模型支持**: GPT-4o、Llama 3、DeepSeek 等多种模型
- 💬 **丰富示例**: 包含聊天、代码审查、文档生成等多种用例
- ⚡ **速率限制管理**: 内置智能速率限制管理，自动遵守 API 限制
- 🔄 **自动重试**: 智能重试机制，处理临时错误
- 📊 **使用统计**: 实时显示 API 使用情况和限制状态

## 🚦 速率限制说明

GitHub Models 根据 Copilot 订阅层级提供不同的速率限制。免费层级提供低级模型每分钟 15 次请求，高级模型每分钟 10 次请求，每日分别限制 150 和 50 次请求。

### 详细限制表

| 模型类别 | 免费层 | Copilot Pro | Copilot Business | Copilot Enterprise |
|---------|-------|-------------|------------------|-------------------|
| **低级模型** (gpt-4o-mini, Llama-3.2 等) |
| 每分钟请求 | 15 | 15 | 15 | 20 |
| 每日请求 | 150 | 150 | 300 | 450 |
| 输入 Token | 8,000 | 8,000 | 8,000 | 16,000 |
| 输出 Token | 4,000 | 4,000 | 4,000 | 8,000 |
| 并发请求 | 2 | 2 | 2 | 4 |
| **特殊模型** |
| DeepSeek-R1 | 1/分钟, 8/天 | 1/分钟, 8/天 | 2/分钟, 10/天 | 2/分钟, 12/天 |
| xAI Grok-3 | 1/分钟, 15/天 | 1/分钟, 15/天 | 2/分钟, 20/天 | 2/分钟, 30/天 |

⚠️ **重要**: 这些限制会不定期调整，建议启用内置速率限制管理来自动处理。

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

#### 方式一：使用 .env 文件（推荐）

1. 初始化配置文件：
```bash
npm run setup
# 或手动复制: cp .env.example .env
```

2. 编辑 `.env` 文件，添加您的配置：
```bash
# 必需：GitHub Personal Access Token
GITHUB_TOKEN=your_github_token_here

# 可选：其他配置
ENABLE_RATE_LIMITING=true
COPILOT_TIER=free
RESPECT_LIMITS=true
GITHUB_MODELS_CONFIG=free
DEBUG=false
```

3. 创建 GitHub Personal Access Token (PAT)：
   - 访问 [GitHub Settings > Personal access tokens](https://github.com/settings/personal-access-tokens)
   - 点击 "Generate new token (classic)"
   - 选择 `public_repo` 权限（如果需要访问私有仓库，选择 `repo`）
   - 将生成的 token 添加到 `.env` 文件中的 `GITHUB_TOKEN`

#### 方式二：环境变量（传统方式）
直接设置环境变量：

```bash
export GITHUB_TOKEN=your_github_pat_here
```

#### 方式三：GitHub Actions
在 workflow 文件中添加权限：

```yaml
permissions:
  contents: read
  models: read  # 启用 GitHub Models
```

### 3. 验证配置

检查环境配置是否正确：

```bash
npm run check-env
```

这将验证：
- `.env` 文件是否存在
- 必需的环境变量是否已设置
- 配置值是否有效
- GitHub Token 格式是否正确

### 4. 运行示例

```bash
npm start
```

## 📁 项目结构

```
github-models-demo/
├── main.js              # 主要演示代码（含速率限制管理）
├── use-example.js       # 实际使用场景示例
├── config.example.js    # 配置文件示例
├── check-env.js         # 环境配置检查脚本
├── package.json         # 项目配置
├── .env.example         # 环境变量模板
├── .env                 # 环境变量配置（需要创建）
├── .gitignore           # Git 忽略文件（保护敏感信息）
├── README.md           # 使用说明
└── .github/
    └── workflows/
        └── demo.yml    # GitHub Actions 示例
```

## 🔧 可用脚本

```bash
npm start           # 运行主演示程序
npm run examples    # 运行使用场景示例
npm run check-env   # 检查环境配置
npm run setup       # 初始化 .env 文件
```

## 🎯 功能示例

### 基本聊天完成（自动速率限制）

```javascript
import GitHubModelsDemo from './main.js';

// 启用速率限制管理的配置
const demo = new GitHubModelsDemo({
  enableRateLimiting: true,
  copilotTier: 'free',
  respectLimits: true
});

await demo.basicChatCompletion('gpt-4o-mini', '你好，请介绍一下 GitHub Models');
```

### 批量请求（智能速率控制）

```javascript
const prompts = [
  '什么是 JavaScript?',
  '什么是 Python?',
  '什么是 React?'
];

// 自动管理速率限制，按需等待
await demo.batchRequests(prompts, 'gpt-4o-mini');
```

### 高级配置示例

```javascript
// 企业级配置
const enterpriseDemo = new GitHubModelsDemo({
  enableRateLimiting: true,
  copilotTier: 'enterprise',  // 更高的限制
  respectLimits: true
});

// 开发模式（禁用限制，谨慎使用）
const devDemo = new GitHubModelsDemo({
  enableRateLimiting: false,  // 禁用速率限制
  copilotTier: 'free',
  respectLimits: false
});
```

## 🤖 支持的模型

GitHub Models 目前支持以下模型：

### 🔹 低级别模型（15 RPM 免费层）
- `gpt-4o-mini` - GPT-4 Omni Mini
- `gpt-3.5-turbo` - GPT-3.5 Turbo
- `meta-llama/Llama-3.2-3B-Instruct`
- `meta-llama/Llama-3.2-1B-Instruct`
- `microsoft/Phi-3.5-mini-instruct`

### 🔸 高级别模型（10 RPM 免费层）
- `gpt-4o` - GPT-4 Omni
- `gpt-4` - GPT-4

### 🔴 特殊限制模型
- `deepseek-ai/DeepSeek-R1` - 1 RPM 免费层
- `xAI/Grok-3` - 1 RPM 免费层
- `xAI/Grok-3-Mini` - 2 RPM 免费层

## ⚡ 速率限制管理功能

### 自动限制检查
```javascript
// 检查是否可以发送请求
const check = demo.canMakeRequest('gpt-4o');
if (!check.canRequest) {
  console.log(check.message); // 显示限制原因和建议等待时间
}
```

### 智能等待机制
```javascript
// 自动等待直到可以发送请求
await demo.waitForRateLimit('gpt-4o-mini');
// 请求将在合适的时机发送
```

### 使用情况显示
```javascript
// 显示当前模型的使用情况
demo.showUsageStatus('gpt-4o-mini');
// 输出: 每分钟 3/15, 今日 25/150, 并发 1/5
```

### 智能重试
```javascript
// 带重试机制的请求
const response = await demo.requestWithRetry(
  'gpt-4o-mini',
  [{ role: 'user', content: 'Hello' }],
  { max_tokens: 100 },
  3  // 最大重试 3 次
);
```

## 🔧 GitHub Actions 集成

创建 `.github/workflows/ai-demo.yml`：

```yaml
name: AI Demo with GitHub Models

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read
  models: read  # 🔑 关键：启用 GitHub Models

jobs:
  ai-demo:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'

    - name: Install dependencies
      run: npm install

    - name: Run AI Demo
      run: npm start
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        COPILOT_TIER: free  # 设置合适的层级
        ENABLE_RATE_LIMITING: true
```

## 🔧 环境变量配置详解

### 必需变量

| 变量名 | 描述 | 示例值 | 获取方式 |
|--------|------|--------|----------|
| `GITHUB_TOKEN` | GitHub Personal Access Token | `ghp_xxxxxxxxxxxx` | [GitHub Settings](https://github.com/settings/personal-access-tokens) |

### 可选变量

| 变量名 | 描述 | 默认值 | 可选值 |
|--------|------|--------|--------|
| `ENABLE_RATE_LIMITING` | 启用速率限制管理 | `true` | `true`, `false` |
| `COPILOT_TIER` | Copilot 订阅层级 | `free` | `free`, `pro`, `business`, `enterprise` |
| `RESPECT_LIMITS` | 严格遵守 API 限制 | `true` | `true`, `false` |
| `GITHUB_MODELS_CONFIG` | 预定义配置 | `free` | `free`, `pro`, `business`, `enterprise`, `development`, `batch` |
| `GITHUB_MODELS_BASE_URL` | 自定义 API 基础 URL | `https://models.github.ai/inference` | 任何有效 URL |
| `DEBUG` | 调试模式 | `false` | `true`, `false` |
| `NODE_ENV` | 环境模式 | `development` | `development`, `production` |

### 配置示例

#### 开发环境 (.env)
```bash
# 基本配置
GITHUB_TOKEN=ghp_your_token_here
ENABLE_RATE_LIMITING=true
COPILOT_TIER=free
RESPECT_LIMITS=true

# 调试配置
DEBUG=true
NODE_ENV=development
```

#### 生产环境 (.env.production)
```bash
# 生产配置
GITHUB_TOKEN=ghp_your_production_token
ENABLE_RATE_LIMITING=true
COPILOT_TIER=business
RESPECT_LIMITS=true
DEBUG=false
NODE_ENV=production

# 优化设置
GITHUB_MODELS_CONFIG=business
```

#### 批量处理 (.env.batch)
```bash
# 批量处理优化
GITHUB_TOKEN=ghp_your_token_here
GITHUB_MODELS_CONFIG=batch
ENABLE_RATE_LIMITING=true
RESPECT_LIMITS=true
COPILOT_TIER=free
```

### 安全注意事项

⚠️ **重要安全提示**：
- 永远不要将 `.env` 文件提交到版本控制系统
- 定期更新 GitHub Token
- 为不同环境使用不同的 Token
- 确保 `.gitignore` 包含 `.env*` 文件
- 在生产环境中使用最小权限原则

### 配置验证

使用内置的配置检查工具：

```bash
# 检查当前配置
npm run check-env

# 输出示例
🔍 GitHub Models API 环境配置检查

📁 文件检查:
   .env 文件: ✅ 存在
   .env.example 文件: ✅ 存在

🔑 必需环境变量检查:
   GITHUB_TOKEN: ✅ 已配置
      描述: GitHub Personal Access Token
      当前值: ***hidden***

⚙️ 可选环境变量检查:
   ENABLE_RATE_LIMITING: ✅ 已配置
      描述: 启用速率限制
      当前值: true

🔧 配置验证:
   Copilot 层级: ✅ 有效 (free)
   模型配置: ✅ 有效 (free)

📊 检查总结:
   ✅ 环境配置正常，可以运行程序
   🚀 准备就绪！运行 npm start 开始使用
```

## 💡 实际应用场景

### 1. 代码审查机器人

```javascript
// PR 中自动进行代码审查，考虑速率限制
const review = await demo.codeReviewAssistant(diffContent, 'javascript');
// 程序会自动管理 API 调用频率
```

### 2. 智能问题标签

```javascript
// 分析 GitHub Issue 并自动添加标签
const analysis = await demo.basicChatCompletion(
  'gpt-4o-mini',  // 使用低级模型节省配额
  `分析这个 GitHub Issue 并建议合适的标签: ${issueContent}`
);
```

### 3. 批量文档生成

```javascript
// 批量处理，自动遵守速率限制
const functions = ['func1', 'func2', 'func3'];
for (const func of functions) {
  await demo.documentationGenerator(func.code, func.name);
  // 自动等待和重试机制确保不会触及限制
}
```

## 📈 费用和限制优化建议

### 🆓 免费层优化策略
1. **优先使用低级模型**: `gpt-4o-mini` 有更高的 RPM (15 vs 10)
2. **启用速率限制管理**: 避免触及 429 错误
3. **批量处理**: 使用 `batchRequests` 方法优化请求时序
4. **控制并发**: 免费层最多 5 个并发请求

### 💼 付费层优势
- 🚀 **更高 RPM**: Business 层级某些模型有更高限制
- 📚 **更大上下文**: Enterprise 支持 16k 输入，8k 输出
- ⚡ **更低延迟**: 独立部署，不与免费用户共享队列
- 🛡️ **更稳定**: 优先级更高的服务质量

## 🛠️ 故障排除

### 常见问题和解决方案

1. **"GITHUB_TOKEN not found" 错误**
   ```bash
   export GITHUB_TOKEN=your_github_pat_here
   ```

2. **速率限制错误 (429)**
   ```javascript
   // 启用内置速率限制管理
   const demo = new GitHubModelsDemo({ enableRateLimiting: true });
   ```

3. **权限错误 (403)**
   - 确保 PAT 具有正确权限
   - 在 GitHub Actions 中添加 `models: read` 权限

4. **模型不可用**
   - 检查模型名称是否正确
   - 某些模型可能需要付费层访问

5. **Token 限制错误**
   ```javascript
   // 程序会自动验证和调整 token 限制
   // 检查输入内容长度，使用合适的 max_tokens 设置
   ```

### 调试模式

```bash
# 启用详细日志
DEBUG=github-models:* npm start

# 禁用速率限制进行测试（谨慎使用）
ENABLE_RATE_LIMITING=false npm start
```

## 🔗 相关链接

- [GitHub Models 官方文档](https://docs.github.com/en/github-models)
- [GitHub Models API 参考](https://docs.github.com/en/github-models/reference)
- [GitHub Models 定价](https://docs.github.com/en/billing/managing-billing-for-your-products/about-billing-for-github-models)
- [OpenAI API 兼容性](https://docs.github.com/en/github-models/reference#chat-completions)
- [速率限制详情](https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models#rate-limits)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**💡 重要提示**:
- GitHub Models 的免费层有明确的速率限制，本 Demo 内置了完整的速率限制管理系统
- 建议在生产环境中始终启用速率限制管理 (`enableRateLimiting: true`)
- 考虑升级到 Copilot Pro/Business/Enterprise 以获得更高的限制和更好的性能
- 速率限制可能会调整，程序会自动适应当前的 API 限制,000 | 8,000 | 8,000 |
| 输出 Token | 4,000 | 4,000 | 4,000 | 8,000 |
| 并发请求 | 5 | 5 | 5 | 8 |
| **高级模型** (gpt-4o 等) |
| 每分钟请求 | 10 | 10 | 10 | 15 |
| 每日请求 | 50 | 50 | 100 | 150 |
| 输入 Token | 8,000 | 8# GitHub Models Node.js Demo

这是一个展示如何使用 GitHub Models API 的完整 Node.js 示例项目。GitHub Models 提供了免费的 AI 推理服务，兼容 OpenAI API，让开源项目能够轻松集成 AI 功能。

## 🌟 特性

- ✅ **免费使用**: 所有 GitHub 用户都可以免费访问
- 🔌 **完全兼容**: 兼容 OpenAI SDK 和 API
- 🚀 **零配置**: 在 GitHub Actions 中无需额外设置
- 🎯 **多模型支持**: GPT-4o、Llama 3、DeepSeek 等多种模型
- 💬 **丰富示例**: 包含聊天、代码审查、文档生成等多种用例

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 设置 GitHub Token

#### 方式一：本地开发
创建一个 GitHub Personal Access Token (PAT)：
1. 访问 [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens)
2. 点击 "Generate new token (classic)"
3. 选择 `public_repo` 权限（如果需要访问私有仓库，选择 `repo`）
4. 复制生成的 token

```bash
export GITHUB_TOKEN=your_github_pat_here
```

#### 方式二：GitHub Actions
在 workflow 文件中添加权限：

```yaml
permissions:
  contents: read
  models: read  # 启用 GitHub Models
```

### 3. 运行示例

```bash
npm start
```

## 📁 项目结构

```
github-models-demo/
├── demo.js          # 主要演示代码
├── package.json     # 项目配置
├── README.md        # 使用说明
└── .github/
    └── workflows/
        └── demo.yml # GitHub Actions 示例
```

## 🎯 功能示例

### 基本聊天完成

```javascript
import GitHubModelsDemo from './demo.js';

const demo = new GitHubModelsDemo();
await demo.basicChatCompletion('gpt-4o-mini', '你好，请介绍一下 GitHub Models');
```

### 代码审查助手

```javascript
const code = `
function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}`;

await demo.codeReviewAssistant(code, 'javascript');
```

### 流式响应

```javascript
await demo.streamingResponse('请解释什么是 GitHub Models');
```

### 多轮对话

```javascript
await demo.multiTurnConversation();
```

## 🤖 支持的模型

GitHub Models 目前支持以下模型：

- **OpenAI 模型**
  - `gpt-4o` - GPT-4 Omni
  - `gpt-4o-mini` - GPT-4 Omni Mini
  - `gpt-3.5-turbo` - GPT-3.5 Turbo

- **Meta Llama 模型**
  - `meta-llama/Llama-3.2-3B-Instruct`
  - `meta-llama/Llama-3.2-1B-Instruct`

- **Microsoft 模型**
  - `microsoft/Phi-3.5-mini-instruct`

- **DeepSeek 模型**
  - `deepseek-ai/DeepSeek-R1-Distill-Llama-8B`

## 🔧 GitHub Actions 集成

创建 `.github/workflows/ai-demo.yml`：

```yaml
name: AI Demo with GitHub Models

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read
  models: read  # 🔑 关键：启用 GitHub Models

jobs:
  ai-demo:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'

    - name: Install dependencies
      run: npm install

    - name: Run AI Demo
      run: npm start
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## 💡 实际应用场景

### 1. 代码审查机器人

```javascript
// 在 PR 中自动进行代码审查
const review = await demo.codeReviewAssistant(diffContent, 'javascript');
// 将审查结果作为评论发布到 PR
```

### 2. 智能问题标签

```javascript
// 分析 GitHub Issue 内容并自动添加标签
const analysis = await demo.basicChatCompletion(
  'gpt-4o-mini',
  `分析这个 GitHub Issue 并建议合适的标签: ${issueContent}`
);
```

### 3. 文档自动生成

```javascript
// 为代码库自动生成文档
const docs = await demo.documentationGenerator(functionCode, functionName);
```

### 4. 周报生成器

```javascript
// 基于 Git 提交历史生成项目周报
const weeklyReport = await demo.basicChatCompletion(
  'gpt-4o',
  `基于以下提交记录生成项目周报: ${commitHistory}`
);
```

## 📈 费用和限制

### 免费层
- ✅ 所有个人账户和开源组织免费
- 📊 标准速率限制
- 🔤 标准上下文窗口长度

### 付费层
- 🚀 更高的请求速率 (RPM)
- 📚 更大的上下文窗口 (最高 128k tokens)
- ⚡ 更低的延迟
- 💼 企业级支持

升级到付费层：Settings > Models

## 🛠️ 故障排除

### 常见问题

1. **"GITHUB_TOKEN not found" 错误**
   ```bash
   export GITHUB_TOKEN=your_github_pat_here
   ```

2. **权限错误**
   - 确保 PAT 具有正确的权限
   - 在 GitHub Actions 中添加 `models: read` 权限

3. **速率限制**
   - 免费层有请求限制
   - 考虑升级到付费层或优化请求频率

4. **模型不可用**
   - 检查模型名称是否正确
   - 某些模型可能需要付费层访问

## 🔗 相关链接

- [GitHub Models 官方文档](https://docs.github.com/en/github-models)
- [GitHub Models API 参考](https://docs.github.com/en/github-models/reference)
- [OpenAI API 兼容性](https://docs.github.com/en/github-models/reference#chat-completions)
- [GitHub Models 定价](https://docs.github.com/en/billing/managing-billing-for-your-products/about-billing-for-github-models)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**💡 提示**: GitHub Models 的最大优势是降低了 AI 功能的准入门槛。无论是个人开发者还是开源项目，都可以轻松集成强大的 AI 能力，而无需担心 API 密钥或付费问题。

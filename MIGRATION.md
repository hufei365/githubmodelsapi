# 环境变量配置迁移指南

本指南帮助您从传统的环境变量配置方式迁移到使用 `.env` 文件的新配置方式。

## 🔄 迁移概述

### 之前的配置方式
```bash
# 每次运行时设置环境变量
export GITHUB_TOKEN=your_token_here
export ENABLE_RATE_LIMITING=true
export COPILOT_TIER=free
node main.js
```

### 现在的配置方式
```bash
# 一次性配置 .env 文件
npm run setup
# 编辑 .env 文件
npm start
```

## 🚀 快速迁移步骤

### 1. 安装新依赖
```bash
npm install dotenv
```

### 2. 创建 .env 文件
```bash
npm run setup
# 或手动复制
cp .env.example .env
```

### 3. 迁移现有环境变量

如果您之前使用以下命令：
```bash
export GITHUB_TOKEN=ghp_your_token_here
export ENABLE_RATE_LIMITING=true
export COPILOT_TIER=free
export RESPECT_LIMITS=true
```

请在 `.env` 文件中添加：
```bash
GITHUB_TOKEN=ghp_your_token_here
ENABLE_RATE_LIMITING=true
COPILOT_TIER=free
RESPECT_LIMITS=true
```

### 4. 验证配置
```bash
npm run check-env
```

## 📋 环境变量映射表

| 旧的环境变量 | 新的 .env 配置 | 说明 |
|-------------|---------------|------|
| `export GITHUB_TOKEN=xxx` | `GITHUB_TOKEN=xxx` | GitHub 访问令牌 |
| `export ENABLE_RATE_LIMITING=true` | `ENABLE_RATE_LIMITING=true` | 启用速率限制 |
| `export COPILOT_TIER=free` | `COPILOT_TIER=free` | Copilot 层级 |
| `export RESPECT_LIMITS=true` | `RESPECT_LIMITS=true` | 遵守 API 限制 |
| `export GITHUB_MODELS_CONFIG=free` | `GITHUB_MODELS_CONFIG=free` | 预定义配置 |

## 🔧 脚本命令变更

### 之前的运行方式
```bash
# 各种环境变量组合
GITHUB_MODELS_CONFIG=free node demo.js
COPILOT_TIER=pro ENABLE_RATE_LIMITING=true node demo.js
ENABLE_RATE_LIMITING=false node demo.js
```

### 现在的运行方式
```bash
# 统一使用配置文件
npm start              # 使用 .env 配置
npm run examples       # 运行示例
npm run check-env      # 检查配置
```

## 🏗️ 不同环境的配置

### 开发环境
创建 `.env` 文件：
```bash
GITHUB_TOKEN=ghp_dev_token_here
ENABLE_RATE_LIMITING=true
COPILOT_TIER=free
DEBUG=true
NODE_ENV=development
```

### 生产环境
创建 `.env.production` 文件：
```bash
GITHUB_TOKEN=ghp_prod_token_here
ENABLE_RATE_LIMITING=true
COPILOT_TIER=business
DEBUG=false
NODE_ENV=production
```

### 测试环境
创建 `.env.test` 文件：
```bash
GITHUB_TOKEN=ghp_test_token_here
ENABLE_RATE_LIMITING=false
COPILOT_TIER=free
DEBUG=true
NODE_ENV=test
```

## 🔐 安全改进

### 新的安全特性
- ✅ `.env` 文件自动被 `.gitignore` 忽略
- ✅ 敏感信息不会意外提交到版本控制
- ✅ 支持不同环境的独立配置
- ✅ 内置配置验证和检查

### 安全检查清单
- [ ] 确认 `.env` 在 `.gitignore` 中
- [ ] 删除代码中的硬编码令牌
- [ ] 为每个环境使用不同的令牌
- [ ] 定期更新和轮换令牌

## 🚫 常见迁移问题

### 问题 1: dotenv 未安装
```bash
Error: Cannot find module 'dotenv'
```
**解决方案**：
```bash
npm install dotenv
```

### 问题 2: .env 文件不存在
```bash
⚠️ 警告: 未找到 .env 文件
```
**解决方案**：
```bash
npm run setup
```

### 问题 3: 环境变量未加载
```bash
❌ 错误: 未找到 GITHUB_TOKEN 环境变量
```
**解决方案**：
1. 检查 `.env` 文件是否存在
2. 确认 `GITHUB_TOKEN=your_token` 格式正确
3. 运行 `npm run check-env` 验证

### 问题 4: 权限错误
```bash
Error: Request failed with status code 403
```
**解决方案**：
1. 确认令牌有效且未过期
2. 检查令牌权限（需要 `public_repo` 或更高）
3. 验证令牌格式（应以 `ghp_` 或 `ghs_` 开头）

## 📦 GitHub Actions 迁移

### 旧的 workflow 配置
```yaml
- name: Run Demo
  run: npm start
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    COPILOT_TIER: free
    ENABLE_RATE_LIMITING: true
```

### 新的 workflow 配置
```yaml
- name: Run Demo
  run: npm start
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    # 其他配置现在从 .env 文件读取
```

或者创建专门的环境文件：
```yaml
- name: Create production config
  run: |
    echo "GITHUB_TOKEN=${{ secrets.GITHUB_TOKEN }}" >> .env
    echo "COPILOT_TIER=business" >> .env
    echo "ENABLE_RATE_LIMITING=true" >> .env

- name: Run Demo
  run: npm start
```

## ✅ 迁移完成检查

完成迁移后，请确认以下项目：

1. **文件存在**
   - [ ] `.env.example` 文件存在
   - [ ] `.env` 文件已创建并配置
   - [ ] `.gitignore` 包含 `.env*`

2. **配置正确**
   - [ ] `GITHUB_TOKEN` 已设置
   - [ ] 运行 `npm run check-env` 无错误
   - [ ] 运行 `npm start` 成功

3. **安全保障**
   - [ ] 敏感信息未提交到版本控制
   - [ ] 使用合适的令牌权限
   - [ ] 不同环境使用不同配置

4. **功能验证**
   - [ ] 所有原有功能正常工作
   - [ ] 速率限制管理正常
   - [ ] 日志输出符合预期

## 🆘 获取帮助

如果在迁移过程中遇到问题：

1. **检查配置**：运行 `npm run check-env`
2. **查看日志**：设置 `DEBUG=true` 获取详细日志
3. **验证令牌**：确保令牌有效且权限正确
4. **重置配置**：删除 `.env` 后重新运行 `npm run setup`

## 📚 相关文档

- [README.md](./README.md) - 完整使用指南
- [.env.example](./.env.example) - 配置模板
- [GitHub Personal Access Tokens](https://github.com/settings/personal-access-tokens) - 令牌管理

---

🎉 **迁移完成！** 现在您可以享受更安全、更便捷的环境变量管理方式了。
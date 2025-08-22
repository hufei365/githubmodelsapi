// check-env.js
// 环境变量配置检查脚本

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

// 加载环境变量
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function checkEnvironment() {
  console.log('🔍 GitHub Models API 环境配置检查\n');

  // 检查 .env 文件是否存在
  const envPath = join(__dirname, '.env');
  const envExamplePath = join(__dirname, '.env.example');
  
  console.log('📁 文件检查:');
  console.log(`   .env 文件: ${existsSync(envPath) ? '✅ 存在' : '❌ 缺失'}`);
  console.log(`   .env.example 文件: ${existsSync(envExamplePath) ? '✅ 存在' : '❌ 缺失'}`);

  if (!existsSync(envPath)) {
    console.log('\n⚠️  警告: 未找到 .env 文件');
    console.log('请运行: npm run setup');
    console.log('或手动复制: cp .env.example .env\n');
  }

  // 检查必需的环境变量
  console.log('🔑 必需环境变量检查:');
  
  const requiredVars = [
    { name: 'GITHUB_TOKEN', description: 'GitHub Personal Access Token' }
  ];

  const optionalVars = [
    { name: 'ENABLE_RATE_LIMITING', description: '启用速率限制', defaultValue: 'true' },
    { name: 'COPILOT_TIER', description: 'Copilot 层级', defaultValue: 'free' },
    { name: 'RESPECT_LIMITS', description: '遵守 API 限制', defaultValue: 'true' },
    { name: 'GITHUB_MODELS_CONFIG', description: '模型配置', defaultValue: 'free' },
    { name: 'DEBUG', description: '调试模式', defaultValue: 'false' }
  ];

  let hasErrors = false;

  // 检查必需变量
  for (const variable of requiredVars) {
    const value = process.env[variable.name];
    const status = value ? '✅ 已配置' : '❌ 缺失';
    const displayValue = value ? (variable.name === 'GITHUB_TOKEN' ? '***hidden***' : value) : 'undefined';
    
    console.log(`   ${variable.name}: ${status}`);
    console.log(`      描述: ${variable.description}`);
    console.log(`      当前值: ${displayValue}`);
    
    if (!value) {
      hasErrors = true;
      console.log(`      ❗ 这是必需的环境变量，请在 .env 文件中配置`);
    }
    console.log('');
  }

  // 检查可选变量
  console.log('⚙️  可选环境变量检查:');
  for (const variable of optionalVars) {
    const value = process.env[variable.name];
    const actualValue = value || variable.defaultValue;
    const status = value ? '✅ 已配置' : '📝 使用默认值';
    
    console.log(`   ${variable.name}: ${status}`);
    console.log(`      描述: ${variable.description}`);
    console.log(`      当前值: ${actualValue}`);
    console.log('');
  }

  // 配置验证
  console.log('🔧 配置验证:');
  
  const validTiers = ['free', 'pro', 'business', 'enterprise'];
  const validConfigs = ['free', 'pro', 'business', 'enterprise', 'development', 'batch'];
  
  const copilotTier = process.env.COPILOT_TIER || 'free';
  const modelsConfig = process.env.GITHUB_MODELS_CONFIG || 'free';
  
  console.log(`   Copilot 层级: ${validTiers.includes(copilotTier) ? '✅ 有效' : '❌ 无效'} (${copilotTier})`);
  console.log(`   模型配置: ${validConfigs.includes(modelsConfig) ? '✅ 有效' : '❌ 无效'} (${modelsConfig})`);

  if (!validTiers.includes(copilotTier)) {
    console.log(`   ❗ COPILOT_TIER 必须是以下值之一: ${validTiers.join(', ')}`);
    hasErrors = true;
  }

  if (!validConfigs.includes(modelsConfig)) {
    console.log(`   ❗ GITHUB_MODELS_CONFIG 必须是以下值之一: ${validConfigs.join(', ')}`);
    hasErrors = true;
  }

  // GitHub Token 验证
  if (process.env.GITHUB_TOKEN) {
    console.log('\n🔐 GitHub Token 基本验证:');
    const token = process.env.GITHUB_TOKEN;
    
    if (token.startsWith('ghp_')) {
      console.log('   ✅ Token 格式正确 (Personal Access Token)');
    } else if (token.startsWith('ghs_')) {
      console.log('   ✅ Token 格式正确 (GitHub Actions Token)');
    } else {
      console.log('   ⚠️  Token 格式可能不正确，请确认');
      console.log('      Personal Access Token 应以 "ghp_" 开头');
      console.log('      GitHub Actions Token 应以 "ghs_" 开头');
    }
    
    if (token.length < 40) {
      console.log('   ⚠️  Token 长度似乎过短，请确认完整性');
    }
  }

  // 显示配置建议
  console.log('\n💡 配置建议:');
  
  if (process.env.ENABLE_RATE_LIMITING !== 'true') {
    console.log('   ⚠️  建议启用速率限制以避免触及 API 限制');
  }
  
  if (process.env.COPILOT_TIER === 'free' && process.env.RESPECT_LIMITS !== 'true') {
    console.log('   ⚠️  免费层建议启用 RESPECT_LIMITS 以避免快速耗尽配额');
  }

  // 显示使用示例
  console.log('\n📖 使用示例:');
  console.log('   npm start                    # 使用 .env 配置运行');
  console.log('   npm run examples             # 运行使用示例');
  console.log('   npm run check-env            # 检查环境配置');
  console.log('   npm run setup                # 初始化 .env 文件');

  // 总结
  console.log('\n📊 检查总结:');
  if (hasErrors) {
    console.log('   ❌ 发现配置错误，请修复后再运行程序');
    console.log('   🔧 请编辑 .env 文件或设置相应的环境变量');
    process.exit(1);
  } else if (!process.env.GITHUB_TOKEN) {
    console.log('   ⚠️  缺少必需的 GITHUB_TOKEN，程序无法运行');
    console.log('   🔗 获取 Token: https://github.com/settings/personal-access-tokens');
    process.exit(1);
  } else {
    console.log('   ✅ 环境配置正常，可以运行程序');
    console.log('   🚀 准备就绪！运行 npm start 开始使用');
  }
}

// 如果直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  checkEnvironment();
}

export default checkEnvironment;
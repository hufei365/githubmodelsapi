// config.example.js
// GitHub Models Demo 配置示例

// 加载环境变量配置
import dotenv from 'dotenv';
dotenv.config();

export const demoConfigs = {
  // 🆓 免费层配置 - 严格遵守速率限制
  free: {
    enableRateLimiting: true,
    copilotTier: 'free',
    respectLimits: true,
    recommendedModels: ['gpt-4o-mini', 'meta-llama/Llama-3.2-3B-Instruct'],
    maxConcurrentRequests: 2, // 保守设置，避免触及限制
    description: '免费层 - 15 RPM (低级模型), 10 RPM (高级模型)'
  },

  // 💼 Copilot Pro 配置
  pro: {
    enableRateLimiting: true,
    copilotTier: 'pro',
    respectLimits: true,
    recommendedModels: ['gpt-4o', 'gpt-4o-mini'],
    maxConcurrentRequests: 3,
    description: 'Copilot Pro - 与免费层限制相同，但优先级更高'
  },

  // 🏢 Copilot Business 配置
  business: {
    enableRateLimiting: true,
    copilotTier: 'business',
    respectLimits: true,
    recommendedModels: ['gpt-4o', 'gpt-4o-mini'],
    maxConcurrentRequests: 4,
    description: 'Copilot Business - 更高的每日限制 (300 RPD 低级模型)'
  },

  // 🏬 Copilot Enterprise 配置
  enterprise: {
    enableRateLimiting: true,
    copilotTier: 'enterprise',
    respectLimits: true,
    recommendedModels: ['gpt-4o', 'gpt-4o-mini'],
    maxConcurrentRequests: 6,
    description: 'Copilot Enterprise - 最高的速率限制和更大的上下文窗口'
  },

  // 🚀 开发测试配置 - 禁用速率限制（谨慎使用）
  development: {
    enableRateLimiting: false,
    copilotTier: 'free',
    respectLimits: false,
    recommendedModels: ['gpt-4o-mini'],
    maxConcurrentRequests: 10,
    description: '开发模式 - 禁用速率限制，可能会快速触及 API 限制'
  },

  // 📊 批量处理配置 - 优化的批量处理设置
  batch: {
    enableRateLimiting: true,
    copilotTier: 'free',
    respectLimits: true,
    recommendedModels: ['gpt-4o-mini'], // 使用低级模型获得更高 RPM
    maxConcurrentRequests: 1, // 避免并发，确保顺序处理
    batchSize: 10, // 每批处理的项目数
    delayBetweenRequests: 4000, // 请求间延迟 (ms) - 15 RPM = 4秒间隔
    description: '批量处理优化 - 适合处理大量请求的场景'
  }
};

// 根据环境变量获取配置
export function getConfig() {
  const configName = process.env.GITHUB_MODELS_CONFIG || 'free';
  const config = demoConfigs[configName];

  if (!config) {
    console.warn(`⚠️  未知配置: ${configName}，使用默认 'free' 配置`);
    return demoConfigs.free;
  }

  // 允许环境变量覆盖配置
  return {
    ...config,
    enableRateLimiting: process.env.ENABLE_RATE_LIMITING === 'false' ? false : config.enableRateLimiting,
    copilotTier: process.env.COPILOT_TIER || config.copilotTier,
    respectLimits: process.env.RESPECT_LIMITS === 'false' ? false : config.respectLimits
  };
}

// 配置验证函数
export function validateConfig(config) {
  const errors = [];

  if (!['free', 'pro', 'business', 'enterprise'].includes(config.copilotTier)) {
    errors.push(`无效的 copilotTier: ${config.copilotTier}`);
  }

  if (typeof config.enableRateLimiting !== 'boolean') {
    errors.push(`enableRateLimiting 必须是布尔值`);
  }

  if (typeof config.respectLimits !== 'boolean') {
    errors.push(`respectLimits 必须是布尔值`);
  }

  if (errors.length > 0) {
    throw new Error(`配置验证失败:\n${errors.join('\n')}`);
  }

  return true;
}

// 显示配置信息
export function displayConfigInfo(config) {
  console.log('\n🔧 当前配置信息:');
  console.log(`📋 描述: ${config.description}`);
  console.log(`🎚️  层级: ${config.copilotTier}`);
  console.log(`⚡ 速率限制: ${config.enableRateLimiting ? '启用' : '禁用'}`);
  console.log(`🛡️  遵守限制: ${config.respectLimits ? '是' : '否'}`);
  console.log(`🔄 推荐并发: ${config.maxConcurrentRequests}`);
  console.log(`🎯 推荐模型: ${config.recommendedModels.join(', ')}`);

  if (config.batchSize) {
    console.log(`📦 批量大小: ${config.batchSize}`);
  }

  if (config.delayBetweenRequests) {
    console.log(`⏱️  请求延迟: ${config.delayBetweenRequests}ms`);
  }
}

// 使用示例
export function configExamples() {
  console.log('\n📖 配置使用示例:');
  console.log('');
  console.log('1. 使用预定义配置:');
  console.log('   export GITHUB_MODELS_CONFIG=pro');
  console.log('   npm start');
  console.log('');
  console.log('2. 环境变量覆盖:');
  console.log('   export COPILOT_TIER=business');
  console.log('   export ENABLE_RATE_LIMITING=false');
  console.log('   npm start');
  console.log('');
  console.log('3. 程序中使用:');
  console.log('   import { getConfig } from "./config.example.js";');
  console.log('   const demo = new GitHubModelsDemo(getConfig());');
}

export default demoConfigs;

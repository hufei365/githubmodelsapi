// GitHub Models Node.js Demo
// 基于 GitHub Blog: https://github.blog/ai-and-ml/llms/solving-the-inference-problem-for-open-source-ai-projects-with-github-models/

// 加载环境变量配置
import dotenv from 'dotenv';
dotenv.config();

import OpenAI from 'openai';
import fs from 'fs/promises';
import path from 'path';

class GitHubModelsDemo {
  constructor(options = {}) {
    // 初始化 OpenAI 客户端，使用 GitHub Models 作为基础 URL
    this.client = new OpenAI({
      baseURL: process.env.GITHUB_MODELS_BASE_URL || "https://models.github.ai/inference",
      apiKey: process.env.GITHUB_TOKEN // 使用 GitHub Personal Access Token 或 GitHub Actions 中的 GITHUB_TOKEN
    });

    // 配置选项
    this.options = {
      enableRateLimiting: options.enableRateLimiting !== false, // 默认启用速率限制
      copilotTier: options.copilotTier || 'free', // 'free', 'pro', 'business', 'enterprise'
      respectLimits: options.respectLimits !== false, // 默认遵守限制
      ...options
    };

    // GitHub Models 支持的模型列表和分类
    this.modelCategories = {
      // 低级别模型 - 更高的速率限制
      low: [
        'gpt-4o-mini',
        'gpt-3.5-turbo',
        'meta-llama/Llama-3.2-3B-Instruct',
        'meta-llama/Llama-3.2-1B-Instruct',
        'microsoft/Phi-3.5-mini-instruct'
      ],
      // 高级别模型 - 更低的速率限制
      high: [
        'gpt-4o',
        'gpt-4'
      ],
      // 嵌入模型
      embedding: [
        'text-embedding-3-small',
        'text-embedding-3-large'
      ],
      // 特殊模型
      special: [
        'deepseek-ai/DeepSeek-R1', // DeepSeek-R1 类别
        'xAI/Grok-3',              // xAI Grok-3 类别
        'xAI/Grok-3-Mini'          // xAI Grok-3-Mini 类别
      ]
    };

    // 所有可用模型
    this.availableModels = [
      ...this.modelCategories.low,
      ...this.modelCategories.high,
      ...this.modelCategories.embedding,
      ...this.modelCategories.special
    ];

    // 根据 GitHub Models 官方文档的速率限制表
    this.rateLimits = {
      free: {
        low: {
          rpm: 15,        // 每分钟请求数
          rpd: 150,       // 每天请求数
          tokensIn: 8000, // 输入token限制
          tokensOut: 4000,// 输出token限制
          concurrent: 5   // 并发请求数
        },
        high: {
          rpm: 10,
          rpd: 50,
          tokensIn: 8000,
          tokensOut: 4000,
          concurrent: 2
        },
        embedding: {
          rpm: 15,
          rpd: 150,
          tokensIn: 64000,
          tokensOut: 64000,
          concurrent: 5
        },
        'deepseek-r1': {
          rpm: 1,
          rpd: 8,
          tokensIn: 4000,
          tokensOut: 4000,
          concurrent: 1
        },
        'grok-3': {
          rpm: 1,
          // rpd: 15,
          // tokensIn: 4000,
          tokensOut: 4000,
          // concurrent: 1
        },
        'grok-3-mini': {
          rpm: 2,
          rpd: 30,
          tokensIn: 4000,
          tokensOut: 8000,
          concurrent: 1
        }
      },
      pro: {
        // Copilot Pro 层级限制（与 free 基本相同）
        low: { rpm: 15, rpd: 150, tokensIn: 8000, tokensOut: 4000, concurrent: 5 },
        high: { rpm: 10, rpd: 50, tokensIn: 8000, tokensOut: 4000, concurrent: 2 },
        embedding: { rpm: 15, rpd: 150, tokensIn: 64000, tokensOut: 64000, concurrent: 5 },
        'deepseek-r1': { rpm: 1, rpd: 8, tokensIn: 4000, tokensOut: 4000, concurrent: 1 },
        'grok-3': { rpm: 1, rpd: 15, tokensIn: 4000, tokensOut: 4000, concurrent: 1 },
        'grok-3-mini': { rpm: 2, rpd: 30, tokensIn: 4000, tokensOut: 8000, concurrent: 1 }
      },
      business: {
        // Copilot Business 层级限制
        low: { rpm: 15, rpd: 300, tokensIn: 8000, tokensOut: 4000, concurrent: 5 },
        high: { rpm: 10, rpd: 100, tokensIn: 8000, tokensOut: 4000, concurrent: 2 },
        embedding: { rpm: 15, rpd: 300, tokensIn: 64000, tokensOut: 64000, concurrent: 5 },
        'deepseek-r1': { rpm: 2, rpd: 10, tokensIn: 4000, tokensOut: 4000, concurrent: 1 },
        'grok-3': { rpm: 2, rpd: 20, tokensIn: 4000, tokensOut: 8000, concurrent: 1 },
        'grok-3-mini': { rpm: 3, rpd: 40, tokensIn: 4000, tokensOut: 12000, concurrent: 1 }
      },
      enterprise: {
        // Copilot Enterprise 层级限制
        low: { rpm: 20, rpd: 450, tokensIn: 8000, tokensOut: 8000, concurrent: 8 },
        high: { rpm: 15, rpd: 150, tokensIn: 16000, tokensOut: 8000, concurrent: 4 },
        embedding: { rpm: 20, rpd: 450, tokensIn: 64000, tokensOut: 64000, concurrent: 8 },
        'deepseek-r1': { rpm: 2, rpd: 12, tokensIn: 4000, tokensOut: 4000, concurrent: 1 },
        'grok-3': { rpm: 2, rpd: 30, tokensIn: 4000, tokensOut: 16000, concurrent: 1 },
        'grok-3-mini': { rpm: 3, rpd: 50, tokensIn: 4000, tokensOut: 12000, concurrent: 1 }
      }
    };

    // 请求追踪
    this.requestTracker = {
      requests: [], // 存储请求时间戳
      dailyRequests: new Map(), // 按天追踪请求数
      concurrentRequests: 0 // 当前并发请求数
    };
  }

  // 获取模型类别
  getModelCategory(model) {
    if (this.modelCategories.low.includes(model)) return 'low';
    if (this.modelCategories.high.includes(model)) return 'high';
    if (this.modelCategories.embedding.includes(model)) return 'embedding';

    // 特殊模型分类
    if (model.includes('deepseek') || model.includes('DeepSeek')) return 'deepseek-r1';
    if (model.includes('Grok-3-Mini') || model.includes('grok-3-mini')) return 'grok-3-mini';
    if (model.includes('Grok-3') || model.includes('grok-3')) return 'grok-3';

    return 'low'; // 默认为低级别
  }

  // 获取当前模型的速率限制
  getModelLimits(model) {
    const category = this.getModelCategory(model);
    const limits = this.rateLimits[this.options.copilotTier]?.[category];

    if (!limits) {
      console.warn(`⚠️  未找到模型 ${model} (类别: ${category}) 在 ${this.options.copilotTier} 层级的限制，使用默认低级别限制`);
      return this.rateLimits[this.options.copilotTier]?.low || this.rateLimits.free.low;
    }

    return limits;
  }

  // 检查是否可以发送请求
  canMakeRequest(model) {
    if (!this.options.enableRateLimiting) return { canRequest: true };

    const limits = this.getModelLimits(model);
    const now = Date.now();
    const oneMinute = 60 * 1000;
    const oneDay = 24 * 60 * 60 * 1000;
    const today = new Date().toDateString();

    // 清理过期的请求记录（超过1分钟）
    this.requestTracker.requests = this.requestTracker.requests.filter(
      timestamp => now - timestamp < oneMinute
    );

    // 检查每分钟限制
    if (this.requestTracker.requests.length >= limits.rpm) {
      const oldestRequest = Math.min(...this.requestTracker.requests);
      const waitTime = Math.ceil((oneMinute - (now - oldestRequest)) / 1000);
      return {
        canRequest: false,
        reason: 'rpm_exceeded',
        waitTime,
        message: `每分钟请求限制已达上限 (${limits.rpm}/分钟)，请等待 ${waitTime} 秒`
      };
    }

    // 检查每日限制
    const todayRequests = this.requestTracker.dailyRequests.get(today) || 0;
    if (todayRequests >= limits.rpd) {
      return {
        canRequest: false,
        reason: 'rpd_exceeded',
        message: `每日请求限制已达上限 (${limits.rpd}/天)，请明天再试`
      };
    }

    // 检查并发限制
    if (this.requestTracker.concurrentRequests >= limits.concurrent) {
      return {
        canRequest: false,
        reason: 'concurrent_exceeded',
        message: `并发请求限制已达上限 (${limits.concurrent})，请等待其他请求完成`
      };
    }

    return { canRequest: true };
  }

  // 记录请求
  recordRequest() {
    const now = Date.now();
    const today = new Date().toDateString();

    this.requestTracker.requests.push(now);
    this.requestTracker.dailyRequests.set(today,
      (this.requestTracker.dailyRequests.get(today) || 0) + 1
    );
    this.requestTracker.concurrentRequests++;
  }

  // 记录请求完成
  recordRequestComplete() {
    this.requestTracker.concurrentRequests = Math.max(0, this.requestTracker.concurrentRequests - 1);
  }

  // 显示当前使用情况
  showUsageStatus(model) {
    const limits = this.getModelLimits(model);
    const category = this.getModelCategory(model);
    const today = new Date().toDateString();
    const todayRequests = this.requestTracker.dailyRequests.get(today) || 0;
    const recentRequests = this.requestTracker.requests.length;

    console.log(`\n📊 ${model} (${category}) 使用情况 [${this.options.copilotTier} 层级]:`);
    console.log(`   ⏱️  每分钟: ${recentRequests}/${limits.rpm} (剩余: ${limits.rpm - recentRequests})`);
    console.log(`   📅 今日: ${todayRequests}/${limits.rpd} (剩余: ${limits.rpd - todayRequests})`);
    console.log(`   🔄 并发: ${this.requestTracker.concurrentRequests}/${limits.concurrent}`);
    console.log(`   📝 Token限制: ${limits.tokensIn} 输入, ${limits.tokensOut} 输出`);
  }

  // 等待直到可以发送请求
  async waitForRateLimit(model) {
    if (!this.options.respectLimits) return;

    while (true) {
      const check = this.canMakeRequest(model);
      if (check.canRequest) break;

      console.log(`⏳ ${check.message}`);

      if (check.waitTime) {
        // 等待指定的时间
        await new Promise(resolve => setTimeout(resolve, check.waitTime * 1000));
      } else {
        // 对于每日限制或并发限制，等待更长时间或退出
        if (check.reason === 'rpd_exceeded') {
          throw new Error('每日请求限制已达上限，请明天再试');
        } else if (check.reason === 'concurrent_exceeded') {
          await new Promise(resolve => setTimeout(resolve, 5000)); // 等待5秒
        }
      }
    }
  }

  // 验证 token 长度
  validateTokens(messages, maxTokensIn, maxTokensOut, requestedMaxTokens) {
    // 简单的 token 估算（实际计算会更复杂）
    const estimateTokens = (text) => Math.ceil(text.length / 4);

    const inputText = messages.map(m => m.content).join(' ');
    const estimatedInputTokens = estimateTokens(inputText);

    if (estimatedInputTokens > maxTokensIn) {
      throw new Error(`输入 token 估计值 (${estimatedInputTokens}) 超过限制 (${maxTokensIn})`);
    }

    if (requestedMaxTokens && requestedMaxTokens > maxTokensOut) {
      console.warn(`⚠️  请求的 max_tokens (${requestedMaxTokens}) 超过模型限制 (${maxTokensOut})，将调整为 ${maxTokensOut}`);
      return maxTokensOut;
    }

    return requestedMaxTokens;
  }
  checkEnvironment() {
    if (!process.env.GITHUB_TOKEN) {
      console.error('❌ 错误: 未找到 GITHUB_TOKEN 环境变量');
      console.log('请设置您的 GitHub Personal Access Token:');
      console.log('export GITHUB_TOKEN=your_github_pat_here');
      console.log('或在 GitHub Actions 中添加 models: read 权限');
      process.exit(1);
    }
    console.log('✅ GitHub Token 已配置');
  }

  // 检查环境配置
  checkEnvironment() {
    if (!process.env.GITHUB_TOKEN) {
      console.error('❌ 错误: 未找到 GITHUB_TOKEN 环境变量');
      console.log('请设置您的 GitHub Personal Access Token:');
      console.log('export GITHUB_TOKEN=your_github_pat_here');
      console.log('或在 GitHub Actions 中添加 models: read 权限');
      process.exit(1);
    }
    console.log('✅ GitHub Token 已配置');

    // 显示当前配置
    console.log(`🔧 配置: ${this.options.copilotTier} 层级`);
    console.log(`⚙️  速率限制: ${this.options.enableRateLimiting ? '启用' : '禁用'}`);
    console.log(`🛡️  遵守限制: ${this.options.respectLimits ? '是' : '否'}`);
  }

  // 基本聊天完成示例（带速率限制）
  async basicChatCompletion(model = 'gpt-4o-mini', message = 'Hello! 请用中文回复我。') {
    try {
      console.log(`\n🤖 使用模型: ${model}`);
      console.log(`📝 用户消息: ${message}`);

      // 显示使用情况
      if (this.options.enableRateLimiting) {
        this.showUsageStatus(model);
      }

      // 等待速率限制
      await this.waitForRateLimit(model);

      // 获取模型限制
      const limits = this.getModelLimits(model);

      // 验证和调整 token 限制
      const messages = [{ role: 'user', content: message }];
      const adjustedMaxTokens = this.validateTokens(messages, limits.tokensIn, limits.tokensOut, 150);

      // 记录请求开始
      this.recordRequest();

      const response = await this.client.chat.completions.create({
        model: model,
        messages: messages,
        max_tokens: adjustedMaxTokens,
        temperature: 0.7
      });

      // 记录请求完成
      this.recordRequestComplete();

      const reply = response.choices[0].message.content;
      console.log(`🎯 AI 回复: ${reply}`);

      // 显示 token 使用情况
      if (response.usage) {
        console.log(`📊 Token 使用: 输入 ${response.usage.prompt_tokens}, 输出 ${response.usage.completion_tokens}, 总计 ${response.usage.total_tokens}`);
      }

      return reply;
    } catch (error) {
      this.recordRequestComplete(); // 确保清理并发计数

      // 处理速率限制错误
      if (error.status === 429) {
        console.error('❌ 速率限制错误: 请求过于频繁，请稍后重试');
        console.log('💡 提示: 启用内置速率限制管理或升级到付费层级');
      } else {
        console.error('❌ 聊天完成请求失败:', error.message);
      }
      throw error;
    }
  }

  // 代码审查助手示例（带速率限制）
  async codeReviewAssistant(code, language = 'javascript') {
    const prompt = `请审查以下 ${language} 代码，提供建议和改进意见：

\`\`\`${language}
${code}
\`\`\`

请用中文回复，包括：
1. 代码质量评估
2. 潜在问题
3. 改进建议`;

    try {
      console.log('\n🔍 代码审查助手');

      // 使用高级模型进行代码审查
      const model = 'gpt-4o';

      // 等待速率限制
      await this.waitForRateLimit(model);

      // 显示使用情况
      if (this.options.enableRateLimiting) {
        this.showUsageStatus(model);
      }

      const limits = this.getModelLimits(model);
      const messages = [
        { role: 'system', content: '你是一个专业的代码审查助手，专注于代码质量、安全性和最佳实践。' },
        { role: 'user', content: prompt }
      ];

      const adjustedMaxTokens = this.validateTokens(messages, limits.tokensIn, limits.tokensOut, 500);

      this.recordRequest();

      const response = await this.client.chat.completions.create({
        model: model,
        messages: messages,
        max_tokens: adjustedMaxTokens,
        temperature: 0.3
      });

      this.recordRequestComplete();

      const review = response.choices[0].message.content;
      console.log(`📋 代码审查结果:\n${review}`);

      if (response.usage) {
        console.log(`📊 Token 使用: ${response.usage.total_tokens} 总计`);
      }

      return review;
    } catch (error) {
      this.recordRequestComplete();
      console.error('❌ 代码审查失败:', error.message);
      throw error;
    }
  }

  // 文档生成助手（带速率限制）
  async documentationGenerator(functionCode, functionName) {
    const prompt = `为以下函数生成完整的 JSDoc 文档：

函数名: ${functionName}
代码:
\`\`\`javascript
${functionCode}
\`\`\`

请生成包含参数说明、返回值、使用示例的完整文档。`;

    try {
      console.log('\n📚 文档生成助手');

      const model = 'gpt-4o-mini';

      await this.waitForRateLimit(model);

      if (this.options.enableRateLimiting) {
        this.showUsageStatus(model);
      }

      const limits = this.getModelLimits(model);
      const messages = [
        { role: 'system', content: '你是一个专业的技术文档编写助手，擅长生成清晰、准确的 API 文档。' },
        { role: 'user', content: prompt }
      ];

      const adjustedMaxTokens = this.validateTokens(messages, limits.tokensIn, limits.tokensOut, 400);

      this.recordRequest();

      const response = await this.client.chat.completions.create({
        model: model,
        messages: messages,
        max_tokens: adjustedMaxTokens,
        temperature: 0.2
      });

      this.recordRequestComplete();

      const documentation = response.choices[0].message.content;
      console.log(`📖 生成的文档:\n${documentation}`);
      return documentation;
    } catch (error) {
      this.recordRequestComplete();
      console.error('❌ 文档生成失败:', error.message);
      throw error;
    }
  }

  // 流式响应示例（带速率限制）
  async streamingResponse(message = '请告诉我关于 Node.js 的一些有趣事实') {
    try {
      console.log('\n🌊 流式响应示例');
      console.log(`📝 用户消息: ${message}`);

      const model = 'gpt-4o-mini';

      await this.waitForRateLimit(model);

      if (this.options.enableRateLimiting) {
        this.showUsageStatus(model);
      }

      console.log('🎯 AI 流式回复: ');

      this.recordRequest();

      const stream = await this.client.chat.completions.create({
        model: model,
        messages: [{ role: 'user', content: message }],
        stream: true,
        max_tokens: 200
      });

      let fullResponse = '';
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          process.stdout.write(content);
          fullResponse += content;
        }
      }

      this.recordRequestComplete();
      console.log('\n'); // 换行
      return fullResponse;
    } catch (error) {
      this.recordRequestComplete();
      console.error('❌ 流式响应失败:', error.message);
      throw error;
    }
  }



  // 多轮对话示例（带速率限制）
  async multiTurnConversation() {
    console.log('\n💬 多轮对话示例');

    const model = 'gpt-4o-mini';
    const conversation = [
      { role: 'system', content: '你是一个友好的 AI 助手，喜欢用中文与用户交流。' },
      { role: 'user', content: '你好，我是一名开发者' },
    ];

    try {
      const limits = this.getModelLimits(model);

      // 第一轮
      await this.waitForRateLimit(model);
      if (this.options.enableRateLimiting) {
        this.showUsageStatus(model);
      }

      const adjustedMaxTokens1 = this.validateTokens(conversation, limits.tokensIn, limits.tokensOut, 100);

      this.recordRequest();
      let response = await this.client.chat.completions.create({
        model: model,
        messages: conversation,
        max_tokens: adjustedMaxTokens1
      });
      this.recordRequestComplete();

      const firstReply = response.choices[0].message.content;
      console.log(`🤖 AI: ${firstReply}`);
      conversation.push({ role: 'assistant', content: firstReply });

      // 第二轮 - 需要再次等待速率限制
      conversation.push({ role: 'user', content: '我想学习如何更好地使用 AI 来提高开发效率' });

      await this.waitForRateLimit(model);
      const adjustedMaxTokens2 = this.validateTokens(conversation, limits.tokensIn, limits.tokensOut, 200);

      this.recordRequest();
      response = await this.client.chat.completions.create({
        model: model,
        messages: conversation,
        max_tokens: adjustedMaxTokens2
      });
      this.recordRequestComplete();

      const secondReply = response.choices[0].message.content;
      console.log(`👤 用户: 我想学习如何更好地使用 AI 来提高开发效率`);
      console.log(`🤖 AI: ${secondReply}`);

      return conversation;
    } catch (error) {
      this.recordRequestComplete();
      console.error('❌ 多轮对话失败:', error.message);
      throw error;
    }
  }

  // 显示可用模型和速率限制
  listAvailableModels() {
    console.log('\n📋 GitHub Models 支持的模型:');

    const tierLimits = this.rateLimits[this.options.copilotTier];

    console.log(`\n🔹 低级别模型 (${tierLimits.low.rpm}/分钟, ${tierLimits.low.rpd}/天):`);
    this.modelCategories.low.forEach((model, index) => {
      console.log(`   ${index + 1}. ${model}`);
    });

    console.log(`\n🔸 高级别模型 (${tierLimits.high.rpm}/分钟, ${tierLimits.high.rpd}/天):`);
    this.modelCategories.high.forEach((model, index) => {
      console.log(`   ${index + 1}. ${model}`);
    });

    console.log(`\n🔹 嵌入模型 (${tierLimits.embedding.rpm}/分钟, ${tierLimits.embedding.rpd}/天):`);
    this.modelCategories.embedding.forEach((model, index) => {
      console.log(`   ${index + 1}. ${model}`);
    });

    console.log(`\n🔴 特殊限制模型:`);
    console.log(`   • DeepSeek-R1: ${tierLimits['deepseek-r1'].rpm}/分钟, ${tierLimits['deepseek-r1'].rpd}/天`);
    console.log(`   • xAI Grok-3: ${tierLimits['grok-3'].rpm}/分钟, ${tierLimits['grok-3'].rpd}/天`);
    console.log(`   • xAI Grok-3-Mini: ${tierLimits['grok-3-mini'].rpm}/分钟, ${tierLimits['grok-3-mini'].rpd}/天`);

    console.log(`\n💡 当前使用 ${this.options.copilotTier} 层级限制`);
  }

  // 批量请求示例（考虑速率限制）
  async batchRequests(prompts, model = 'gpt-4o-mini') {
    console.log(`\n🔄 批量请求示例 (${prompts.length} 个请求)`);
    console.log(`📊 模型: ${model}`);

    if (this.options.enableRateLimiting) {
      this.showUsageStatus(model);
    }

    const results = [];
    const limits = this.getModelLimits(model);

    console.log(`⚡ 开始批量处理，考虑速率限制...`);

    for (let i = 0; i < prompts.length; i++) {
      try {
        console.log(`\n🔄 处理请求 ${i + 1}/${prompts.length}: ${prompts[i].substring(0, 50)}...`);

        await this.waitForRateLimit(model);

        const messages = [{ role: 'user', content: prompts[i] }];
        const adjustedMaxTokens = this.validateTokens(messages, limits.tokensIn, limits.tokensOut, 100);

        this.recordRequest();

        const response = await this.client.chat.completions.create({
          model: model,
          messages: messages,
          max_tokens: adjustedMaxTokens,
          temperature: 0.7
        });

        this.recordRequestComplete();

        const result = response.choices[0].message.content;
        results.push({ prompt: prompts[i], response: result });

        console.log(`✅ 完成: ${result.substring(0, 100)}...`);

      } catch (error) {
        this.recordRequestComplete();
        console.error(`❌ 请求 ${i + 1} 失败:`, error.message);
        results.push({ prompt: prompts[i], error: error.message });
      }
    }

    console.log(`\n📊 批量处理完成! 成功: ${results.filter(r => !r.error).length}/${results.length}`);
    return results;
  }

  // 智能重试机制
  async requestWithRetry(model, messages, options = {}, maxRetries = 3) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔄 尝试 ${attempt}/${maxRetries}`);

        await this.waitForRateLimit(model);

        this.recordRequest();

        const response = await this.client.chat.completions.create({
          model,
          messages,
          ...options
        });

        this.recordRequestComplete();

        console.log(`✅ 请求成功 (第 ${attempt} 次尝试)`);
        return response;

      } catch (error) {
        this.recordRequestComplete();
        lastError = error;

        if (error.status === 429) {
          console.log(`⏳ 第 ${attempt} 次尝试遇到速率限制，等待后重试...`);

          // 从错误响应中解析重试时间
          const retryAfter = error.headers?.['retry-after'] || Math.pow(2, attempt);
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
        } else {
          console.error(`❌ 第 ${attempt} 次尝试失败:`, error.message);
          if (attempt === maxRetries) break;

          // 指数退避
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    throw lastError;
  }

  // 运行所有示例
  async runAllExamples() {
    console.log('🚀 GitHub Models Node.js Demo 开始运行...\n');

    try {
      // 检查环境
      this.checkEnvironment();

      // 显示可用模型
      this.listAvailableModels();

      if (this.options.enableRateLimiting) {
        console.log('\n⚙️  速率限制管理已启用，将自动控制请求频率');
        console.log('💡 提示：如果遇到速率限制，程序会自动等待并重试');
      }

      // 基本聊天 - 使用低级别模型
      console.log('\n🎯 示例 1: 基本聊天完成');
      await this.basicChatCompletion('gpt-4o-mini', '你好！请简单介绍一下 GitHub Models');

      // 代码审查示例 - 使用高级模型
      console.log('\n🎯 示例 2: 代码审查助手');
      const sampleCode = `
function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}`;
      await this.codeReviewAssistant(sampleCode, 'javascript');

      // 文档生成示例
      console.log('\n🎯 示例 3: 文档生成助手');
      const functionCode = `
function validateEmail(email) {
  const regex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  return regex.test(email);
}`;
      await this.documentationGenerator(functionCode, 'validateEmail');

      // 流式响应
      console.log('\n🎯 示例 4: 流式响应');
      await this.streamingResponse('请简单介绍 Node.js 的特点');

      // 多轮对话
      console.log('\n🎯 示例 5: 多轮对话');
      await this.multiTurnConversation();

      // 批量请求示例
      console.log('\n🎯 示例 6: 批量请求（展示速率限制管理）');
      const batchPrompts = [
        '什么是 JavaScript?',
        '什么是 Python?',
        '什么是 React?'
      ];
      await this.batchRequests(batchPrompts, 'gpt-4o-mini');

      console.log('\n✅ 所有示例运行完成!');

      // 显示最终使用统计
      if (this.options.enableRateLimiting) {
        console.log('\n📊 最终使用统计:');
        const today = new Date().toDateString();
        const todayTotal = this.requestTracker.dailyRequests.get(today) || 0;
        console.log(`📅 今日总请求数: ${todayTotal}`);
        console.log(`🔄 当前并发请求: ${this.requestTracker.concurrentRequests}`);
      }

      console.log('\n💡 使用提示:');
      console.log('- 确保设置了正确的 GITHUB_TOKEN 环境变量');
      console.log('- 在 GitHub Actions 中使用时，添加 models: read 权限');
      console.log('- 免费层有速率限制，付费层可获得更高吞吐量');
      console.log('- 支持所有兼容 OpenAI API 的客户端和工具');
      console.log('- 使用 enableRateLimiting: false 可禁用速率限制管理');
      console.log('- 升级 copilotTier 可获得更高的速率限制');

    } catch (error) {
      console.error('❌ 示例运行失败:', error.message);

      // 提供具体的错误处理建议
      if (error.status === 401) {
        console.log('💡 解决方案: 检查 GITHUB_TOKEN 是否正确设置，确保有 models:read 权限');
      } else if (error.status === 429) {
        console.log('💡 解决方案: 遇到速率限制，请稍后重试或启用速率限制管理');
        console.log('   或考虑升级到 Copilot Pro/Business/Enterprise 获得更高限制');
      } else if (error.status === 403) {
        console.log('💡 解决方案: 权限不足，确保 GitHub Token 有足够权限');
      }
    }
  }
}

// 主程序
async function main() {
  // 可以通过环境变量配置
  const options = {
    enableRateLimiting: process.env.ENABLE_RATE_LIMITING !== 'false', // 默认启用
    copilotTier: process.env.COPILOT_TIER || 'free', // 'free', 'pro', 'business', 'enterprise'
    respectLimits: process.env.RESPECT_LIMITS !== 'false', // 默认遵守限制
    debug: process.env.DEBUG === 'true' // 调试模式
  };

  console.log('🔧 启动配置:');
  console.log(`   速率限制: ${options.enableRateLimiting ? '启用' : '禁用'}`);
  console.log(`   Copilot 层级: ${options.copilotTier}`);
  console.log(`   遵守限制: ${options.respectLimits ? '是' : '否'}`);

  const demo = new GitHubModelsDemo(options);
  await demo.runAllExamples();
}

// 如果直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export default GitHubModelsDemo;

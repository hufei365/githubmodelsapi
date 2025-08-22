// usage-examples.js
// GitHub Models 实际使用场景示例

// 加载环境变量配置
import dotenv from 'dotenv';
dotenv.config();

import GitHubModelsDemo from './main.js';
import { getConfig, displayConfigInfo } from './config.example.js';

/**
 * 示例 1: 代码审查机器人
 * 适合在 GitHub Actions 中运行，自动审查 PR 中的代码变更
 */
export async function codeReviewBot(changedFiles) {
  console.log('🔍 启动代码审查机器人...');

  // 使用保守配置，适合免费层
  const demo = new GitHubModelsDemo({
    enableRateLimiting: true,
    copilotTier: 'free',
    respectLimits: true
  });

  const reviews = [];

  for (const file of changedFiles) {
    try {
      console.log(`\n📁 审查文件: ${file.filename}`);

      // 只审查代码文件，跳过文档等
      if (!isCodeFile(file.filename)) {
        console.log('⏭️  跳过非代码文件');
        continue;
      }

      // 检查文件大小，避免超出 token 限制
      if (file.additions > 100) {
        console.log('⚠️  文件变更过大，将分段审查');
      }

      const review = await demo.codeReviewAssistant(
        file.patch || file.content,
        getFileLanguage(file.filename)
      );

      reviews.push({
        filename: file.filename,
        review: review,
        timestamp: new Date().toISOString()
      });

      // 在批量处理中添加额外延迟，确保不触及速率限制
      if (changedFiles.length > 3) {
        console.log('⏳ 批量处理中，等待 2 秒...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

    } catch (error) {
      console.error(`❌ 审查文件 ${file.filename} 失败:`, error.message);

      // 如果是速率限制错误，记录但继续处理其他文件
      if (error.status === 429) {
        console.log('⏰ 遇到速率限制，将在稍后重试剩余文件');
        break;
      }
    }
  }

  console.log(`\n✅ 代码审查完成! 处理了 ${reviews.length}/${changedFiles.length} 个文件`);
  return reviews;
}

/**
 * 示例 2: 智能问题分类器
 * 自动分析 GitHub Issues 并添加相关标签
 */
export async function issueClassifier(issues) {
  console.log('🏷️  启动智能问题分类器...');

  // 使用低级模型以获得更高的请求配额
  const demo = new GitHubModelsDemo({
    enableRateLimiting: true,
    copilotTier: 'free',
    respectLimits: true
  });

  const classifications = [];

  for (const issue of issues) {
    try {
      console.log(`\n📋 分析问题: #${issue.number} - ${issue.title}`);

      const prompt = `分析以下 GitHub Issue，建议 3-5 个合适的标签：

标题: ${issue.title}
内容: ${issue.body}

请只返回标签名称，用逗号分隔。考虑以下类别：
- 类型: bug, feature, enhancement, documentation
- 优先级: high-priority, low-priority
- 组件: frontend, backend, api, ui
- 难度: good-first-issue, help-wanted`;

      const result = await demo.basicChatCompletion('gpt-4o-mini', prompt);

      // 解析建议的标签
      const suggestedLabels = result.split(',').map(label => label.trim());

      classifications.push({
        issueNumber: issue.number,
        title: issue.title,
        suggestedLabels: suggestedLabels,
        confidence: 'medium' // 可以根据响应质量评估
      });

      // 显示当前使用情况
      demo.showUsageStatus('gpt-4o-mini');

    } catch (error) {
      console.error(`❌ 分析问题 #${issue.number} 失败:`, error.message);
    }
  }

  console.log(`\n🎯 问题分类完成! 处理了 ${classifications.length} 个问题`);
  return classifications;
}

/**
 * 示例 3: 文档生成器
 * 批量为代码库中的函数生成文档
 */
export async function documentationGenerator(functions) {
  console.log('📚 启动文档生成器...');

  // 使用批量处理优化的配置
  const demo = new GitHubModelsDemo({
    enableRateLimiting: true,
    copilotTier: 'free',
    respectLimits: true
  });

  const docs = [];
  const batchSize = 5; // 分批处理，避免长时间运行

  for (let i = 0; i < functions.length; i += batchSize) {
    const batch = functions.slice(i, i + batchSize);
    console.log(`\n📦 处理批次 ${Math.floor(i/batchSize) + 1}/${Math.ceil(functions.length/batchSize)}`);

    for (const func of batch) {
      try {
        console.log(`📝 生成文档: ${func.name}`);

        const documentation = await demo.documentationGenerator(
          func.code,
          func.name
        );

        docs.push({
          functionName: func.name,
          filePath: func.filePath,
          documentation: documentation,
          generatedAt: new Date().toISOString()
        });

      } catch (error) {
        console.error(`❌ 生成文档失败 ${func.name}:`, error.message);

        // 如果遇到速率限制，等待更长时间
        if (error.status === 429) {
          console.log('⏰ 遇到速率限制，等待 30 秒后继续...');
          await new Promise(resolve => setTimeout(resolve, 30000));
        }
      }
    }

    // 批次间休息
    if (i + batchSize < functions.length) {
      console.log('⏳ 批次完成，等待 10 秒后处理下一批...');
      await new Promise(resolve => setTimeout(resolve, 10000));
    }
  }

  console.log(`\n📖 文档生成完成! 生成了 ${docs.length} 个函数的文档`);
  return docs;
}

/**
 * 示例 4: 智能代码优化建议
 * 分析代码库并提供优化建议
 */
export async function codeOptimizer(codeFiles) {
  console.log('⚡ 启动代码优化分析器...');

  // 使用高级模型进行深度分析
  const demo = new GitHubModelsDemo({
    enableRateLimiting: true,
    copilotTier: 'free', // 如果有付费层，建议使用 'pro' 或更高
    respectLimits: true
  });

  const optimizations = [];

  for (const file of codeFiles) {
    try {
      console.log(`\n🔍 分析文件: ${file.path}`);

      // 检查文件大小
      if (file.content.length > 8000) {
        console.log('⚠️  文件过大，将分段分析');
        // 可以实现文件分段逻辑
        continue;
      }

      const prompt = `分析以下代码并提供优化建议：

文件: ${file.path}
代码:
\`\`\`${getFileLanguage(file.path)}
${file.content}
\`\`\`

请提供：
1. 性能优化建议
2. 代码质量改进
3. 安全性考虑
4. 可维护性提升
5. 具体的重构建议`;

      // 使用高级模型获得更好的分析结果
      const analysis = await demo.basicChatCompletion('gpt-4o', prompt);

      optimizations.push({
        filePath: file.path,
        fileSize: file.content.length,
        analysis: analysis,
        analyzedAt: new Date().toISOString()
      });

      // 高级模型 RPM 较低，需要更长间隔
      console.log('⏱️  使用高级模型，等待 8 秒...');
      await new Promise(resolve => setTimeout(resolve, 8000));

    } catch (error) {
      console.error(`❌ 分析文件 ${file.path} 失败:`, error.message);

      if (error.status === 429) {
        console.log('⏰ 高级模型速率限制，建议升级到付费层或稍后重试');
        break;
      }
    }
  }

  console.log(`\n⚡ 代码优化分析完成! 分析了 ${optimizations.length} 个文件`);
  return optimizations;
}

/**
 * 示例 5: 多语言翻译工具
 * 将文档内容翻译成多种语言
 */
export async function documentTranslator(documents, targetLanguages) {
  console.log('🌍 启动多语言翻译器...');

  const demo = new GitHubModelsDemo({
    enableRateLimiting: true,
    copilotTier: 'free',
    respectLimits: true
  });

  const translations = [];

  for (const doc of documents) {
    for (const lang of targetLanguages) {
      try {
        console.log(`\n🔄 翻译: ${doc.title} -> ${lang}`);

        const prompt = `请将以下文档翻译成${lang}，保持格式和技术术语的准确性：

原文档:
${doc.content}

要求：
1. 保持 Markdown 格式
2. 技术术语保持英文或使用通用翻译
3. 保持代码块不变
4. 语言自然流畅`;

        const translation = await demo.basicChatCompletion('gpt-4o-mini', prompt);

        translations.push({
          originalTitle: doc.title,
          targetLanguage: lang,
          originalContent: doc.content,
          translatedContent: translation,
          translatedAt: new Date().toISOString()
        });

        // 翻译任务通常内容较长，适当增加等待时间
        await new Promise(resolve => setTimeout(resolve, 3000));

      } catch (error) {
        console.error(`❌ 翻译失败 ${doc.title} -> ${lang}:`, error.message);
      }
    }
  }

  console.log(`\n🌍 翻译完成! 生成了 ${translations.length} 个翻译文档`);
  return translations;
}

// 工具函数
function isCodeFile(filename) {
  const codeExtensions = ['.js', '.ts', '.py', '.java', '.cpp', '.c', '.go', '.rs', '.php', '.rb'];
  return codeExtensions.some(ext => filename.endsWith(ext));
}

function getFileLanguage(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const languageMap = {
    'js': 'javascript',
    'ts': 'typescript',
    'py': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'c': 'c',
    'go': 'go',
    'rs': 'rust',
    'php': 'php',
    'rb': 'ruby'
  };
  return languageMap[ext] || 'text';
}

// 主函数 - 演示所有使用场景
async function demonstrateUsageCases() {
  console.log('🚀 GitHub Models 实际使用场景演示\n');

  // 显示当前配置
  const config = getConfig();
  displayConfigInfo(config);

  // 模拟数据
  const mockChangedFiles = [
    { filename: 'src/utils.js', content: 'function add(a, b) { return a + b; }' },
    { filename: 'README.md', content: '# My Project' }
  ];

  const mockIssues = [
    { number: 1, title: 'Login button not working', body: 'The login button does not respond when clicked' },
    { number: 2, title: 'Add dark mode support', body: 'Users want a dark theme option' }
  ];

  try {
    // 演示 1: 代码审查
    console.log('\n' + '='.repeat(50));
    console.log('🔍 演示 1: 代码审查机器人');
    console.log('='.repeat(50));
    await codeReviewBot(mockChangedFiles);

    // 演示 2: 问题分类
    console.log('\n' + '='.repeat(50));
    console.log('🏷️  演示 2: 智能问题分类');
    console.log('='.repeat(50));
    await issueClassifier(mockIssues);

    console.log('\n✅ 所有演示完成！');
    console.log('\n💡 提示：');
    console.log('- 在实际使用中，建议根据具体需求调整配置');
    console.log('- 监控 API 使用情况，避免超出限制');
    console.log('- 考虑升级到付费层获得更好的性能');

  } catch (error) {
    console.error('❌ 演示过程中出现错误:', error.message);
  }
}

// 如果直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  demonstrateUsageCases().catch(console.error);
}

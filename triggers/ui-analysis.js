/**
 * UI分析技能触发器
 * 负责处理QQ Bot的消息触发和响应
 */

const path = require('path');

// 技能触发器配置
const TRIGGER_CONFIG = {
  name: 'ui-nielsen-analysis-trigger',
  description: 'UI尼尔森分析技能触发器',
  keywords: [
    '分析ui',
    'ui分析',
    '尼尔森分析',
    '标注分析',
    '可视化分析',
    'ui评审',
    '设计分析',
    '界面分析',
    '分析界面',
    'ui评估'
  ],
  requires: ['image'], // 需要图片消息
  response: {
    processing: '🎨 正在分析您的UI设计，请稍候...',
    success: '✅ 分析完成！以下是详细报告：',
    error: '❌ 分析失败，请检查图片格式或重试。',
    noImage: '📷 请先上传UI图片，然后发送"分析ui"进行标注分析。'
  }
};

class UIAnalysisTrigger {
  constructor() {
    this.config = TRIGGER_CONFIG;
    this.skill = null;
    this.initialized = false;
  }

  /**
   * 初始化触发器
   */
  async initialize(skillInstance) {
    console.log('  初始化技能触发器...');
    this.skill = skillInstance;
    this.initialized = true;
    return this;
  }

  /**
   * 检查是否触发技能
   */
  shouldTrigger(message, context) {
    const text = message.trim().toLowerCase();
    
    // 检查是否包含触发关键词
    const hasKeyword = this.config.keywords.some(keyword => 
      text.includes(keyword.toLowerCase())
    );
    
    // 检查是否有图片附件
    const hasImage = context && context.hasImage === true;
    
    return {
      trigger: hasKeyword,
      requiresImage: hasKeyword && !hasImage,
      keyword: hasKeyword ? this.config.keywords.find(k => text.includes(k.toLowerCase())) : null
    };
  }

  /**
   * 处理触发消息
   */
  async handleTrigger(message, context, sendResponse) {
    try {
      console.log(`🚀 触发UI分析技能: "${message}"`);
      
      const { hasImage, imagePath, userId, chatId } = context;
      
      // 1. 检查是否有图片
      if (!hasImage || !imagePath) {
        await sendResponse(this.config.response.noImage);
        return { success: false, reason: 'no_image' };
      }
      
      // 2. 发送处理中消息
      await sendResponse(this.config.response.processing);
      
      // 3. 执行技能分析
      const skillResult = await this.skill.execute({
        imagePath: imagePath,
        options: {
          userId: userId,
          chatId: chatId,
          triggerMessage: message
        }
      });
      
      if (!skillResult.success) {
        throw new Error(skillResult.error || '技能执行失败');
      }
      
      // 4. 准备响应内容
      const response = await this.prepareResponse(skillResult.data);
      
      // 5. 发送成功响应
      await sendResponse(response);
      
      console.log('✅ 技能触发处理完成');
      return {
        success: true,
        data: skillResult.data,
        responseSent: true
      };
      
    } catch (error) {
      console.error('❌ 技能触发处理失败:', error);
      
      // 发送错误响应
      const errorMessage = `${this.config.response.error}\n\n错误详情: ${error.message}`;
      await sendResponse(errorMessage);
      
      return {
        success: false,
        error: error.message,
        responseSent: true
      };
    }
  }

  /**
   * 准备响应内容
   */
  async prepareResponse(skillData) {
    const { analysis, annotatedImage, report } = skillData;
    const { basicInfo, overallScore } = analysis;
    
    // 构建响应消息
    let response = `## ${this.config.response.success}\n\n`;
    
    // 1. 基本信息
    response += `### 📋 分析概览\n`;
    response += `- **界面类型**: ${basicInfo.uiType}\n`;
    response += `- **图片尺寸**: ${basicInfo.dimensions.width}×${basicInfo.dimensions.height}\n`;
    response += `- **总体评分**: **${overallScore}/10** ${this.getScoreEmoji(overallScore)}\n`;
    response += `- **分析时间**: ${new Date().toLocaleString('zh-CN')}\n\n`;
    
    // 2. 标注图片信息
    if (annotatedImage) {
      const filename = path.basename(annotatedImage);
      response += `### 🎨 标注图片已生成\n`;
      response += `- **文件名称**: ${filename}\n`;
      response += `- **标注区域**: ${analysis.problemAreas?.length || 4}个\n`;
      response += `- **包含图例**: 完整标注说明\n\n`;
      
      // 添加图片标签（QQ Bot会处理）
      response += `<qqimg>${annotatedImage}</qqimg>\n\n`;
    }
    
    // 3. 关键发现
    response += `### 🔍 关键发现\n`;
    
    // 高评分原则
    const highScores = analysis.principles.filter(p => p.score >= 8.5);
    if (highScores.length > 0) {
      response += `#### ✨ 设计亮点\n`;
      highScores.slice(0, 3).forEach(p => {
        response += `- **${p.name}** (${p.score}/10): ${p.feedback}\n`;
      });
      response += `\n`;
    }
    
    // 低评分原则
    const lowScores = analysis.principles.filter(p => p.score < 6);
    if (lowScores.length > 0) {
      response += `#### ⚠️ 需要改进\n`;
      lowScores.slice(0, 3).forEach(p => {
        response += `- **${p.name}** (${p.score}/10): ${p.suggestions?.[0] || '需要优化'}\n`;
      });
      response += `\n`;
    }
    
    // 4. 改进建议摘要
    if (analysis.recommendations && analysis.recommendations.length > 0) {
      const highPriority = analysis.recommendations.filter(r => r.priority === 'high');
      
      if (highPriority.length > 0) {
        response += `### 💡 高优先级建议\n`;
        highPriority.slice(0, 2).forEach((rec, index) => {
          response += `${index + 1}. **${rec.principle}**: ${rec.suggestions?.[0] || '需要优化'}\n`;
        });
        response += `\n`;
      }
    }
    
    // 5. 下一步行动
    response += `### 🚀 下一步\n`;
    response += `1. **查看标注图片**：了解具体问题位置\n`;
    response += `2. **参考完整报告**：获取详细分析（如需完整报告请告知）\n`;
    response += `3. **实施改进**：根据建议优化设计\n`;
    response += `4. **重新分析**：优化后再次上传分析\n\n`;
    
    // 6. 技能提示
    response += `### 💬 技能使用提示\n`;
    response += `- **触发词**: ${this.config.keywords.slice(0, 3).join('、')}等\n`;
    response += `- **支持格式**: PNG、JPG、JPEG、GIF、WebP\n`;
    response += `- **最大尺寸**: 5MB\n`;
    response += `- **分析时间**: 约10-30秒\n`;
    
    // 7. 报告信息
    if (report && report.path) {
      response += `\n📄 **完整报告已生成**: ${path.basename(report.path)}`;
    }
    
    return response;
  }

  /**
   * 获取评分表情
   */
  getScoreEmoji(score) {
    if (score >= 9) return '🎉';
    if (score >= 8) return '👍';
    if (score >= 7) return '👌';
    if (score >= 6) return '⚠️';
    return '❌';
  }

  /**
   * 获取触发器信息
   */
  getInfo() {
    return {
      name: this.config.name,
      description: this.config.description,
      keywords: this.config.keywords,
      requires: this.config.requires,
      initialized: this.initialized,
      skill: this.skill ? '已连接' : '未连接'
    };
  }

  /**
   * 测试触发器
   */
  async test(sendResponse) {
    try {
      console.log('🧪 测试技能触发器...');
      
      const testContext = {
        hasImage: true,
        imagePath: path.join(__dirname, '../examples/sample-ui.png'),
        userId: 'test-user',
        chatId: 'test-chat'
      };
      
      const result = await this.handleTrigger(
        '分析ui',
        testContext,
        sendResponse || console.log
      );
      
      console.log('✅ 触发器测试完成');
      return result;
      
    } catch (error) {
      console.error('❌ 触发器测试失败:', error);
      return { success: false, error: error.message };
    }
  }
}

// 导出触发器
module.exports = UIAnalysisTrigger;

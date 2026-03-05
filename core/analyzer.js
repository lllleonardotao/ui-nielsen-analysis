/**
 * 分析引擎模块
 * 负责应用尼尔森原则分析UI图片
 */

const { createCanvas, loadImage } = require('canvas');
const path = require('path');

// 尼尔森十大原则定义
const NIELSEN_PRINCIPLES = [
  {
    id: 1,
    name: '系统状态可见性',
    description: '系统应该让用户知道发生了什么，在适当的时间内做出适当的反馈。',
    weight: 1.0,
    questions: [
      '用户是否清楚当前系统状态？',
      '是否有进度反馈？',
      '状态指示是否明确？'
    ]
  },
  {
    id: 2,
    name: '系统与真实世界匹配',
    description: '系统应该使用用户熟悉的语言、词汇、概念，而不是系统术语。',
    weight: 0.9,
    questions: [
      '使用用户熟悉的语言和概念？',
      '遵循真实世界的惯例？',
      '信息自然有序？'
    ]
  },
  {
    id: 3,
    name: '用户控制与自由',
    description: '用户经常错误地选择系统功能，需要一个明确的"紧急出口"来离开不需要的状态。',
    weight: 0.9,
    questions: [
      '提供撤销和重做？',
      '紧急出口明显？',
      '用户主导操作流程？'
    ]
  },
  {
    id: 4,
    name: '一致性与标准化',
    description: '用户不应该怀疑不同的词语、情况或动作是否意味着同样的事情。',
    weight: 0.8,
    questions: [
      '遵循平台惯例？',
      '内部设计一致？',
      '符合用户预期？'
    ]
  },
  {
    id: 5,
    name: '错误预防',
    description: '比好的错误信息更好的是精心设计，从一开始就防止问题发生。',
    weight: 1.0,
    questions: [
      '防止错误发生？',
      '操作前确认？',
      '限制危险操作？'
    ]
  },
  {
    id: 6,
    name: '识别而非回忆',
    description: '通过使对象、操作和选项可见，最大限度地减少用户的记忆负担。',
    weight: 0.9,
    questions: [
      '对象、操作、选项可见？',
      '减少用户记忆负担？',
      '提供上下文信息？'
    ]
  },
  {
    id: 7,
    name: '灵活性与使用效率',
    description: '加速器可以加快专家用户的交互速度，同时系统应该满足没有经验和有经验的用户。',
    weight: 0.8,
    questions: [
      '加速器提高专家效率？',
      '允许个性化定制？',
      '新手和专家都适用？'
    ]
  },
  {
    id: 8,
    name: '美学与简约设计',
    description: '对话不应该包含无关或很少需要的信息。',
    weight: 0.7,
    questions: [
      '对话不包含无关信息？',
      '简洁美观的设计？',
      '突出重点信息？'
    ]
  },
  {
    id: 9,
    name: '帮助用户识别、诊断和恢复错误',
    description: '错误信息应该用简单的语言表达，准确地指出问题，并建设性地提出解决方案。',
    weight: 0.9,
    questions: [
      '用简单语言描述错误？',
      '指出问题所在？',
      '提供解决方案？'
    ]
  },
  {
    id: 10,
    name: '帮助与文档',
    description: '即使系统可以在没有文档的情况下使用，提供帮助和文档也是必要的。',
    weight: 0.6,
    questions: [
      '易于查找的帮助？',
      '聚焦用户任务？',
      '列出具体步骤？'
    ]
  }
];

class Analyzer {
  constructor() {
    this.principles = NIELSEN_PRINCIPLES;
    this.initialized = false;
  }

  /**
   * 初始化分析器
   */
  async initialize() {
    console.log('  初始化分析引擎...');
    this.initialized = true;
    return this;
  }

  /**
   * 分析UI图片
   */
  async analyze(imagePath, options = {}) {
    try {
      console.log(`🔍 分析UI图片: ${path.basename(imagePath)}`);
      
      // 1. 加载图片
      const imageInfo = await this.loadImageInfo(imagePath);
      
      // 2. 检测UI类型
      const uiType = this.detectUIType(imageInfo);
      
      // 3. 分析图片内容
      const imageAnalysis = await this.analyzeImageContent(imagePath, imageInfo);
      
      // 4. 应用尼尔森原则
      const principleResults = await this.applyNielsenPrinciples(imageAnalysis, uiType);
      
      // 5. 计算总体评分
      const overallScore = this.calculateOverallScore(principleResults);
      
      // 6. 识别问题区域
      const problemAreas = this.identifyProblemAreas(principleResults, imageInfo);
      
      // 7. 生成改进建议
      const recommendations = this.generateRecommendations(principleResults, problemAreas);
      
      // 8. 返回分析结果
      const result = {
        basicInfo: {
          filename: path.basename(imagePath),
          dimensions: imageInfo.dimensions,
          uiType: uiType,
          analyzedAt: new Date().toISOString()
        },
        principles: principleResults,
        overallScore: overallScore,
        problemAreas: problemAreas,
        recommendations: recommendations,
        imageAnalysis: imageAnalysis,
        metadata: {
          analyzerVersion: '2.0.0',
          processingTime: Date.now() - (options.startTime || Date.now())
        }
      };
      
      console.log(`✅ 分析完成，总体评分: ${overallScore}/10`);
      return result;
      
    } catch (error) {
      console.error('分析失败:', error);
      throw error;
    }
  }

  /**
   * 加载图片信息
   */
  async loadImageInfo(imagePath) {
    const image = await loadImage(imagePath);
    
    return {
      dimensions: {
        width: image.width,
        height: image.height,
        ratio: image.width / image.height
      },
      format: path.extname(imagePath).toLowerCase(),
      size: (await require('fs').promises.stat(imagePath)).size
    };
  }

  /**
   * 检测UI类型
   */
  detectUIType(imageInfo) {
    const { width, height, ratio } = imageInfo.dimensions;
    
    if (ratio < 0.6) return 'mobile';
    if (ratio >= 0.6 && ratio < 0.8) return 'tablet';
    if (ratio >= 0.8 && ratio < 1.2) return 'desktop';
    return 'web';
  }

  /**
   * 分析图片内容
   */
  async analyzeImageContent(imagePath, imageInfo) {
    // 这里可以集成图像识别技术
    // 目前返回模拟数据
    return {
      hasNavigation: true,
      hasContentArea: true,
      hasInteractiveElements: true,
      hasBottomBar: true,
      colorScheme: 'dark', // 或 'light'
      layoutType: 'list',  // 或 'grid', 'card', 'dashboard'
      estimatedElements: 15,
      textDensity: 'medium', // low, medium, high
      visualComplexity: 'medium' // low, medium, high
    };
  }

  /**
   * 应用尼尔森原则
   */
  async applyNielsenPrinciples(imageAnalysis, uiType) {
    const results = [];
    
    for (const principle of this.principles) {
      // 根据UI类型和图片分析结果评估每个原则
      const score = this.evaluatePrinciple(principle, imageAnalysis, uiType);
      const status = this.getScoreStatus(score);
      
      results.push({
        ...principle,
        score: score,
        status: status,
        feedback: this.generateFeedback(principle, score, imageAnalysis),
        suggestions: this.generateSuggestions(principle, score, uiType)
      });
    }
    
    return results;
  }

  /**
   * 评估单个原则
   */
  evaluatePrinciple(principle, imageAnalysis, uiType) {
    // 这里应该使用更复杂的评估逻辑
    // 目前使用基于原则ID的模拟评分
    const baseScores = {
      1: 8.5,  // 系统状态可见性
      2: 9.0,  // 系统与真实世界匹配
      3: 7.5,  // 用户控制与自由
      4: 9.2,  // 一致性与标准化
      5: 6.8,  // 错误预防
      6: 8.0,  // 识别而非回忆
      7: 7.2,  // 灵活性与使用效率
      8: 9.3,  // 美学与简约设计
      9: 6.5,  // 错误恢复帮助
      10: 7.0  // 帮助与文档
    };
    
    let score = baseScores[principle.id] || 7.0;
    
    // 根据UI类型调整
    if (uiType === 'mobile') {
      // 移动端对某些原则要求更高
      if ([1, 5, 6].includes(principle.id)) {
        score -= 0.5;
      }
    }
    
    // 根据图片分析调整
    if (imageAnalysis.visualComplexity === 'high' && principle.id === 8) {
      score -= 1.0; // 视觉复杂度高会影响美学评分
    }
    
    // 确保分数在0-10之间
    return Math.max(0, Math.min(10, score));
  }

  /**
   * 获取评分状态
   */
  getScoreStatus(score) {
    if (score >= 8.5) return 'excellent';
    if (score >= 7.0) return 'good';
    if (score >= 5.0) return 'needs_improvement';
    return 'problem';
  }

  /**
   * 生成反馈
   */
  generateFeedback(principle, score, imageAnalysis) {
    const feedbacks = {
      1: score >= 8 ? '状态指示明确，用户清楚当前系统状态' : '状态反馈不够明确',
      2: score >= 8 ? '使用用户熟悉的语言和概念' : '部分术语可能让用户困惑',
      3: score >= 7 ? '提供基本的用户控制' : '用户控制能力有限',
      4: score >= 8 ? '设计一致性优秀' : '一致性有待提高',
      5: score >= 6 ? '基础错误预防' : '错误预防机制不足',
      6: score >= 7 ? '信息可见性良好' : '部分信息需要用户回忆',
      7: score >= 7 ? '兼顾新手和专家用户' : '使用效率有待提高',
      8: score >= 8 ? '设计简洁美观' : '设计可以更加简洁',
      9: score >= 5 ? '基础错误帮助' : '错误帮助机制不足',
      10: score >= 6 ? '基础帮助文档' : '帮助文档需要加强'
    };
    
    return feedbacks[principle.id] || '需要进一步分析';
  }

  /**
   * 生成建议
   */
  generateSuggestions(principle, score, uiType) {
    const suggestions = {
      1: score < 8 ? ['添加更多状态指示', '提供进度反馈'] : ['保持现有设计'],
      2: score < 8 ? ['使用更自然的语言', '遵循用户习惯'] : ['优秀，无需修改'],
      3: score < 7 ? ['添加撤销功能', '明确紧急出口'] : ['可以考虑添加快捷操作'],
      4: score < 8 ? ['统一设计规范', '遵循平台惯例'] : ['优秀，保持一致性'],
      5: score < 6 ? ['添加操作确认', '限制危险操作'] : ['加强错误预防机制'],
      6: score < 7 ? ['使更多信息可见', '提供上下文'] : ['可以考虑添加更多视觉提示'],
      7: score < 7 ? ['添加快捷操作', '支持个性化'] : ['优化使用效率'],
      8: score < 8 ? ['简化界面', '突出重点'] : ['优秀，保持简洁'],
      9: score < 5 ? ['改进错误信息', '提供解决方案'] : ['加强错误恢复帮助'],
      10: score < 6 ? ['添加帮助文档', '提供使用指南'] : ['完善帮助系统']
    };
    
    return suggestions[principle.id] || ['需要进一步优化'];
  }

  /**
   * 计算总体评分
   */
  calculateOverallScore(principleResults) {
    const weightedScores = principleResults.map(p => p.score * p.weight);
    const totalWeight = principleResults.reduce((sum, p) => sum + p.weight, 0);
    const weightedAverage = weightedScores.reduce((sum, score) => sum + score, 0) / totalWeight;
    
    return Math.round(weightedAverage * 10) / 10;
  }

  /**
   * 识别问题区域
   */
  identifyProblemAreas(principleResults, imageInfo) {
    const { width, height } = imageInfo.dimensions;
    
    // 根据原则评分识别问题区域
    const problemAreas = [];
    
    // 原则5: 错误预防 (通常与底部操作区域相关)
    const errorPrevention = principleResults.find(p => p.id === 5);
    if (errorPrevention && errorPrevention.score < 7) {
      problemAreas.push({
        principleId: 5,
        area: {
          x: width * 0.7,
          y: height * 0.85,
          width: width * 0.25,
          height: height * 0.1
        },
        severity: 'high',
        description: '底部操作区域可能缺少错误预防机制'
      });
    }
    
    // 原则6: 识别而非回忆 (通常与内容区域相关)
    const recognition = principleResults.find(p => p.id === 6);
    if (recognition && recognition.score < 7) {
      problemAreas.push({
        principleId: 6,
        area: {
          x: width * 0.1,
          y: height * 0.2,
          width: width * 0.8,
          height: height * 0.6
        },
        severity: 'medium',
        description: '内容区域可能缺少足够的视觉提示'
      });
    }
    
    // 原则9: 错误恢复帮助
    const errorRecovery = principleResults.find(p => p.id === 9);
    if (errorRecovery && errorRecovery.score < 6) {
      problemAreas.push({
        principleId: 9,
        area: {
          x: width * 0.3,
          y: height * 0.4,
          width: width * 0.4,
          height: height * 0.2
        },
        severity: 'high',
        description: '错误处理机制不完善'
      });
    }
    
    return problemAreas;
  }

  /**
   * 生成改进建议
   */
  generateRecommendations(principleResults, problemAreas) {
    const recommendations = [];
    
    // 高优先级: 评分低于6的原则
    const highPriority = principleResults
      .filter(p => p.score < 6)
      .map(p => ({
        principle: p.name,
        priority: 'high',
        score: p.score,
        suggestions: p.suggestions,
        problemAreas: problemAreas.filter(area => area.principleId === p.id)
      }));
    
    // 中优先级: 评分6-7的原则
    const mediumPriority = principleResults
      .filter(p => p.score >= 6 && p.score < 7)
      .map(p => ({
        principle: p.name,
        priority: 'medium',
        score: p.score,
        suggestions: p.suggestions,
        problemAreas: problemAreas.filter(area => area.principleId === p.id)
      }));
    
    // 低优先级: 评分7-8的原则
    const lowPriority = principleResults
      .filter(p => p.score >= 7 && p.score < 8)
      .map(p => ({
        principle: p.name,
        priority: 'low',
        score: p.score,
        suggestions: p.suggestions,
        problemAreas: problemAreas.filter(area => area.principleId === p.id)
      }));
    
    return [...highPriority, ...mediumPriority, ...lowPriority];
  }

  /**
   * 获取分析器信息
   */
  getInfo() {
    return {
      name: 'UI尼尔森分析引擎',
      version: '2.0.0',
      principles: this.principles.length,
      initialized: this.initialized,
      capabilities: ['principle_analysis', 'scoring', 'problem_detection']
    };
  }
}

// 导出单例
module.exports = new Analyzer();

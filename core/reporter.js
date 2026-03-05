/**
 * 报告生成器模块
 * 负责生成详细的尼尔森原则分析报告
 */

const path = require('path');
const fs = require('fs').promises;
const moment = require('moment');

// 报告配置
const REPORT_CONFIG = {
  format: 'markdown', // 支持: markdown, html, pdf
  includeSections: {
    basicInfo: true,
    principles: true,
    problemAreas: true,
    recommendations: true,
    designHighlights: true,
    roadmap: true
  },
  scoring: {
    scale: 10,
    showWeight: true,
    showStatus: true
  },
  output: {
    directory: './reports',
    filenameTemplate: 'UI分析报告_{date}_{name}'
  }
};

class Reporter {
  constructor() {
    this.config = REPORT_CONFIG;
    this.initialized = false;
  }

  /**
   * 初始化报告生成器
   */
  async initialize() {
    console.log('  初始化报告生成器...');
    
    // 创建报告目录
    const reportDir = path.join(__dirname, '../../reports');
    try {
      await fs.mkdir(reportDir, { recursive: true });
    } catch (error) {
      // 目录可能已存在
    }
    
    this.initialized = true;
    return this;
  }

  /**
   * 生成分析报告
   */
  async generateReport(analysisResult, annotatedImagePath, options = {}) {
    try {
      console.log('📋 生成分析报告...');
      
      // 合并配置
      const config = { ...this.config, ...options };
      
      // 1. 生成报告内容
      const reportContent = this.generateReportContent(analysisResult, annotatedImagePath, config);
      
      // 2. 确定输出路径
      const outputPath = this.getOutputPath(analysisResult, config);
      
      // 3. 保存报告
      await this.saveReport(reportContent, outputPath, config.format);
      
      // 4. 如果配置了PDF，生成PDF版本
      if (config.format === 'pdf') {
        await this.generatePDF(reportContent, outputPath);
      }
      
      console.log(`✅ 报告已保存: ${outputPath}`);
      
      return {
        content: reportContent,
        path: outputPath,
        format: config.format,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('报告生成失败:', error);
      throw error;
    }
  }

  /**
   * 生成报告内容
   */
  generateReportContent(analysisResult, annotatedImagePath, config) {
    const { basicInfo, principles, overallScore, problemAreas, recommendations } = analysisResult;
    
    let report = '';
    
    // 1. 报告标题
    report += this.generateTitle(basicInfo, overallScore);
    
    // 2. 基本信息
    if (config.includeSections.basicInfo) {
      report += this.generateBasicInfo(basicInfo, overallScore);
    }
    
    // 3. 可视化标注说明
    report += this.generateVisualizationInfo(annotatedImagePath);
    
    // 4. 尼尔森原则详细分析
    if (config.includeSections.principles) {
      report += this.generatePrinciplesAnalysis(principles, config);
    }
    
    // 5. 问题区域
    if (config.includeSections.problemAreas && problemAreas && problemAreas.length > 0) {
      report += this.generateProblemAreas(problemAreas, principles);
    }
    
    // 6. 设计亮点
    if (config.includeSections.designHighlights) {
      report += this.generateDesignHighlights(principles);
    }
    
    // 7. 改进建议
    if (config.includeSections.recommendations) {
      report += this.generateRecommendations(recommendations);
    }
    
    // 8. 优化路线图
    if (config.includeSections.roadmap) {
      report += this.generateRoadmap(recommendations);
    }
    
    // 9. 报告页脚
    report += this.generateFooter();
    
    return report;
  }

  /**
   * 生成报告标题
   */
  generateTitle(basicInfo, overallScore) {
    const scoreEmoji = this.getScoreEmoji(overallScore);
    const date = moment().format('YYYY年MM月DD日 HH:mm:ss');
    
    return `# 📊 UI尼尔森原则分析报告

**报告时间**: ${date}  
**界面类型**: ${basicInfo.uiType}  
**总体评分**: **${overallScore}/10** ${scoreEmoji}

---
`;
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
   * 生成基本信息
   */
  generateBasicInfo(basicInfo, overallScore) {
    return `## 📋 基本信息

| 项目 | 详情 |
|------|------|
| **图片名称** | ${basicInfo.filename} |
| **图片尺寸** | ${basicInfo.dimensions.width}×${basicInfo.dimensions.height}像素 |
| **界面类型** | ${basicInfo.uiType} |
| **分析时间** | ${moment(basicInfo.analyzedAt).format('YYYY-MM-DD HH:mm:ss')} |
| **总体评分** | **${overallScore}/10** (${this.getScoreDescription(overallScore)}) |
| **分析工具** | UI尼尔森分析技能 v2.0.0 |

`;
  }

  /**
   * 获取评分描述
   */
  getScoreDescription(score) {
    if (score >= 9) return '优秀 - 设计卓越';
    if (score >= 8) return '良好 - 设计良好';
    if (score >= 7) return '中等 - 需要优化';
    if (score >= 6) return '及格 - 需要改进';
    return '不及格 - 需要重做';
  }

  /**
   * 生成可视化标注说明
   */
  generateVisualizationInfo(annotatedImagePath) {
    const filename = path.basename(annotatedImagePath);
    
    return `## 🎨 可视化标注

已生成标注图片: **${filename}**

### 标注颜色说明
| 颜色 | 图标 | 含义 | 说明 |
|------|------|------|------|
| 🟢 绿色 | ✅ | **优秀区域** | 符合尼尔森原则，设计良好 |
| 🟡 黄色 | ⚠️ | **需要改进** | 部分符合原则，需要优化 |
| 🔴 红色 | ❌ | **问题区域** | 不符合原则，需要重做 |
| 🔵 蓝色 | 💡 | **建议添加** | 建议添加的新功能 |

### 标注元素说明
1. **区域框**: 半透明填充 + 边框
2. **编号标签**: 圆形背景 + 数字
3. **说明文字**: 黑色背景 + 白色文字
4. **图例**: 完整的标注说明

`;
  }

  /**
   * 生成尼尔森原则分析
   */
  generatePrinciplesAnalysis(principles, config) {
    let section = `## 🔍 尼尔森原则详细分析

### 评分标准
- **9-10分**: 优秀，完全符合原则
- **7-8分**: 良好，基本符合原则  
- **5-6分**: 需要改进，部分符合原则
- **0-4分**: 问题严重，不符合原则

### 原则评估结果
| 原则 | 评分 | 状态 | 权重 | 分析 |
|------|------|------|------|------|
`;

    principles.forEach(principle => {
      const score = principle.score;
      const status = this.getStatusEmoji(principle.status);
      const weight = config.scoring.showWeight ? principle.weight.toFixed(1) : '-';
      const analysis = principle.feedback || '需要进一步分析';
      
      section += `| **${principle.id}. ${principle.name}** | ${score}/10 | ${status} | ${weight} | ${analysis} |\n`;
    });

    section += '\n';
    return section;
  }

  /**
   * 获取状态表情
   */
  getStatusEmoji(status) {
    const emojiMap = {
      excellent: '✅',
      good: '👍',
      needs_improvement: '⚠️',
      problem: '❌'
    };
    return emojiMap[status] || '❓';
  }

  /**
   * 生成问题区域
   */
  generateProblemAreas(problemAreas, principles) {
    let section = `## ⚠️ 问题区域识别

| 区域 | 原则 | 严重程度 | 问题描述 |
|------|------|----------|----------|
`;

    problemAreas.forEach(area => {
      const principle = principles.find(p => p.id === area.principleId);
      const principleName = principle ? principle.name : '未知原则';
      const severity = this.getSeverityEmoji(area.severity);
      
      section += `| **区域${problemAreas.indexOf(area) + 1}** | ${principleName} | ${severity} | ${area.description} |\n`;
    });

    section += '\n';
    return section;
  }

  /**
   * 获取严重程度表情
   */
  getSeverityEmoji(severity) {
    const emojiMap = {
      high: '🔴 高',
      medium: '🟡 中',
      low: '🟢 低'
    };
    return emojiMap[severity] || '❓';
  }

  /**
   * 生成设计亮点
   */
  generateDesignHighlights(principles) {
    // 找出评分高的原则
    const highScores = principles
      .filter(p => p.score >= 8.5)
      .sort((a, b) => b.score - a.score);
    
    if (highScores.length === 0) {
      return '';
    }
    
    let section = `## ✨ 设计亮点

`;
    
    highScores.forEach(principle => {
      section += `### ${principle.id}. ${principle.name} (${principle.score}/10)
- **评估**: ${principle.feedback}
- **优势**: ${this.getPrincipleStrength(principle.id)}
- **建议**: 保持现有设计，继续优化\n\n`;
    });
    
    return section;
  }

  /**
   * 获取原则优势
   */
  getPrincipleStrength(principleId) {
    const strengths = {
      1: '状态指示明确，用户清楚当前系统状态',
      2: '使用用户熟悉的语言和概念，符合真实世界',
      3: '提供良好的用户控制和操作自由',
      4: '设计一致性优秀，符合平台规范',
      5: '错误预防机制完善',
      6: '信息可见性好，减少用户记忆负担',
      7: '兼顾新手和专家用户的使用效率',
      8: '设计简洁美观，突出重点信息',
      9: '错误处理机制完善，帮助用户恢复',
      10: '帮助文档完善，易于查找'
    };
    return strengths[principleId] || '符合尼尔森原则要求';
  }

  /**
   * 生成改进建议
   */
  generateRecommendations(recommendations) {
    if (!recommendations || recommendations.length === 0) {
      return '';
    }
    
    let section = `## 💡 改进建议

`;
    
    // 按优先级分组
    const highPriority = recommendations.filter(r => r.priority === 'high');
    const mediumPriority = recommendations.filter(r => r.priority === 'medium');
    const lowPriority = recommendations.filter(r => r.priority === 'low');
    
    // 高优先级建议
    if (highPriority.length > 0) {
      section += `### 🔴 高优先级（立即修复）
`;
      highPriority.forEach((rec, index) => {
        section += `${index + 1}. **${rec.principle}** (评分: ${rec.score}/10)
   - **问题**: ${rec.suggestions?.[0] || '需要优化'}
   - **建议**: ${rec.suggestions?.[1] || '请参考尼尔森原则进行优化'}
   - **影响**: 严重影响用户体验，建议优先处理\n\n`;
      });
    }
    
    // 中优先级建议
    if (mediumPriority.length > 0) {
      section += `### 🟡 中优先级（1-2周内）
`;
      mediumPriority.forEach((rec, index) => {
        section += `${index + 1}. **${rec.principle}** (评分: ${rec.score}/10)
   - **问题**: ${rec.suggestions?.[0] || '需要优化'}
   - **建议**: ${rec.suggestions?.[1] || '请参考尼尔森原则进行优化'}
   - **影响**: 中等影响用户体验，建议近期优化\n\n`;
      });
    }
    
    // 低优先级建议
    if (lowPriority.length > 0) {
      section += `### 🟢 低优先级（1个月内）
`;
      lowPriority.forEach((rec, index) => {
        section += `${index + 1}. **${rec.principle}** (评分: ${rec.score}/10)
   - **问题**: ${rec.suggestions?.[0] || '需要优化'}
   - **建议**: ${rec.suggestions?.[1] || '请参考尼尔森原则进行优化'}
   - **影响**: 轻微影响用户体验，可后续优化\n\n`;
      });
    }
    
    return section;
  }

  /**
   * 生成优化路线图
   */
  generateRoadmap(recommendations) {
    if (!recommendations || recommendations.length === 0) {
      return '';
    }
    
    return `## 🗺️ 优化路线图

### 第1周：基础优化
- 修复所有高优先级问题
- 优化底部操作区域
- 添加基本错误预防机制
- **目标**: 减少用户误操作，提升基础体验

### 第2-3周：功能增强
- 实现中优先级功能
- 添加快捷操作功能
- 增强交互提示
- **目标**: 提升使用效率，增强交互体验

### 第4周：体验完善
- 完成低优先级优化
- 完善帮助系统
- 进行用户测试
- **目标**: 完善用户体验，准备发布

### 长期规划（1-3个月）
- 持续收集用户反馈
- 定期进行可用性测试
- 迭代优化设计
- **目标**: 持续提升用户体验质量

---
`;
  }

  /**
   * 生成报告页脚
   */
  generateFooter() {
    return `## 📝 报告说明

### 分析方法
本报告基于**尼尔森十大可用性原则**进行分析，结合UI设计最佳实践和用户体验研究。

### 使用建议
1. **优先处理高优先级问题**，这些对用户体验影响最大
2. **参考标注图片**，直观了解问题所在
3. **结合具体业务场景**，灵活应用改进建议
4. **定期回顾优化**，持续提升用户体验

### 免责声明
- 本报告提供分析建议，不保证100%准确
- 分析结果仅供参考，需结合实际情况
- 不对因使用本报告导致的损失负责

### 技能信息
- **技能名称**: UI尼尔森分析技能
- **版本**: 2.0.0
- **作者**: OpenClaw AI Assistant
- **生成时间**: ${moment().format('YYYY-MM-DD HH:mm:ss')}

---
**祝您设计愉快！** 🎨
`;
  }

  /**
   * 获取输出路径
   */
  getOutputPath(analysisResult, config) {
    const { basicInfo } = analysisResult;
    const filename = basicInfo.filename.replace(/\.[^/.]+$/, '');
    const date = moment().format('YYYYMMDD_HHmmss');
    
    let outputFilename = config.output.filenameTemplate
      .replace('{date}', date)
      .replace('{name}', filename);
    
    // 添加扩展名
    const extension = config.format === 'pdf' ? '.pdf' : '.md';
    outputFilename += extension;
    
    return path.join(config.output.directory, outputFilename);
  }

  /**
   * 保存报告
   */
  async saveReport(content, outputPath, format) {
    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });
    
    if (format === 'pdf') {
      // 需要markdown-pdf库支持
      // 这里先保存为markdown
      const mdPath = outputPath.replace('.pdf', '.md');
      await fs.writeFile(mdPath, content, 'utf8');
      console.log(`  临时保存为Markdown: ${mdPath}`);
    } else {
      await fs.writeFile(outputPath, content, 'utf8');
    }
  }

  /**
   * 生成PDF报告
   */
  async generatePDF(content, outputPath) {
    // 这里需要集成markdown-pdf库
    // 暂时跳过PDF生成
    console.log('  注意: PDF生成功能需要安装markdown-pdf库');
  }

  /**
   * 获取报告生成器信息
   */
  getInfo() {
    return {
      name: '报告生成器',
      version: '2.0.0',
      formats: ['markdown', 'html', 'pdf'],
      initialized: this.initialized,
      capabilities: ['report_generation', 'format_conversion', 'template_management']
    };
  }
}

// 导出单例
module.exports = new Reporter();

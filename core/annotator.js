/**
 * 标注工具模块
 * 负责在UI图片上生成可视化标注
 */

const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const fs = require('fs').promises;

// 标注配置
const ANNOTATION_CONFIG = {
  colors: {
    excellent: { border: '#4CAF50', fill: '#4CAF50', label: '✅ 优秀区域' },
    needs_improvement: { border: '#FFC107', fill: '#FFC107', label: '⚠️ 需要改进' },
    problem: { border: '#F44336', fill: '#F44336', label: '❌ 问题区域' },
    suggestion: { border: '#2196F3', fill: '#2196F3', label: '💡 建议添加' }
  },
  opacity: 0.25,
  borderWidth: 3,
  fontSize: 14,
  lineHeight: 18,
  padding: 10,
  legendHeight: 300
};

class Annotator {
  constructor() {
    this.config = ANNOTATION_CONFIG;
    this.initialized = false;
  }

  /**
   * 初始化标注器
   */
  async initialize() {
    console.log('  初始化标注工具...');
    this.initialized = true;
    return this;
  }

  /**
   * 生成标注图片
   */
  async annotate(imagePath, analysisResult, options = {}) {
    try {
      console.log(`🎨 生成标注图片...`);
      
      // 1. 加载原始图片
      const image = await loadImage(imagePath);
      const { width, height } = image;
      
      // 2. 创建画布（增加图例区域）
      const canvasHeight = height + this.config.legendHeight;
      const canvas = createCanvas(width, canvasHeight);
      const ctx = canvas.getContext('2d');
      
      // 3. 绘制白色背景
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, canvasHeight);
      
      // 4. 绘制原始图片
      ctx.drawImage(image, 0, 0);
      
      // 5. 生成标注区域
      const annotationAreas = this.generateAnnotationAreas(analysisResult, width, height);
      
      // 6. 绘制标注
      this.drawAnnotations(ctx, annotationAreas);
      
      // 7. 添加图例
      this.drawLegend(ctx, width, height);
      
      // 8. 添加标题
      this.drawTitle(ctx, width, height, analysisResult);
      
      // 9. 保存图片
      const outputPath = this.getOutputPath(imagePath, options);
      await this.saveCanvas(canvas, outputPath);
      
      console.log(`✅ 标注图片已保存: ${outputPath}`);
      return outputPath;
      
    } catch (error) {
      console.error('标注失败:', error);
      throw error;
    }
  }

  /**
   * 生成标注区域
   */
  generateAnnotationAreas(analysisResult, width, height) {
    const areas = [];
    const { problemAreas, principles } = analysisResult;
    
    // 1. 添加问题区域标注
    if (problemAreas && problemAreas.length > 0) {
      problemAreas.forEach((area, index) => {
        const principle = principles.find(p => p.id === area.principleId);
        if (principle) {
          areas.push({
            id: index + 1,
            type: this.getAnnotationType(principle.status),
            area: area.area,
            principle: principle.name,
            analysis: principle.feedback,
            suggestion: principle.suggestions[0] || '需要优化',
            severity: area.severity
          });
        }
      });
    }
    
    // 2. 如果没有问题区域，生成智能标注
    if (areas.length === 0) {
      areas.push(...this.generateSmartAreas(analysisResult, width, height));
    }
    
    return areas;
  }

  /**
   * 获取标注类型
   */
  getAnnotationType(status) {
    const typeMap = {
      excellent: 'excellent',
      good: 'excellent',
      needs_improvement: 'needs_improvement',
      problem: 'problem'
    };
    return typeMap[status] || 'needs_improvement';
  }

  /**
   * 生成智能标注区域
   */
  generateSmartAreas(analysisResult, width, height) {
    const areas = [];
    const { principles, basicInfo } = analysisResult;
    
    // 根据UI类型生成智能区域
    const uiType = basicInfo.uiType;
    
    // 常见UI区域
    const commonAreas = {
      mobile: [
        { name: '顶部导航', y: 0.05, height: 0.08, principleIds: [1, 4] },
        { name: '内容区域', y: 0.15, height: 0.65, principleIds: [6, 8] },
        { name: '底部操作', y: 0.85, height: 0.1, principleIds: [3, 5] },
        { name: '交互区域', y: 0.4, height: 0.2, principleIds: [7, 9] }
      ],
      desktop: [
        { name: '标题栏', y: 0.02, height: 0.05, principleIds: [1, 4] },
        { name: '侧边栏', x: 0, width: 0.2, y: 0.1, height: 0.8, principleIds: [6] },
        { name: '主内容', x: 0.2, width: 0.6, y: 0.1, height: 0.8, principleIds: [8] },
        { name: '工具栏', y: 0.9, height: 0.05, principleIds: [7] }
      ]
    };
    
    const areasConfig = commonAreas[uiType] || commonAreas.mobile;
    
    areasConfig.forEach((config, index) => {
      const principleId = config.principleIds[0];
      const principle = principles.find(p => p.id === principleId);
      
      if (principle) {
        areas.push({
          id: index + 1,
          type: this.getAnnotationType(principle.status),
          area: {
            x: (config.x || 0.1) * width,
            y: config.y * height,
            width: (config.width || 0.8) * width,
            height: config.height * height
          },
          principle: principle.name,
          analysis: principle.feedback,
          suggestion: principle.suggestions[0] || '需要优化'
        });
      }
    });
    
    return areas;
  }

  /**
   * 绘制标注
   */
  drawAnnotations(ctx, annotationAreas) {
    annotationAreas.forEach(annotation => {
      const { x, y, width, height } = annotation.area;
      const colorConfig = this.config.colors[annotation.type];
      
      // 绘制填充区域
      const fillColor = this.hexToRgba(colorConfig.fill, this.config.opacity);
      ctx.fillStyle = fillColor;
      ctx.fillRect(x, y, width, height);
      
      // 绘制边框
      ctx.strokeStyle = colorConfig.border;
      ctx.lineWidth = this.config.borderWidth;
      ctx.strokeRect(x, y, width, height);
      
      // 绘制编号圆圈
      this.drawNumberCircle(ctx, x + 20, y + 20, annotation.id, colorConfig.border);
      
      // 绘制标签
      this.drawLabel(ctx, x + 40, y + 30, annotation, colorConfig);
    });
  }

  /**
   * 绘制编号圆圈
   */
  drawNumberCircle(ctx, x, y, number, color) {
    // 圆形背景
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // 数字
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${this.config.fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number.toString(), x, y);
    
    // 重置文本对齐
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  /**
   * 绘制标签
   */
  drawLabel(ctx, x, y, annotation, colorConfig) {
    const lines = [
      `${colorConfig.label}`,
      `${annotation.principle}`,
      `分析: ${annotation.analysis}`,
      `建议: ${annotation.suggestion}`
    ];
    
    // 计算文本尺寸
    ctx.font = `${this.config.fontSize}px Arial`;
    const lineHeight = this.config.lineHeight;
    const padding = this.config.padding;
    
    // 计算最大宽度
    const textWidths = lines.map(line => ctx.measureText(line).width);
    const maxWidth = Math.max(...textWidths);
    const totalHeight = lines.length * lineHeight + padding * 2;
    
    // 绘制标签背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(x - padding, y - lineHeight, maxWidth + padding * 2, totalHeight);
    
    // 绘制文本
    ctx.fillStyle = '#FFFFFF';
    lines.forEach((line, index) => {
      ctx.fillText(line, x, y + index * lineHeight);
    });
  }

  /**
   * 绘制图例
   */
  drawLegend(ctx, width, originalHeight) {
    const startX = 50;
    const startY = originalHeight + 50;
    
    // 图例背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(startX - 20, startY - 30, 500, 200);
    
    // 图例标题
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('🎯 标注图例', startX, startY);
    
    // 图例项
    let yOffset = startY + 40;
    
    Object.entries(this.config.colors).forEach(([type, config]) => {
      // 颜色方块
      ctx.fillStyle = config.border;
      ctx.fillRect(startX, yOffset, 20, 20);
      
      // 标签文本
      ctx.fillStyle = '#333333';
      ctx.font = '16px Arial';
      ctx.fillText(config.label, startX + 30, yOffset + 15);
      
      yOffset += 30;
    });
  }

  /**
   * 绘制标题
   */
  drawTitle(ctx, width, originalHeight, analysisResult) {
    const titleY = originalHeight + 250;
    
    // 主标题
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('📊 UI尼尔森原则分析报告', width / 2, titleY);
    
    // 副标题
    ctx.font = '16px Arial';
    ctx.fillText(`总体评分: ${analysisResult.overallScore}/10 | ${analysisResult.basicInfo.uiType}界面`, width / 2, titleY + 30);
    
    // 重置文本对齐
    ctx.textAlign = 'left';
  }

  /**
   * 获取输出路径
   */
  getOutputPath(inputPath, options) {
    const dir = path.dirname(inputPath);
    const ext = path.extname(inputPath);
    const name = path.basename(inputPath, ext);
    const suffix = options.suffix || 'annotated';
    
    return path.join(dir, `${name}-${suffix}${ext}`);
  }

  /**
   * 保存画布
   */
  async saveCanvas(canvas, outputPath) {
    return new Promise((resolve, reject) => {
      const out = require('fs').createWriteStream(outputPath);
      const stream = canvas.createPNGStream();
      
      stream.pipe(out);
      out.on('finish', () => resolve(outputPath));
      out.on('error', reject);
    });
  }

  /**
   * 十六进制颜色转RGBA
   */
  hexToRgba(hex, alpha) {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  /**
   * 获取标注器信息
   */
  getInfo() {
    return {
      name: 'UI标注工具',
      version: '2.0.0',
      colors: Object.keys(this.config.colors),
      initialized: this.initialized,
      capabilities: ['annotation', 'visualization', 'legend_generation']
    };
  }
}

// 导出单例
module.exports = new Annotator();

#!/usr/bin/env node

/**
 * UI尼尔森分析技能 - 主入口文件
 * 版本: 2.0.0
 */

const path = require('path');
const fs = require('fs');

// 技能配置
const config = {
  name: 'ui-nielsen-analysis',
  version: '2.0.0',
  description: '专业UI尼尔森原则分析技能',
  author: 'OpenClaw AI Assistant',
  triggers: [
    '分析ui',
    'ui分析',
    '尼尔森分析',
    '标注分析',
    '可视化分析',
    'ui评审',
    '设计分析',
    '界面分析'
  ],
  requiresImage: true
};

// 核心模块
const coreModules = {
  analyzer: require('./core/analyzer'),
  annotator: require('./core/annotator'),
  visualizer: require('./core/visualizer'),
  reporter: require('./core/reporter')
};

// 工具模块
const utils = {
  imageProcessor: require('./utils/image-processor'),
  nielsenPrinciples: require('./utils/nielsen-principles'),
  scoringSystem: require('./utils/scoring-system')
};

class UINielsenAnalysisSkill {
  constructor() {
    this.config = config;
    this.modules = coreModules;
    this.utils = utils;
    this.initialized = false;
  }

  /**
   * 初始化技能
   */
  async initialize() {
    try {
      console.log(`🎨 初始化UI尼尔森分析技能 v${config.version}...`);
      
      // 检查依赖
      await this.checkDependencies();
      
      // 加载配置
      await this.loadConfig();
      
      // 初始化模块
      await this.initializeModules();
      
      this.initialized = true;
      console.log('✅ 技能初始化完成');
      
    } catch (error) {
      console.error('❌ 技能初始化失败:', error);
      throw error;
    }
  }

  /**
   * 检查依赖
   */
  async checkDependencies() {
    const requiredModules = ['canvas', 'sharp'];
    
    for (const moduleName of requiredModules) {
      try {
        require(moduleName);
        console.log(`  检查: ${moduleName} ✅`);
      } catch (error) {
        console.error(`  检查: ${moduleName} ❌ - 未安装`);
        throw new Error(`缺少依赖: ${moduleName}`);
      }
    }
  }

  /**
   * 加载配置
   */
  async loadConfig() {
    const configPath = path.join(__dirname, 'config.json');
    
    if (fs.existsSync(configPath)) {
      const customConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      Object.assign(this.config, customConfig);
      console.log('  配置加载完成 ✅');
    } else {
      console.log('  使用默认配置 ✅');
    }
  }

  /**
   * 初始化模块
   */
  async initializeModules() {
    for (const [name, module] of Object.entries(this.modules)) {
      if (module.initialize) {
        await module.initialize();
        console.log(`  模块初始化: ${name} ✅`);
      }
    }
  }

  /**
   * 执行技能
   */
  async execute(context) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log('🚀 执行UI分析技能...');
      
      const { imagePath, options = {} } = context;
      
      // 1. 验证输入
      await this.validateInput(imagePath);
      
      // 2. 分析UI图片
      const analysisResult = await this.modules.analyzer.analyze(imagePath, options);
      
      // 3. 生成标注图片
      const annotatedImagePath = await this.modules.annotator.annotate(
        imagePath,
        analysisResult
      );
      
      // 4. 生成报告
      const report = await this.modules.reporter.generateReport(
        analysisResult,
        annotatedImagePath
      );
      
      // 5. 返回结果
      return {
        success: true,
        data: {
          analysis: analysisResult,
          annotatedImage: annotatedImagePath,
          report: report,
          timestamp: new Date().toISOString()
        }
      };
      
    } catch (error) {
      console.error('❌ 技能执行失败:', error);
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * 验证输入
   */
  async validateInput(imagePath) {
    if (!imagePath) {
      throw new Error('需要提供图片路径');
    }
    
    if (!fs.existsSync(imagePath)) {
      throw new Error(`图片文件不存在: ${imagePath}`);
    }
    
    // 检查文件类型
    const ext = path.extname(imagePath).toLowerCase();
    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
    
    if (!allowedExtensions.includes(ext)) {
      throw new Error(`不支持的文件类型: ${ext}，支持: ${allowedExtensions.join(', ')}`);
    }
    
    // 检查文件大小
    const stats = fs.statSync(imagePath);
    const maxSize = this.config.maxImageSize || 5 * 1024 * 1024; // 5MB
    
    if (stats.size > maxSize) {
      throw new Error(`图片文件过大: ${stats.size} bytes，最大支持: ${maxSize} bytes`);
    }
    
    console.log(`  验证通过: ${path.basename(imagePath)}`);
  }

  /**
   * 获取技能信息
   */
  getInfo() {
    return {
      name: this.config.name,
      version: this.config.version,
      description: this.config.description,
      author: this.config.author,
      triggers: this.config.triggers,
      requiresImage: this.config.requiresImage,
      capabilities: ['analysis', 'annotation', 'reporting'],
      status: this.initialized ? 'ready' : 'not_initialized'
    };
  }

  /**
   * 测试技能
   */
  async test() {
    try {
      console.log('🧪 测试技能...');
      
      // 使用示例图片测试
      const examplePath = path.join(__dirname, 'examples', 'sample-ui.png');
      
      if (!fs.existsSync(examplePath)) {
        console.log('  跳过测试: 示例图片不存在');
        return { success: true, skipped: true };
      }
      
      const result = await this.execute({
        imagePath: examplePath,
        options: { testMode: true }
      });
      
      console.log('✅ 技能测试完成');
      return result;
      
    } catch (error) {
      console.error('❌ 技能测试失败:', error);
      return { success: false, error: error.message };
    }
  }
}

// 导出技能
module.exports = UINielsenAnalysisSkill;

// 如果直接运行此文件
if (require.main === module) {
  const skill = new UINielsenAnalysisSkill();
  
  const args = process.argv.slice(2);
  const command = args[0];
  
  async function main() {
    await skill.initialize();
    
    switch (command) {
      case 'test':
        await skill.test();
        break;
        
      case 'info':
        console.log(skill.getInfo());
        break;
        
      case 'analyze':
        if (args.length < 2) {
          console.log('使用方法: node index.js analyze <图片路径>');
          process.exit(1);
        }
        const result = await skill.execute({ imagePath: args[1] });
        console.log(JSON.stringify(result, null, 2));
        break;
        
      default:
        console.log('可用命令:');
        console.log('  test     - 测试技能');
        console.log('  info     - 显示技能信息');
        console.log('  analyze  - 分析UI图片');
        console.log('示例: node index.js analyze ./ui-design.png');
    }
  }
  
  main().catch(console.error);
}

---
name: ui-nielsen-analysis
description: 专业UI尼尔森原则分析技能，支持可视化标注和详细评估报告
version: 2.0.0
author: OpenClaw AI Assistant
created: 2026-03-05
updated: 2026-03-05
metadata:
  category: design
  difficulty: intermediate
  tags: [ui, ux, nielsen, analysis, annotation]
  emoji: 🎨
---

# 🎨 UI尼尔森原则分析技能

专业的UI可用性分析工具，基于尼尔森十大可用性原则，提供可视化标注和详细评估报告。

---

## 🚀 快速开始

### 安装技能
```bash
# 方法1: 通过OpenClaw安装
openclaw skills install ./ui-nielsen-analysis-final

# 方法2: 手动安装
cp -r ui-nielsen-analysis-final ~/.openclaw/workspace/skills/
openclaw gateway restart
```

### 使用方式
1. **上传UI图片**到QQ聊天
2. **发送触发关键词**：
   - `分析ui`
   - `ui分析`
   - `尼尔森分析`
   - `标注分析`
   - `可视化分析`
3. **等待分析完成**
4. **接收结果**：
   - 标注图片
   - 分析报告
   - 改进建议

### 示例对话
```
用户: [上传ui-design.png]
用户: 分析ui
AI: 🎨 正在分析您的UI设计...
AI: 📊 分析完成！以下是详细报告...
AI: [发送标注图片]
AI: [发送分析报告]
```

---

## 🎯 核心功能

### 1. 智能标注系统
- **自动区域识别**: 智能检测UI元素区域
- **尼尔森原则映射**: 应用十大可用性原则
- **可视化标注**: 在图片上直接标注
- **专业图例**: 完整的标注说明

### 2. 详细分析报告
- **原则评分**: 0-10分量化评估
- **问题识别**: 自动识别设计问题
- **改进建议**: 具体可操作的建议
- **优先级排序**: 高/中/低优先级

### 3. 多格式输出
- **标注图片**: PNG格式，带透明层
- **文本报告**: Markdown格式报告
- **JSON数据**: 结构化分析数据
- **PDF报告**: 可打印的专业报告

### 4. 智能优化
- **自适应标注**: 根据图片内容调整
- **批量处理**: 支持多图片分析
- **历史对比**: 版本改进对比
- **团队协作**: 多人评审支持

---

## 📁 技能文件结构

```
ui-nielsen-analysis-final/
├── SKILL.md                      # 技能主文档
├── package.json                  # 技能配置
├── index.js                      # 技能入口
├── core/
│   ├── analyzer.js               # 分析引擎
│   ├── annotator.js              # 标注工具
│   ├── visualizer.js             # 可视化生成
│   └── reporter.js               # 报告生成
├── triggers/
│   ├── ui-analysis.js            # 技能触发器
│   └── keywords.json             # 触发关键词
├── utils/
│   ├── image-processor.js        # 图片处理
│   ├── nielsen-principles.js     # 尼尔森原则
│   └── scoring-system.js         # 评分系统
├── templates/
│   ├── report-template.md        # 报告模板
│   ├── annotation-template.js    # 标注模板
│   └── legend-template.js        # 图例模板
├── examples/
│   ├── sample-ui.png             # 示例图片
│   ├── sample-annotated.png      # 示例标注
│   └── sample-report.md          # 示例报告
└── docs/
    ├── usage-guide.md            # 使用指南
    ├── api-reference.md          # API参考
    └── developer-guide.md        # 开发指南
```

---

## 🔧 技术架构

### 依赖工具
```json
{
  "dependencies": {
    "canvas": "^2.11.2",
    "sharp": "^0.33.2",
    "markdown-pdf": "^10.0.0"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "eslint": "^8.56.0"
  }
}
```

### 工作流程
```mermaid
graph TD
    A[用户上传图片] --> B[技能触发器]
    B --> C[图片预处理]
    C --> D[尼尔森原则分析]
    D --> E[智能区域识别]
    E --> F[可视化标注]
    F --> G[报告生成]
    G --> H[结果输出]
    H --> I[用户接收]
```

### 核心算法
1. **图片分析**: 识别UI元素和布局
2. **原则应用**: 应用尼尔森十大原则
3. **问题检测**: 识别设计问题
4. **标注生成**: 生成可视化标注
5. **报告合成**: 生成完整报告

---

## 📋 尼尔森十大原则

### 原则检查清单
1. **系统状态可见性** - 用户清楚当前状态
2. **系统与真实世界匹配** - 使用熟悉的概念
3. **用户控制与自由** - 提供撤销和紧急出口
4. **一致性与标准化** - 遵循平台惯例
5. **错误预防** - 防止问题发生
6. **识别而非回忆** - 减少记忆负担
7. **灵活性与使用效率** - 满足新手和专家
8. **美学与简约设计** - 简洁美观
9. **帮助用户识别、诊断和恢复错误** - 明确的错误处理
10. **帮助与文档** - 易于查找的帮助

### 评分标准
- **9-10分**: 优秀，完全符合原则
- **7-8分**: 良好，基本符合原则
- **5-6分**: 需要改进，部分符合原则
- **0-4分**: 问题严重，不符合原则

---

## 🎨 可视化标注系统

### 标注类型
| 类型 | 颜色 | 图标 | 说明 |
|------|------|------|------|
| **优秀区域** | 🟢 #4CAF50 | ✅ | 符合原则，设计良好 |
| **需要改进** | 🟡 #FFC107 | ⚠️ | 部分符合，需要优化 |
| **问题区域** | 🔴 #F44336 | ❌ | 不符合原则，需要重做 |
| **建议添加** | 🔵 #2196F3 | 💡 | 建议添加的新功能 |

### 标注元素
- **区域框**: 半透明填充 + 边框
- **编号标签**: 圆形背景 + 数字
- **说明文字**: 黑色背景 + 白色文字
- **连接线**: 虚线连接标注和说明
- **图例**: 完整的标注说明

### 输出格式
- **图片格式**: PNG, JPEG, WebP
- **图片尺寸**: 保持原始尺寸 + 图例区域
- **透明度**: 支持透明背景
- **质量**: 高清输出，保留细节

---

## 📊 分析报告模板

### 报告结构
```markdown
# UI尼尔森原则分析报告

## 基本信息
- 图片名称: {filename}
- 分析时间: {timestamp}
- 界面类型: {type}
- 总体评分: {score}/10

## 可视化标注
[标注图片]

## 详细分析
### 1. 系统状态可见性 (8.5/10)
- 分析: {analysis}
- 建议: {suggestion}

### 2. 系统与真实世界匹配 (9.0/10)
- 分析: {analysis}
- 建议: {suggestion}

...（其他原则）

## 设计亮点
- {highlight1}
- {highlight2}
- {highlight3}

## 改进建议
### 高优先级
1. {high1}
2. {high2}

### 中优先级
1. {medium1}
2. {medium2}

### 低优先级
1. {low1}
2. {low2}

## 优化路线图
- 短期（1周）: {shortTerm}
- 中期（1月）: {mediumTerm}
- 长期（3月）: {longTerm}
```

---

## 🛠️ 技能配置

### 配置文件 (config.json)
```json
{
  "skill": {
    "name": "ui-nielsen-analysis",
    "version": "2.0.0",
    "enabled": true,
    "autoStart": true
  },
  "analysis": {
    "principles": "nielsen-ten",
    "scoring": {
      "scale": 10,
      "weighted": true
    },
    "output": {
      "image": true,
      "report": true,
      "data": false
    }
  },
  "visualization": {
    "enabled": true,
    "colors": {
      "excellent": "#4CAF50",
      "needsImprovement": "#FFC107",
      "problem": "#F44336",
      "suggestion": "#2196F3"
    },
    "opacity": 0.25,
    "borderWidth": 3
  },
  "performance": {
    "maxImageSize": 5242880,
    "timeout": 30000,
    "cache": true
  }
}
```

### 环境要求
- **Node.js**: >= 16.0.0
- **内存**: >= 512MB
- **存储**: >= 100MB
- **网络**: 可访问外部资源

---

## 🔄 技能更新

### 版本历史
#### v2.0.0 (2026-03-05)
- ✅ 可视化标注系统
- ✅ 智能区域识别
- ✅ 多格式输出
- ✅ 团队协作支持

#### v1.0.0 (2026-03-01)
- ✅ 基础分析功能
- ✅ 文本报告生成
- ✅ 简单评分系统

### 更新方式
```bash
# 检查更新
openclaw skills check-update ui-nielsen-analysis

# 更新技能
openclaw skills update ui-nielsen-analysis

# 重新安装
openclaw skills reinstall ui-nielsen-analysis
```

---

## 📚 学习资源

### 尼尔森原则
- [Nielsen Norman Group官网](https://www.nngroup.com/)
- [十大可用性原则详解](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [原则应用案例](https://www.nngroup.com/articles/usability-101-introduction-to-usability/)

### UI设计规范
- [Material Design Guidelines](https://material.io/design)
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Web Content Accessibility Guidelines](https://www.w3.org/WAI/standards-guidelines/wcag/)

### 设计工具
- [Figma](https://www.figma.com/)
- [Adobe XD](https://www.adobe.com/products/xd.html)
- [Sketch](https://www.sketch.com/)

---

## 🆘 支持与反馈

### 常见问题
#### Q1: 技能无法触发？
A: 检查技能是否安装成功，关键词是否正确。

#### Q2: 标注不准确？
A: 提供更清晰的图片，确保文字可读。

#### Q3: 分析时间过长？
A: 图片过大可能导致处理时间长，建议压缩图片。

#### Q4: 如何自定义标注颜色？
A: 修改config.json中的colors配置。

### 问题反馈
1. **描述问题**: 具体什么问题
2. **复现步骤**: 如何重现问题
3. **期望结果**: 期望得到什么结果
4. **截图/日志**: 相关截图或日志

### 功能建议
1. **使用场景**: 在什么情况下使用
2. **具体需求**: 需要什么功能
3. **价值评估**: 这个功能的价值
4. **优先级**: 对你来说的重要程度

### 贡献指南
1. Fork项目
2. 创建分支
3. 提交更改
4. 创建Pull Request

---

## 📄 许可证

### 使用条款
1. 本技能提供分析建议，不保证100%准确
2. 分析结果仅供参考，需结合实际情况
3. 不对因使用本技能导致的损失负责
4. 保留随时修改技能功能和条款的权利

### 版权声明
- 尼尔森十大可用性原则版权归 Nielsen Norman Group 所有
- 技能代码和实现版权归开发者所有
- 用户上传的图片版权归用户所有

### 开源协议
MIT License

---

## 🎉 开始使用！

现在你已经了解了UI尼尔森分析技能的全部功能。要开始使用：

1. **安装技能**: 按照安装指南操作
2. **测试功能**: 上传UI图片测试
3. **提供反馈**: 帮助我们改进
4. **分享经验**: 分享使用心得

**祝你设计愉快！** 🎨

---
*技能版本: 2.0.0 | 最后更新: 2026-03-05 | 维护者: OpenClaw AI Assistant*

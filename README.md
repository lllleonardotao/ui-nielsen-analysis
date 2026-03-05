# 🎨 UI尼尔森分析技能

专业的UI可用性分析工具，基于尼尔森十大可用性原则，提供可视化标注和详细评估报告。

[![GitHub release](https://img.shields.io/github/v/release/你的用户名/ui-nielsen-analysis)](https://github.com/你的用户名/ui-nielsen-analysis/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![OpenClaw Skill](https://img.shields.io/badge/OpenClaw-Skill-blue)](https://docs.openclaw.ai)

## ✨ 功能特性

- 🎨 **可视化标注**：在UI图片上直接标注尼尔森原则
- 🤖 **智能分析**：基于尼尔森十大原则的智能评估
- 📊 **专业报告**：详细的Markdown格式分析报告
- 🔧 **QQ Bot集成**：通过关键词触发分析
- 📦 **一键安装**：自动化安装和配置

## 🚀 快速开始

### 安装
```bash
# 克隆仓库
git clone https://github.com/你的用户名/ui-nielsen-analysis.git
cd ui-nielsen-analysis

# 安装技能
./install.sh
```

### 使用方式
1. **上传UI图片**到QQ聊天
2. **发送触发关键词**：
   - `分析ui`
   - `标注分析`
   - `尼尔森分析`
3. **等待分析完成**
4. **查看标注图片和分析报告**

## 📁 项目结构

```
ui-nielsen-analysis/
├── core/                    # 核心模块
│   ├── analyzer.js         # 分析引擎
│   ├── annotator.js        # 标注工具
│   ├── reporter.js         # 报告生成器
│   └── visualizer.js       # 可视化生成
├── triggers/               # 技能触发器
│   └── ui-analysis.js      # QQ Bot触发器
├── utils/                  # 工具模块
├── examples/               # 示例文件
├── docs/                   # 文档
├── config.json             # 配置文件
├── package.json            # 依赖配置
├── SKILL.md                # 技能主文档
├── install.sh              # 安装脚本
└── README.md               # 项目说明
```

## 🔧 配置选项

详细配置请查看 [config.json](config.json) 和 [SKILL.md](SKILL.md)。

## 📚 文档

- [技能文档](SKILL.md) - 完整的使用指南
- [API参考](docs/api-reference.md) - 开发者文档
- [示例报告](examples/sample-report.md) - 示例分析报告
- [更新日志](CHANGELOG.md) - 版本变更记录
- [贡献指南](CONTRIBUTING.md) - 如何参与开发

## 🤝 贡献

欢迎贡献！请阅读 [贡献指南](CONTRIBUTING.md) 开始。

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [Nielsen Norman Group](https://www.nngroup.com/) - 尼尔森十大可用性原则
- [OpenClaw](https://openclaw.ai) - 技能框架
- 所有贡献者和用户

## 📞 支持

- 问题反馈: [GitHub Issues](https://github.com/你的用户名/ui-nielsen-analysis/issues)
- 功能请求: [GitHub Discussions](https://github.com/你的用户名/ui-nielsen-analysis/discussions)
- 文档: [SKILL.md](SKILL.md)

---

**祝您设计愉快！** 🎨

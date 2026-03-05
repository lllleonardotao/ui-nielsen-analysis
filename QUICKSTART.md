# 🚀 快速开始指南

## 1. 获取技能包

### 方法A: 从GitHub克隆（推荐）
```bash
# 克隆仓库
git clone https://github.com/你的用户名/ui-nielsen-analysis.git
cd ui-nielsen-analysis
```

### 方法B: 下载压缩包
1. 从GitHub Releases下载最新版本
2. 解压文件
3. 进入解压后的目录

## 2. 安装技能

### 运行安装脚本
```bash
# 给予执行权限
chmod +x install.sh

# 运行安装
./install.sh
```

### 安装过程
安装脚本会自动：
1. ✅ 检查系统依赖
2. ✅ 安装Node.js模块
3. ✅ 复制技能文件
4. ✅ 注册到OpenClaw
5. ✅ 重启网关服务

## 3. 配置QQ Bot

### 确保QQ Bot已连接
1. 检查OpenClaw网关状态
```bash
openclaw gateway status
```

2. 如果未运行，启动网关
```bash
openclaw gateway start
```

3. 验证QQ Bot连接
- 查看网关日志
- 确认Bot在线

## 4. 使用技能

### 基本使用流程
```
1. 上传UI图片 → 2. 发送关键词 → 3. 获得分析结果
```

### 触发关键词
发送以下任意关键词触发分析：
- `分析ui`
- `ui分析`
- `尼尔森分析`
- `标注分析`
- `可视化分析`
- `ui评审`

### 示例对话
```
你: [上传ui-design.png]
你: 分析ui
AI: 🎨 正在分析您的UI设计...
AI: ✅ 分析完成！以下是详细报告...
AI: [发送标注图片]
AI: [发送分析摘要]
```

## 5. 查看结果

### 标注图片
- 🟢 绿色：优秀区域
- 🟡 黄色：需要改进
- 🔴 红色：问题区域
- 🔵 蓝色：建议添加

### 分析报告
包含：
- 📊 总体评分
- 🔍 尼尔森原则详细评估
- ⚠️ 问题区域识别
- 💡 改进建议
- 🗺️ 优化路线图

## 6. 更新技能

### 手动更新
```bash
# 进入技能目录
cd ~/.openclaw/workspace/skills/ui-nielsen-analysis

# 拉取最新代码
git pull origin main

# 安装依赖
npm install

# 重启网关
openclaw gateway restart
```

### 自动更新
```bash
# 使用更新脚本
./update.sh
```

## 7. 配置选项

### 常用配置
编辑 `config.json`：
```json
{
  "analysis": {
    "scoring": {
      "weighted": true  // 启用加权评分
    }
  },
  "visualization": {
    "colors": {
      "excellent": "#4CAF50"  // 修改优秀区域颜色
    }
  }
}
```

### 性能配置
```json
{
  "analysis": {
    "performance": {
      "maxImageSize": 5242880,  // 最大图片大小
      "timeout": 30000          // 超时时间
    }
  }
}
```

## 8. 故障排除

### 常见问题

#### Q1: 技能未触发
- ✅ 检查关键词是否正确
- ✅ 确认图片已上传
- ✅ 验证网关是否运行

#### Q2: 分析失败
- ✅ 检查图片格式（支持PNG/JPG/GIF/WebP）
- ✅ 确认图片大小（<5MB）
- ✅ 查看错误日志

#### Q3: 标注不显示
- ✅ 确认canvas依赖已安装
- ✅ 检查图片路径
- ✅ 查看生成的文件

### 查看日志
```bash
# 查看OpenClaw网关日志
journalctl -u openclaw-gateway -f

# 查看技能日志
tail -f ~/.openclaw/logs/skills.log
```

## 9. 进阶使用

### 批量分析
```bash
# 使用命令行分析
node index.js analyze ./path/to/ui-design.png
```

### 自定义原则权重
编辑 `core/analyzer.js` 中的原则权重配置。

### 扩展标注样式
修改 `core/annotator.js` 中的颜色和样式配置。

## 10. 获取帮助

### 文档资源
- 📖 **SKILL.md** - 完整技能文档
- 📚 **README.md** - 项目说明
- 🔧 **CONTRIBUTING.md** - 贡献指南
- 📝 **CHANGELOG.md** - 更新日志

### 支持渠道
- GitHub Issues: 问题反馈
- GitHub Discussions: 功能讨论
- OpenClaw社区: 技术支持

## 11. 技能结构

```
ui-nielsen-analysis/
├── core/                    # 核心模块
│   ├── analyzer.js         # 分析引擎
│   ├── annotator.js        # 标注工具
│   └── reporter.js         # 报告生成器
├── triggers/               # 技能触发器
│   └── ui-analysis.js      # QQ Bot触发器
├── config.json             # 配置文件
├── package.json            # 依赖配置
├── install.sh              # 安装脚本
├── update.sh               # 更新脚本
└── SKILL.md                # 技能主文档
```

## 12. 最佳实践

### 使用建议
1. **上传清晰图片**：确保文字可读
2. **使用标准格式**：PNG或JPG格式
3. **控制图片大小**：建议<2MB
4. **定期更新**：获取最新功能

### 开发建议
1. **版本控制**：使用Git管理代码
2. **备份配置**：修改前备份config.json
3. **测试更新**：在生产环境前测试
4. **文档更新**：功能变更时更新文档

---

## 🎯 快速验证

### 验证安装
```bash
# 进入技能目录
cd ~/.openclaw/workspace/skills/ui-nielsen-analysis

# 运行测试
node index.js test

# 查看技能信息
node index.js info
```

### 验证功能
1. 上传测试图片
2. 发送"分析ui"
3. 确认收到标注和分析

---

## 🎉 开始使用！

现在你已经准备好使用UI尼尔森分析技能了！

**下一步**：
1. 上传你的第一张UI图片
2. 发送"分析ui"
3. 查看标注结果
4. 根据建议优化设计

**祝你设计愉快！** 🎨

---

*快速开始指南 v1.0 | 最后更新: 2026-03-05*

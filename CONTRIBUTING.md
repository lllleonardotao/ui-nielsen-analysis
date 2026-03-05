# 贡献指南

感谢您考虑为UI尼尔森分析技能做出贡献！

## 开发环境设置

1. 克隆仓库
```bash
git clone https://github.com/你的用户名/ui-nielsen-analysis.git
cd ui-nielsen-analysis
```

2. 安装依赖
```bash
npm install
```

3. 运行开发服务器
```bash
npm run dev
```

## 开发流程

### 1. 创建分支
```bash
git checkout -b feature/新功能名称
# 或
git checkout -b fix/问题修复
```

### 2. 进行修改
- 遵循代码规范
- 添加必要的测试
- 更新文档

### 3. 提交更改
```bash
git add .
git commit -m "feat: 描述你的更改"
```

### 4. 推送分支
```bash
git push origin feature/新功能名称
```

### 5. 创建Pull Request
- 在GitHub上创建Pull Request
- 描述你的更改
- 关联相关Issue

## 代码规范

### JavaScript
- 使用ES6+语法
- 遵循Airbnb代码规范
- 使用async/await处理异步

### 提交信息
- **feat**: 新功能
- **fix**: 问题修复
- **docs**: 文档更新
- **style**: 代码格式
- **refactor**: 代码重构
- **test**: 测试相关
- **chore**: 构建过程或辅助工具

### 测试
- 为新功能添加测试
- 确保所有测试通过
- 测试覆盖率不低于80%

## 功能开发指南

### 添加新分析原则
1. 在 `core/analyzer.js` 中添加原则定义
2. 在 `utils/nielsen-principles.js` 中注册原则
3. 更新评分系统
4. 添加测试用例

### 修改标注样式
1. 更新 `core/annotator.js` 中的颜色配置
2. 修改标注模板
3. 更新图例显示

### 扩展报告格式
1. 在 `core/reporter.js` 中添加新格式支持
2. 创建对应的模板文件
3. 更新配置选项

## 问题反馈

### 报告Bug
1. 使用Issue模板
2. 提供复现步骤
3. 包含环境信息
4. 提供错误日志

### 功能请求
1. 描述使用场景
2. 说明预期行为
3. 提供相关参考

## 发布流程

### 版本发布
1. 更新版本号
2. 更新CHANGELOG.md
3. 创建Git标签
4. 推送到远程仓库
5. 创建GitHub Release

### 文档更新
1. 更新SKILL.md
2. 更新API文档
3. 更新示例文件

## 联系方式

- GitHub Issues: 问题反馈
- Pull Requests: 代码贡献
- Discussions: 功能讨论

感谢您的贡献！🎨

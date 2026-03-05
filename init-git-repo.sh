#!/bin/bash

# Git仓库初始化脚本
# 用于创建和配置技能Git仓库

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 技能信息
SKILL_NAME="ui-nielsen-analysis"
SKILL_VERSION="2.0.0"
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查Git
check_git() {
    if ! command -v git &> /dev/null; then
        print_error "Git 未安装"
        echo "请安装Git:"
        echo "  Ubuntu/Debian: sudo apt-get install git"
        echo "  CentOS/RHEL: sudo yum install git"
        echo "  macOS: brew install git"
        exit 1
    fi
    print_success "Git 已安装: $(git --version)"
}

# 初始化Git仓库
init_git_repo() {
    print_info "初始化Git仓库..."
    
    cd "$SKILL_DIR"
    
    if [ -d ".git" ]; then
        print_warning "Git仓库已存在"
        return
    fi
    
    # 初始化仓库
    git init
    
    # 配置Git
    git config user.name "UI尼尔森分析技能"
    git config user.email "ui-nielsen-analysis@example.com"
    
    # 设置忽略文件
    if [ -f ".gitignore" ]; then
        print_success "使用现有 .gitignore"
    else
        print_warning "创建默认 .gitignore"
        cat > .gitignore << EOF
node_modules/
*.log
reports/
*.annotated.png
EOF
    fi
    
    print_success "Git仓库初始化完成"
}

# 创建初始提交
create_initial_commit() {
    print_info "创建初始提交..."
    
    cd "$SKILL_DIR"
    
    # 添加所有文件
    git add .
    
    # 创建提交
    git commit -m "feat: 初始提交 - UI尼尔森分析技能 v$SKILL_VERSION
    
    - 核心分析引擎
    - 可视化标注工具
    - 报告生成器
    - QQ Bot触发器
    - 完整文档和示例"
    
    # 创建版本标签
    git tag -a "v$SKILL_VERSION" -m "版本 $SKILL_VERSION - 初始发布"
    
    print_success "初始提交创建完成: v$SKILL_VERSION"
}

# 配置GitHub远程仓库
setup_github_remote() {
    print_info "配置GitHub远程仓库..."
    
    read -p "请输入GitHub仓库URL (例如: https://github.com/你的用户名/ui-nielsen-analysis.git): " REPO_URL
    
    if [ -z "$REPO_URL" ]; then
        print_warning "跳过远程仓库配置"
        return
    fi
    
    cd "$SKILL_DIR"
    
    # 添加远程仓库
    git remote add origin "$REPO_URL"
    
    # 验证远程仓库
    if git remote -v | grep -q "origin"; then
        print_success "远程仓库配置完成: $REPO_URL"
        
        # 询问是否推送
        read -p "是否推送到远程仓库? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            git push -u origin main
            if [ $? -eq 0 ]; then
                print_success "代码已推送到远程仓库"
                git push --tags
                print_success "标签已推送到远程仓库"
            else
                print_error "推送失败，可能需要先创建远程仓库"
                echo "请在GitHub上创建仓库，然后运行:"
                echo "  git push -u origin main"
            fi
        fi
    else
        print_error "远程仓库配置失败"
    fi
}

# 创建Git工作流
create_git_workflow() {
    print_info "创建Git工作流配置..."
    
    cd "$SKILL_DIR"
    
    # 创建GitHub Actions工作流目录
    mkdir -p .github/workflows
    
    # 创建CI工作流
    cat > .github/workflows/ci.yml << 'EOF'
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [16.x, 18.x, 20.x]
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
      env:
        CI: true
    
    - name: Lint code
      run: npm run lint
    
  build:
    runs-on: ubuntu-latest
    needs: test
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js 18.x
      uses: actions/setup-node@v3
      with:
        node-version: 18.x
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build skill
      run: npm run build
    
    - name: Archive skill package
      uses: actions/upload-artifact@v3
      with:
        name: ui-nielsen-analysis-skill
        path: |
          ./
          !node_modules
        retention-days: 7
EOF
    
    # 创建发布工作流
    cat > .github/workflows/release.yml << 'EOF'
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
      with:
        fetch-depth: 0
    
    - name: Use Node.js 18.x
      uses: actions/setup-node@v3
      with:
        node-version: 18.x
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Create Release
      id: create_release
      uses: softprops/action-gh-release@v1
      with:
        name: UI尼尔森分析技能 ${{ github.ref_name }}
        body: |
          ## 🎨 UI尼尔森分析技能 ${{ github.ref_name }}
          
          ### 新功能
          - 详细更新内容请查看CHANGELOG.md
          
          ### 安装方式
          ```bash
          git clone https://github.com/${{ github.repository }}.git
          cd ui-nielsen-analysis
          ./install.sh
          ```
          
          ### 文档
          - [使用指南](SKILL.md)
          - [API参考](docs/api-reference.md)
          
          ### 贡献者
          感谢所有贡献者！
        draft: false
        prerelease: false
        files: |
          *.md
          *.js
          *.json
          *.sh
          examples/
          docs/
        token: ${{ secrets.GITHUB_TOKEN }}
EOF
    
    print_success "GitHub Actions工作流创建完成"
}

# 创建版本管理文件
create_version_files() {
    print_info "创建版本管理文件..."
    
    cd "$SKILL_DIR"
    
    # 创建更新日志
    cat > CHANGELOG.md << 'EOF'
# 更新日志

所有版本变更记录。

## [2.0.0] - 2026-03-05

### 新增功能
- 🎨 **可视化标注系统**：在UI图片上直接标注尼尔森原则
- 🤖 **智能分析引擎**：基于尼尔森十大原则的智能评估
- 📊 **专业报告生成**：详细的Markdown格式分析报告
- 🔧 **QQ Bot集成**：完整的技能触发器和响应系统
- 📦 **一键安装脚本**：自动化安装和配置

### 技术架构
- **核心分析引擎**：尼尔森原则评分系统
- **标注工具**：Canvas-based可视化标注
- **报告生成器**：模板化报告系统
- **技能集成**：OpenClaw技能框架兼容

### 配置选项
- 支持自定义标注颜色
- 可配置的评分权重
- 多种输出格式支持
- 性能优化选项

## [1.0.0] - 2026-03-01

### 初始版本
- ✅ 基础UI分析功能
- ✅ 文本报告生成
- ✅ 简单评分系统
- ✅ 基本配置选项

---

## 版本命名规则

- **主版本号**：不兼容的API修改
- **次版本号**：向下兼容的功能性新增
- **修订号**：向下兼容的问题修正

## 更新策略

- **小版本更新**：自动更新，保持兼容性
- **大版本更新**：手动更新，可能需要配置调整
- **安全更新**：立即更新，建议所有用户升级

## 贡献指南

请查看 [CONTRIBUTING.md](CONTRIBUTING.md)
EOF
    
    # 创建贡献指南
    cat > CONTRIBUTING.md << 'EOF'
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
EOF
    
    # 创建README
    cat > README.md << 'EOF'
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
EOF
    
    # 创建许可证文件
    cat > LICENSE << 'EOF'
MIT License

Copyright (c) 2026 UI尼尔森分析技能

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
EOF
    
    print_success "版本管理文件创建完成"
}

# 创建更新脚本
create_update_script() {
    print_info "创建更新脚本..."
    
    cd "$SKILL_DIR"
    
    # 创建更新脚本
    cat > update.sh << 'EOF'
#!/bin/bash

# UI尼尔森分析技能更新脚本

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SKILL_NAME="ui-nielsen-analysis"
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OPENCLAW_SKILLS_DIR="$HOME/.openclaw/workspace/skills"

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查更新
check_for_updates() {
    print_info "检查更新..."
    
    cd "$SKILL_DIR"
    
    # 获取当前版本
    CURRENT_VERSION=$(node -e "console.log(require('./package.json').version)")
    
    # 获取远程最新版本
    if git remote -v | grep -q "origin"; then
        git fetch --tags
        
        # 获取最新标签
        LATEST_TAG=$(git describe --tags $(git rev-list --tags --max-count=1))
        
        if [ -z "$LATEST_TAG" ]; then
            print_warning "无法获取远程版本信息"
            return 1
        fi
        
        # 比较版本
        if [ "$LATEST_TAG" != "v$CURRENT_VERSION" ]; then
            print_info "发现新版本: $LATEST_TAG (当前: v$CURRENT_VERSION)"
            return 0
        else
            print_success "已经是最新版本: v$CURRENT_VERSION"
            return 1
        fi
    else
        print_warning "未配置远程仓库，无法检查更新"
        return 1
    fi
}

# 执行更新
perform_update() {
    print_info "开始更新..."
    
    cd "$SKILL_DIR"
    
    # 备份当前配置
    print_info "备份当前配置..."
    if [ -f "config.json" ]; then
        cp config.json config.json.backup.$(date +%Y%m%d_%H%M%S)
    fi
    
    # 拉取最新代码
    print_info "拉取最新代码..."
    git pull origin main
    
    # 安装依赖
    print_info "安装依赖..."
    npm install
    
    # 恢复配置（如果有备份）
    print_info "恢复配置..."
    BACKUP_FILE=$(ls -t config.json.backup.* 2>/dev/null | head -1)
    if [ -f "$BACKUP_FILE" ]; then
        # 合并配置
        print_info "合并配置..."
        node -e "
        const newConfig = require('./config.json');
        const backupConfig = require('./$BACKUP_FILE');
        
        // 保留用户的自定义配置
        const mergedConfig = { ...newConfig, ...backupConfig };
        
        // 写入合并后的配置
        require('fs').writeFileSync(
            'config.json',
            JSON.stringify(mergedConfig, null, 2)
        );
        console.log('配置合并完成');
        "
    fi
    
    # 重启OpenClaw网关
    print_info "重启OpenClaw网关..."
    if command -v openclaw &> /dev/null; then
        openclaw gateway restart
    else
        print_warning "OpenClaw CLI未找到，请手动重启"
    fi
    
    # 获取新版本
    NEW_VERSION=$(node -e "console.log(require('./package.json').version)")
    
    print_success "更新完成！版本: v$NEW_VERSION"
}

# 显示更新日志
show_changelog() {
    print_info "更新日志:"
    
    cd "$SKILL_DIR"
    
    # 获取当前版本
    CURRENT_VERSION=$(node -e "console.log(require('./package.json').version)")
    
    # 获取上一个版本
    PREVIOUS_TAG=$(git describe --tags --abbrev=0 "v$CURRENT_VERSION^" 2>/dev/null || echo "初始版本")
    
    # 显示变更
    if [ "$PREVIOUS_TAG" != "初始版本" ]; then
        echo "从 $PREVIOUS_TAG 到 v$CURRENT_VERSION 的变更:"
        git log --oneline --no-merges "$PREVIOUS_TAG..v$CURRENT_VERSION"
    else
        echo "这是初始版本 v$CURRENT_VERSION"
    fi
    
    echo ""
    echo "详细变更请查看: CHANGELOG.md"
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "    UI尼尔森分析技能更新脚本"
    echo "========================================"
    echo ""
    
    # 检查Git仓库
    if [ ! -d ".git" ]; then
        print_error "当前目录不是Git仓库"
        echo "请使用Git方式安装技能以支持更新"
        exit 1
    fi
    
    # 检查更新
    if check_for_updates; then
        read -p "是否更新到最新版本? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            perform_update
            show_changelog
        else
            print_info "更新取消"
        fi
    else
        # 即使没有更新，也显示当前状态
        show_changelog
    fi
    
    echo ""
    print_success "更新检查完成"
}

# 运行主函数
main "$@"
EOF
    
    # 设置执行权限
    chmod +x update.sh
    
    print_success "更新脚本创建完成"
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "    Git仓库初始化脚本"
    echo "========================================"
    echo ""
    
    # 检查依赖
    check_git
    
    # 初始化Git仓库
    init_git_repo
    
    # 创建版本管理文件
    create_version_files
    
    # 创建初始提交
    create_initial_commit
    
    # 创建Git工作流
    create_git_workflow
    
    # 创建更新脚本
    create_update_script
    
    # 配置远程仓库
    setup_github_remote
    
    echo ""
    print_success "🎉 Git仓库初始化完成!"
    echo ""
    echo "📋 下一步操作:"
    echo "  1. 在GitHub上创建新仓库"
    echo "  2. 运行: git remote add origin <你的仓库URL>"
    echo "  3. 运行: git push -u origin main"
    echo "  4. 运行: git push --tags"
    echo ""
    echo "🔧 可用命令:"
    echo "  ./update.sh      - 检查并更新技能"
    echo "  git status       - 查看仓库状态"
    echo "  git log --oneline - 查看提交历史"
    echo ""
    echo "📚 文档:"
    echo "  README.md        - 项目说明"
    echo "  SKILL.md         - 技能文档"
    echo "  CONTRIBUTING.md  - 贡献指南"
    echo "  CHANGELOG.md     - 更新日志"
}

# 运行主函数
main "$@"

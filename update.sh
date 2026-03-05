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

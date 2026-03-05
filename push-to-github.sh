#!/bin/bash

# 推送到GitHub脚本
# 为 lllleonardotao 的GitHub仓库

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# GitHub信息
GITHUB_USER="lllleonardotao"
REPO_NAME="ui-nielsen-analysis"
REPO_URL_HTTPS="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"
REPO_URL_SSH="git@github.com:${GITHUB_USER}/${REPO_NAME}.git"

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
        exit 1
    fi
    print_success "Git 已安装"
}

# 检查远程仓库配置
check_remote() {
    print_info "检查远程仓库配置..."
    
    cd "$SKILL_DIR"
    
    # 检查当前远程仓库
    if git remote -v | grep -q "origin"; then
        CURRENT_REMOTE=$(git remote get-url origin)
        print_info "当前远程仓库: $CURRENT_REMOTE"
        
        if [[ "$CURRENT_REMOTE" != *"$GITHUB_USER"* ]]; then
            print_warning "远程仓库不是你的GitHub账户"
            read -p "是否删除并重新配置? (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                git remote remove origin
                print_success "远程仓库已删除"
            fi
        fi
    else
        print_info "未配置远程仓库"
    fi
}

# 配置远程仓库
setup_remote() {
    print_info "配置远程仓库..."
    
    cd "$SKILL_DIR"
    
    # 选择连接方式
    echo "选择GitHub连接方式:"
    echo "1) SSH (推荐，需要配置SSH密钥)"
    echo "2) HTTPS (需要GitHub Token或密码)"
    echo "3) 使用GitHub CLI (如果已安装)"
    read -p "选择 (1/2/3): " CONNECTION_TYPE
    
    case $CONNECTION_TYPE in
        1)
            # SSH方式
            print_info "使用SSH方式..."
            git remote add origin "$REPO_URL_SSH"
            print_success "SSH远程仓库配置完成"
            ;;
        2)
            # HTTPS方式
            print_info "使用HTTPS方式..."
            git remote add origin "$REPO_URL_HTTPS"
            print_success "HTTPS远程仓库配置完成"
            ;;
        3)
            # GitHub CLI方式
            if command -v gh &> /dev/null; then
                print_info "使用GitHub CLI..."
                gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
                print_success "GitHub CLI创建仓库并推送完成"
                exit 0
            else
                print_error "GitHub CLI未安装"
                echo "请安装: https://cli.github.com/"
                exit 1
            fi
            ;;
        *)
            print_error "无效选择"
            exit 1
            ;;
    esac
}

# 推送代码
push_code() {
    print_info "推送代码到GitHub..."
    
    cd "$SKILL_DIR"
    
    # 检查分支名
    CURRENT_BRANCH=$(git branch --show-current)
    if [ "$CURRENT_BRANCH" != "main" ]; then
        print_warning "当前分支是 $CURRENT_BRANCH，重命名为 main"
        git branch -m main
    fi
    
    # 推送代码
    print_info "推送主分支..."
    if git push -u origin main; then
        print_success "代码推送成功"
    else
        print_error "代码推送失败"
        echo "可能的原因:"
        echo "1. GitHub仓库不存在 - 请先在GitHub创建仓库"
        echo "2. 认证失败 - 检查SSH密钥或Token"
        echo "3. 网络问题 - 检查网络连接"
        exit 1
    fi
    
    # 推送标签
    print_info "推送标签..."
    if git push --tags; then
        print_success "标签推送成功"
    else
        print_warning "标签推送失败，但代码已推送"
    fi
}

# 验证推送
verify_push() {
    print_info "验证推送结果..."
    
    cd "$SKILL_DIR"
    
    # 检查远程分支
    if git ls-remote --exit-code origin main > /dev/null 2>&1; then
        print_success "远程仓库验证成功"
        
        # 显示仓库信息
        echo ""
        echo "📦 仓库信息:"
        echo "  - 名称: $REPO_NAME"
        echo "  - 所有者: $GITHUB_USER"
        echo "  - URL: https://github.com/$GITHUB_USER/$REPO_NAME"
        echo "  - 分支: main"
        echo "  - 标签: v2.0.0"
        echo ""
        
        # 显示访问链接
        print_success "GitHub仓库已创建并推送!"
        echo "访问: https://github.com/$GITHUB_USER/$REPO_NAME"
    else
        print_error "远程仓库验证失败"
    fi
}

# 显示后续步骤
show_next_steps() {
    echo ""
    echo "🚀 后续步骤:"
    echo ""
    echo "1. 访问GitHub仓库:"
    echo "   https://github.com/$GITHUB_USER/$REPO_NAME"
    echo ""
    echo "2. 配置仓库设置:"
    echo "   - 添加仓库描述"
    echo "   - 设置主题标签"
    echo "   - 添加README徽章"
    echo ""
    echo "3. 分享给其他人:"
    echo "   # 克隆仓库"
    echo "   git clone https://github.com/$GITHUB_USER/$REPO_NAME.git"
    echo "   cd $REPO_NAME"
    echo "   ./install.sh"
    echo ""
    echo "4. 测试安装流程:"
    echo "   # 在新环境中测试"
    echo "   ./install.sh"
    echo ""
    echo "5. 启用GitHub Actions:"
    echo "   - 检查Actions标签页"
    echo "   - 确保CI工作流运行"
    echo ""
    echo "6. 创建第一个Release:"
    echo "   - 点击Releases"
    echo "   - Draft a new release"
    echo "   - 标签: v2.0.0"
    echo "   - 标题: UI尼尔森分析技能 v2.0.0"
    echo "   - 描述: 从CHANGELOG.md复制"
    echo ""
    echo "7. 分享到社区:"
    echo "   - OpenClaw社区"
    echo "   - 设计社区"
    echo "   - 技术论坛"
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "    推送到GitHub: lllleonardotao"
    echo "========================================"
    echo ""
    
    # 检查Git
    check_git
    
    # 检查远程仓库
    check_remote
    
    # 配置远程仓库
    if ! git remote -v | grep -q "origin"; then
        setup_remote
    fi
    
    # 推送代码
    push_code
    
    # 验证推送
    verify_push
    
    # 显示后续步骤
    show_next_steps
    
    echo ""
    print_success "🎉 完成！你的技能包现在在GitHub上！"
}

# 运行主函数
main "$@"

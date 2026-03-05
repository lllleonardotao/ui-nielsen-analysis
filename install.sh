#!/bin/bash

# UI尼尔森分析技能安装脚本
# 版本: 2.0.0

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
OPENCLAW_SKILLS_DIR="$HOME/.openclaw/workspace/skills"

# 打印带颜色的消息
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

# 检查依赖
check_dependencies() {
    print_info "检查系统依赖..."
    
    # 检查Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js 未安装"
        echo "请安装 Node.js >= 16.0.0"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2)
    REQUIRED_NODE="16.0.0"
    if [ "$(printf '%s\n' "$REQUIRED_NODE" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_NODE" ]; then
        print_error "Node.js 版本过低: $NODE_VERSION，需要 >= $REQUIRED_NODE"
        exit 1
    fi
    print_success "Node.js 版本: $NODE_VERSION"
    
    # 检查npm
    if ! command -v npm &> /dev/null; then
        print_error "npm 未安装"
        exit 1
    fi
    print_success "npm 可用"
    
    # 检查OpenClaw
    if ! command -v openclaw &> /dev/null; then
        print_warning "OpenClaw CLI 未找到，技能可能无法自动注册"
    else
        print_success "OpenClaw CLI 可用"
    fi
}

# 安装技能依赖
install_dependencies() {
    print_info "安装技能依赖..."
    
    cd "$SKILL_DIR"
    
    # 检查canvas依赖
    if ! npm list canvas 2>/dev/null | grep -q canvas; then
        print_info "安装 canvas..."
        if ! npm install canvas@^2.11.2; then
            print_error "canvas 安装失败"
            print_info "尝试使用系统包管理器安装..."
            
            # 尝试不同的包管理器
            if command -v apt-get &> /dev/null; then
                sudo apt-get update
                sudo apt-get install -y libcairo2-dev libjpeg-dev libpango1.0-dev libgif-dev librsvg2-dev
            elif command -v yum &> /dev/null; then
                sudo yum install -y cairo-devel libjpeg-turbo-devel pango-devel giflib-devel librsvg2-devel
            elif command -v dnf &> /dev/null; then
                sudo dnf install -y cairo-devel libjpeg-turbo-devel pango-devel giflib-devel librsvg2-devel
            else
                print_warning "无法自动安装系统依赖，请手动安装:"
                echo "  Ubuntu/Debian: libcairo2-dev libjpeg-dev libpango1.0-dev libgif-dev librsvg2-dev"
                echo "  CentOS/RHEL: cairo-devel libjpeg-turbo-devel pango-devel giflib-devel librsvg2-devel"
                echo "  然后重新运行: npm install canvas@^2.11.2"
            fi
            
            # 重新尝试安装canvas
            if ! npm install canvas@^2.11.2; then
                print_error "canvas 安装仍然失败"
                exit 1
            fi
        fi
        print_success "canvas 安装成功"
    else
        print_success "canvas 已安装"
    fi
    
    # 安装其他依赖
    print_info "安装其他依赖..."
    if npm install; then
        print_success "依赖安装完成"
    else
        print_error "依赖安装失败"
        exit 1
    fi
}

# 复制技能文件
copy_skill_files() {
    print_info "复制技能文件..."
    
    # 创建技能目录
    TARGET_DIR="$OPENCLAW_SKILLS_DIR/$SKILL_NAME"
    
    if [ -d "$TARGET_DIR" ]; then
        print_warning "技能目录已存在: $TARGET_DIR"
        read -p "是否覆盖? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "安装取消"
            exit 0
        fi
        rm -rf "$TARGET_DIR"
    fi
    
    # 复制文件
    mkdir -p "$TARGET_DIR"
    cp -r "$SKILL_DIR"/* "$TARGET_DIR"/
    
    # 移除安装脚本本身
    rm -f "$TARGET_DIR/install.sh"
    
    print_success "技能文件复制到: $TARGET_DIR"
}

# 注册技能到OpenClaw
register_skill() {
    print_info "注册技能到OpenClaw..."
    
    if command -v openclaw &> /dev/null; then
        # 尝试使用OpenClaw CLI注册
        if openclaw skills install "$SKILL_DIR" --no-deps; then
            print_success "技能注册成功"
        else
            print_warning "OpenClaw CLI注册失败，尝试手动注册..."
            manual_register
        fi
    else
        print_warning "OpenClaw CLI未找到，使用手动注册"
        manual_register
    fi
}

# 手动注册
manual_register() {
    print_info "手动注册技能..."
    
    # 检查OpenClaw配置文件
    OPENCLAW_CONFIG="$HOME/.openclaw/openclaw.json"
    if [ -f "$OPENCLAW_CONFIG" ]; then
        # 备份原配置
        cp "$OPENCLAW_CONFIG" "$OPENCLAW_CONFIG.backup.$(date +%Y%m%d_%H%M%S)"
        
        # 添加技能配置
        if ! grep -q "$SKILL_NAME" "$OPENCLAW_CONFIG"; then
            # 这里可以添加JSON配置，但比较复杂
            print_warning "需要手动编辑OpenClaw配置添加技能"
            echo "请编辑: $OPENCLAW_CONFIG"
            echo "添加技能配置，参考: https://docs.openclaw.ai/skills/configuration"
        fi
    else
        print_warning "OpenClaw配置文件不存在: $OPENCLAW_CONFIG"
    fi
    
    print_info "手动注册步骤:"
    echo "1. 确保技能目录存在: $OPENCLAW_SKILLS_DIR/$SKILL_NAME"
    echo "2. 重启OpenClaw网关: openclaw gateway restart"
    echo "3. 验证技能加载: openclaw skills list"
}

# 测试技能
test_skill() {
    print_info "测试技能..."
    
    cd "$SKILL_DIR"
    
    # 运行技能测试
    if node index.js test; then
        print_success "技能测试通过"
    else
        print_warning "技能测试失败，但安装继续"
    fi
}

# 显示安装信息
show_installation_info() {
    print_success "🎉 UI尼尔森分析技能安装完成!"
    echo ""
    echo "📋 技能信息:"
    echo "  - 名称: $SKILL_NAME"
    echo "  - 版本: $SKILL_VERSION"
    echo "  - 目录: $OPENCLAW_SKILLS_DIR/$SKILL_NAME"
    echo ""
    echo "🚀 使用方法:"
    echo "  1. 上传UI图片到QQ"
    echo "  2. 发送触发词: 分析ui、标注分析、尼尔森分析等"
    echo "  3. 等待分析完成"
    echo "  4. 查看标注图片和分析报告"
    echo ""
    echo "🔧 配置选项:"
    echo "  - 编辑配置文件: $OPENCLAW_SKILLS_DIR/$SKILL_NAME/config.json"
    echo "  - 查看使用文档: $OPENCLAW_SKILLS_DIR/$SKILL_NAME/SKILL.md"
    echo ""
    echo "🔄 重启OpenClaw网关:"
    echo "  openclaw gateway restart"
    echo ""
    echo "📚 更多信息请查看技能文档"
}

# 主安装流程
main() {
    echo ""
    echo "========================================"
    echo "    UI尼尔森分析技能安装脚本 v$SKILL_VERSION"
    echo "========================================"
    echo ""
    
    # 检查是否以root运行
    if [ "$EUID" -eq 0 ]; then 
        print_warning "不建议以root用户运行，建议使用普通用户"
        read -p "是否继续? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
    
    # 执行安装步骤
    check_dependencies
    install_dependencies
    copy_skill_files
    test_skill
    register_skill
    show_installation_info
    
    echo ""
    print_success "安装完成！🎨"
}

# 运行主函数
main "$@"

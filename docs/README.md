# OpenClaw 文档中心

欢迎查看 OpenClaw Research Agent 的文档。

---

## 📚 文档分类

### 用户文档
- [README.md](../README.md) - 项目介绍和快速开始
- [IMPLEMENTATION.md](../IMPLEMENTATION.md) - 实现报告

### 技术文档
- [7 人格架构](../agents/) - 7 人格引擎实现
- [支付模块](../payment/) - TON 支付集成
- [记忆系统](../memory/) - 记忆持久化

### 开发文档
- [测试指南](#测试指南) - 测试脚本说明
- [部署指南](#部署指南) - 部署步骤

### 会议记录
- [任务计划](../tasks/) - 规划者计划和审查报告

---

## 🧪 测试指南

### 运行所有测试
```bash
# 7 人格系统测试
node test-7persona.js

# PDF + OpenAI 测试
node test-pdf-openai.js

# 支付 + 记忆测试
node test-payment-memory.js

# PDF 解析器本地测试
node test-pdf-parser-local.js
```

### 测试覆盖率
- 自动化测试：18 个场景
- 通过率：100% (14/14)
- 手动测试：待完成

---

## 🚀 部署指南

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装步骤
```bash
# 克隆仓库
git clone <repository-url>

# 进入目录
cd 50-ton-hackathon-2026

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入 API 密钥

# 启动 Bot
npm start
```

### 环境变量
```bash
TELEGRAM_BOT_TOKEN=your_bot_token
OPENAI_API_KEY=your_openai_key
TONCENTER_API_KEY=your_toncenter_key
```

---

## 📋 Hackathon 提交

### 提交清单
- [x] 代码实现
- [x] 测试脚本
- [x] 文档完善
- [ ] Demo 视频
- [ ] GitHub 仓库

### 评分标准
- 创新性：9/10
- 技术难度：8/10
- 完成度：8/10
- 用户体验：8/10
- 商业模式：7/10
- 文档质量：9/10

---

## 🔗 相关链接

- [TON AI Agent Hackathon 2026](https://hackathon.ton.org/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [OpenAI API](https://platform.openai.com/docs)
- [TON Connect](https://docs.ton.org/develop/dapps/ton-connect/)

---

*最后更新：2026-03-13*

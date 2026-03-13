# 🔒 安全指南

**最后更新:** 2026-03-13

---

## ⚠️ 重要警告

**本项目包含敏感信息！提交前必须脱敏！**

---

## 🚫 永远不要提交到 GitHub

```
.env                    # 真实 API 密钥
.env.local              # 本地配置
.env.backup             # 备份文件
*.log                   # 日志可能包含敏感信息
memory/long-term/       # 用户记忆数据
memory/sessions/        # 会话数据
test-*.log              # 测试日志
```

这些文件已在 `.gitignore` 中配置，但请始终在提交前检查 `git status`。

---

## ✅ 提交前检查清单

### 1. 删除敏感文件
```bash
# Windows
del .env
del *.log

# Linux/Mac
rm .env
rm *.log
```

### 2. 验证 Git 状态
```bash
git status
```

确保没有以下文件：
- ❌ `.env`
- ❌ `.env.local`
- ❌ `*.log`
- ❌ `memory/`

### 3. 检查密钥泄露
```bash
# 搜索可能的 API 密钥
grep -r "sk-proj" . --include="*.js" --include="*.md"
grep -r "sk-ant" . --include="*.js" --include="*.md"
grep -r "Bearer" . --include="*.js" --include="*.md"
```

---

## 🔑 密钥管理

### 本地开发
1. 复制模板：`copy .env.example .env`
2. 填写真实密钥
3. **永远不要提交 .env**

### 生产部署
- 使用平台的环境变量功能
- GitHub Secrets
- Vercel/Render 环境变量
- 不要硬编码在代码中

---

## 📁 文件分类

### 可以安全提交
- ✅ `.env.example` (模板)
- ✅ `README.md` (文档)
- ✅ `*.js` (源代码)
- ✅ `package.json` (依赖)
- ✅ `.gitignore` (规则)
- ✅ `docs/` (文档)
- ✅ `tests/` (测试代码)

### 绝对不能提交
- ❌ `.env` (真实密钥)
- ❌ `node_modules/` (依赖)
- ❌ `*.log` (日志)
- ❌ `memory/` (用户数据)
- ❌ `.env.local` (本地配置)

---

## 🛡️ 安全最佳实践

### 1. 使用环境变量
```javascript
// ✅ 正确
const apiKey = process.env.OPENAI_API_KEY;

// ❌ 错误
const apiKey = "sk-proj-xxxxx";
```

### 2. 提供示例文件
```bash
# .env.example
OPENAI_API_KEY=your_api_key_here
TELEGRAM_BOT_TOKEN=your_bot_token_here
```

### 3. 定期轮换密钥
- 每 3-6 个月更换 API 密钥
- 泄露后立即更换
- 使用不同环境的独立密钥

### 4. 最小权限原则
- 只授予必要的权限
- 使用受限的 API 密钥
- 设置使用限额

---

## 🔍 泄露检测

### 检查已提交的历史
```bash
# 搜索历史提交中的密钥
git log -p --all | grep -E "sk-[a-zA-Z0-9]{20,}"
```

### 如果已泄露
1. **立即删除密钥** (在 API 平台)
2. 生成新密钥
3. 更新本地配置
4. 如果已提交，重写 Git 历史或通知用户

---

## 📊 本项目安全状态

| 项目 | 状态 | 说明 |
|------|------|------|
| .gitignore | ✅ 配置 | 包含所有敏感文件 |
| .env.example | ✅ 脱敏 | 使用占位符 |
| 源代码 | ✅ 安全 | 无硬编码密钥 |
| 文档 | ✅ 安全 | 无真实密钥 |
| .env | ⚠️ 本地 | 包含真实密钥 (不提交) |

---

## 🚀 安全提交流程

```bash
# 1. 删除敏感文件
del .env

# 2. 检查状态
git status

# 3. 添加文件
git add .

# 4. 再次检查
git status

# 5. 提交
git commit -m "feat: your message"

# 6. 推送
git push origin main
```

---

## 📞 紧急联系

如果发现密钥泄露：
1. 立即在相应平台撤销密钥
2. 生成新密钥
3. 更新配置
4. 检查是否有未授权访问

---

*遵循本指南确保项目安全！*

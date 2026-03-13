# 🚀 OpenClaw Quick Start Guide

**Get started with OpenClaw Research Agent in 5 minutes!**

---

## ⚡ Quick Start (3 min)

### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/openclaw-research-agent.git
cd openclaw-research-agent
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
```bash
# Copy environment example
cp .env.example .env

# Edit .env file and fill in your API keys
# - TELEGRAM_BOT_TOKEN (from @BotFather)
# - OPENAI_API_KEY (from OpenAI Platform)
```

### 4. Start Bot
```bash
npm start
```

### 5. Test Bot
- Open Telegram
- Search for your bot (use the token from @BotFather)
- Send `/start`
- You should see a welcome message!

---

## 🧪 Running Tests

### Test 7-Persona System
```bash
node test-7persona.js
```

**Expected Output:**
```
[TEST] 7-Persona System
✓ Planner generates plan
✓ Executor executes task
✓ Critic reviews (score: 88/100)
✓ Learner updates memory
✓ Coordinator manages breaks
✓ Innovator proposes insights
✓ Metacognition monitors system
[SUCCESS] All personas working!
```

### Test PDF + OpenAI
```bash
node test-pdf-openai.js
```

**Expected Output:**
```
[TEST] PDF Parser + OpenAI
✓ PDF loaded
✓ Text extracted
✓ OpenAI analysis complete
[SUCCESS] PDF analysis working!
```

### Test Payment + Memory
```bash
node test-payment-memory.js
```

**Expected Output:**
```
[TEST] Payment + Memory
✓ Invoice created
✓ Payment verified
✓ Memory stored
✓ Memory retrieved
[SUCCESS] Payment and memory working!
```

---

## 🤖 Bot Commands

| Command | Description |
|---------|-------------|
| `/start` | Welcome message + features |
| `/help` | Help information |
| `/status` | System status |
| `/premium` | Premium features |
| `/memory` | Memory management |
| `/search <keyword>` | Search papers |

---

## 📦 Project Structure

```
50-ton-hackathon-2026/
├── agents/           # 7-Persona Engine
├── analyzer/         # PDF + OpenAI Analysis
├── payment/          # TON Payment
├── memory/           # Memory Persistence
├── utils/            # Utilities
├── tasks/            # Task Management
├── docs/             # Documentation
├── test-*.js         # Test Files
├── bot.js            # Main Bot
└── package.json      # Dependencies
```

---

## 🔧 Troubleshooting

### Bot doesn't respond
1. Check if bot token is correct in `.env`
2. Verify network connection
3. Check logs: `bot.log`

### PDF analysis fails
1. Check if OpenAI API key is correct
2. Verify network proxy settings
3. Check PDF file format (must be valid PDF)

### Payment doesn't work
1. Check TON network configuration
2. Verify API keys
3. Check invoice status

---

## 📚 Next Steps

- Read [README.md](README.md) for project overview
- Read [IMPLEMENTATION.md](IMPLEMENTATION.md) for technical details
- Read [DEMO-SCRIPT.md](DEMO-SCRIPT.md) for demo guide

---

*Happy researching! 🐾*

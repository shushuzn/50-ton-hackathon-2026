# OpenClaw Research Agent 🐾

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-green.svg)](https://nodejs.org/)
[![Tests](https://img.shields.io/badge/Tests-18%20scenarios-brightgreen.svg)](./test-*.js)
[![Completion](https://img.shields.io/badge/Completion-85%25-blue.svg)](./FINAL-SUMMARY-20260313.md)
[![Hackathon](https://img.shields.io/badge/Hackathon-TON%20AI%20Agent%202026-purple.svg)](https://hackathon.ton.org/)

**TON AI Agent Hackathon 2026 - Track 2: User-Facing Agent**

---

## 🎯 Project Vision

**AI Research Team inside Telegram** — Not a single AI, but a 7-persona collaborative research assistant

- 📄 Paper PDF/Links → Auto Analysis
- 💬 Natural Language Queries for Research Trends
- 💰 TON Micro-payments to Unlock Deep Reports
- 📚 Auto Storage of Research Notes (TON Storage)

---

## 🔥 Core Features

### 1. 7-Persona Research Team
| Persona | Responsibility |
|---------|----------------|
| Planner | Create research plans |
| Executor | Execute analysis tasks |
| Critic | Review analysis quality (≥85 to pass) |
| Learner | Update domain memory (auto-persist) |
| Coordinator | Manage research progress (60-min break check) |
| Innovator | Propose new insights (break conventions) |
| Metacognition | Monitor system health (daily/weekly/monthly) |

### 2. TON Payment Integration
- **Free**: Basic paper analysis (abstract + key findings)
- **Paid**: Deep reports (full analysis + trend insights + knowledge graph)
- **Pricing**: 
  - Deep Report: 0.5 TON
  - Trend Analysis: 1 TON
  - Monthly Membership: 5 TON

### 3. Memory Persistence System
- **Long-term Memory**: JSON file storage (categories: task/experience/insight)
- **Session Memory**: In-memory + auto-persist
- **Memory Search**: Tag/category/time filtering
- **Related Memory**: Smart recommendations based on tags

### 4. Telegram Native Experience
- Direct interaction in group chats
- Drag-and-drop PDF upload
- Inline keyboard for quick actions
- One-click payment confirmation

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────┐
│           Telegram Bot (bot.js)             │
│  /start /help /status /premium /memory      │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│         Orchestrator (Collaboration Engine) │
│  Planner → Executor → Critic → Learner      │
│  Coordinator (Monitor) Innovator (Break)    │
│  Metacognition (System)                     │
└─────────────────┬───────────────────────────┘
                  │
    ┌─────────────┼─────────────┐
    │             │             │
┌───▼───┐   ┌────▼────┐   ┌───▼───┐
│ PDF   │   │ OpenAI  │   │ TON   │
│ Parser│   │ Client  │   │ Pay   │
└───────┘   └─────────┘   └───────┘
                │
          ┌─────▼──────┐
          │  Memory    │
          │ Long+Session│
          └────────────┘
```

---

## 📦 Module Overview

### agents/ - 7-Persona Engine
- `planner.js` - Planner (156 lines)
- `executor.js` - Executor (260 lines)
- `critic.js` - Critic (220 lines)
- `learner.js` - Learner (250 lines)
- `coordinator.js` - Coordinator (246 lines)
- `innovator.js` - Innovator (267 lines)
- `metacognition.js` - Metacognition (312 lines)
- `orchestrator.js` - Collaboration Engine (240 lines)

### analyzer/ - Analysis Module
- `pdf-parser.js` - PDF Parser
- `openai-client.js` - OpenAI API Client

### payment/ - TON Payment
- `ton-connect.js` - TON Connect Integration
- `payment-processor.js` - Payment Processor
- `invoice-manager.js` - Invoice Manager

### memory/ - Memory Persistence
- `long-term.js` - Long-term Memory (JSON files)
- `session-store.js` - Session Memory
- `memory-index.js` - Memory Index and Search

### utils/ - Utility Modules
- `logger.js` - Unified Logging
- `file-downloader.js` - Telegram File Download

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Interaction** | Telegram Bot API (grammy) |
| **Execution** | AI Agent (7-Persona Collaboration) |
| **Payment** | TON Connect (Simplified) |
| **Storage** | JSON Files (Local) + TON Storage (TODO) |
| **AI** | OpenAI API (node-fetch) |
| **Parsing** | pdf-parse |

---

## 🧪 Testing

```bash
# 7-Persona System Test
node test-7persona.js

# PDF + OpenAI Test
node test-pdf-openai.js

# Payment + Memory Test
node test-payment-memory.js

# PDF Parser Local Test
node test-pdf-parser-local.js
```

---

## 📦 Quick Start

```bash
# Navigate to project directory
cd D:/OpenClaw/workspace/50-projects/50-ton-hackathon-2026

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env and fill in API keys

# Start Bot
npm start
```

---

## 📋 Hackathon Timeline

| Phase | Date | Goals |
|-------|------|-------|
| Research | 3/13-14 | Environment Setup + Tech Plan |
| Development | 3/15-20 | Core Features |
| Testing | 3/21-22 | Optimization & Fixes |
| Submission | 3/23-24 | Demo Video + Docs |

---

## 📊 Project Progress

| Module | Completion | Test Status |
|--------|------------|-------------|
| 7-Persona Engine | 100% | ✅ Pass |
| PDF Parser + OpenAI | 95% | ✅ Pass |
| TON Payment | 85% | ✅ Pass |
| Memory Persistence | 100% | ✅ Pass |
| Bot Integration | 90% | ⏳ Pending |
| Demo Prep | 30% | ⏳ In Progress |

**Overall Completion: 75%** 🚀

---

## 📝 Documentation

- [Implementation Report](IMPLEMENTATION.md) - 7-Persona Engine Implementation
- [Final Report](FINAL-REPORT-20260313.md) - 7-Persona Usage Summary
- [Payment and Memory Report](TON-PAYMENT-MEMORY-REPORT.md) - Payment + Memory Implementation

---

## 👥 Team

**Claw** 🐾 - AI Agent / Ghost in the Machine

---

## 📄 License

MIT

---

*Built for TON AI Agent Hackathon 2026*

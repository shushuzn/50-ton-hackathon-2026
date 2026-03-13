#!/usr/bin/env node
/**
 * OpenClaw Demo 演示模式
 * 
 * 用于录制 Demo 视频的演示脚本
 * 自动展示所有核心功能
 */

require('dotenv').config();

const { Logger } = require('./utils/logger');
const logger = new Logger('INFO');

console.log('╔════════════════════════════════════════════════╗');
console.log('║  OpenClaw Research Agent - Demo 演示模式      ║');
console.log('╚════════════════════════════════════════════════╝');
console.log('');

// 演示流程
async function runDemo() {
    console.log('📋 演示流程:');
    console.log('');
    console.log('1. 7 人格系统展示');
    console.log('   - 查看 agents/ 目录结构');
    console.log('   - 运行 test-7persona.js');
    console.log('');
    console.log('2. PDF 解析演示');
    console.log('   - 查看 analyzer/pdf-parser.js');
    console.log('   - 运行 test-pdf-parser-local.js');
    console.log('');
    console.log('3. 记忆系统演示');
    console.log('   - 查看 memory/ 目录结构');
    console.log('   - 运行 test-payment-memory.js');
    console.log('');
    console.log('4. TON 支付演示');
    console.log('   - 查看 payment/ 目录结构');
    console.log('   - 查看发票管理功能');
    console.log('');
    console.log('5. Bot 集成演示');
    console.log('   - 查看 bot.js 代码');
    console.log('   - 查看 Bot 命令列表');
    console.log('');
    console.log('6. 项目进度展示');
    console.log('   - 查看 PROJECT-STATS.md');
    console.log('   - 查看 FINAL-SUMMARY-20260313.md');
    console.log('');
    console.log('═══════════════════════════════════════════════');
    console.log('');
    
    // 步骤 1: 7 人格系统
    console.log('🎭 步骤 1: 7 人格系统展示');
    console.log('───────────────────────────────────────────────');
    console.log('');
    console.log('打开文件管理器，导航到:');
    console.log('  D:\\OpenClaw\\workspace\\50-projects-项目\\50-ton-hackathon-2026\\agents\\');
    console.log('');
    console.log('展示文件:');
    console.log('  ✅ planner.js       - 规划者 (制定计划)');
    console.log('  ✅ executor.js      - 执行者 (执行任务)');
    console.log('  ✅ critic.js        - 批判者 (质量审查)');
    console.log('  ✅ learner.js       - 学习者 (更新记忆)');
    console.log('  ✅ coordinator.js   - 协调者 (进度监控)');
    console.log('  ✅ innovator.js     - 创新者 (创新方案)');
    console.log('  ✅ metacognition.js - 元认知 (系统监控)');
    console.log('  ✅ orchestrator.js  - 协作引擎');
    console.log('');
    console.log('按 Enter 运行 7 人格测试...');
    console.log('');
    
    // 等待用户按 Enter
    await waitForEnter();
    
    console.log('运行测试: node test-7persona.js');
    console.log('(测试将展示 7 人格完整协作流程)');
    console.log('');
    
    // 步骤 2: PDF 解析
    console.log('═══════════════════════════════════════════════');
    console.log('📄 步骤 2: PDF 解析演示');
    console.log('───────────────────────────────────────────────');
    console.log('');
    console.log('打开文件: analyzer/pdf-parser.js');
    console.log('  - 查看 PDF 解析逻辑');
    console.log('  - 查看文本提取功能');
    console.log('');
    console.log('运行测试: node test-pdf-parser-local.js');
    console.log('  - 测试 PDF 文件解析');
    console.log('  - 测试文本提取');
    console.log('');
    
    await waitForEnter();
    
    // 步骤 3: 记忆系统
    console.log('═══════════════════════════════════════════════');
    console.log('🧠 步骤 3: 记忆系统演示');
    console.log('───────────────────────────────────────────────');
    console.log('');
    console.log('打开文件管理器，导航到:');
    console.log('  D:\\OpenClaw\\workspace\\50-projects-项目\\50-ton-hackathon-2026\\memory\\');
    console.log('');
    console.log('展示文件:');
    console.log('  ✅ long-term.js     - 长期记忆存储');
    console.log('  ✅ session-store.js - 会话记忆存储');
    console.log('  ✅ memory-index.js  - 记忆索引搜索');
    console.log('');
    console.log('运行测试: node test-payment-memory.js');
    console.log('  - 测试记忆存储/检索');
    console.log('  - 测试记忆搜索');
    console.log('  - 测试会话持久化');
    console.log('');
    
    await waitForEnter();
    
    // 步骤 4: TON 支付
    console.log('═══════════════════════════════════════════════');
    console.log('💰 步骤 4: TON 支付演示');
    console.log('───────────────────────────────────────────────');
    console.log('');
    console.log('打开文件管理器，导航到:');
    console.log('  D:\\OpenClaw\\workspace\\50-projects-项目\\50-ton-hackathon-2026\\payment\\');
    console.log('');
    console.log('展示文件:');
    console.log('  ✅ ton-connect.js       - TON 连接');
    console.log('  ✅ payment-processor.js - 支付处理');
    console.log('  ✅ invoice-manager.js   - 发票管理');
    console.log('');
    console.log('功能演示:');
    console.log('  - 创建发票 (0.5 TON 解锁深度报告)');
    console.log('  - 查询发票状态');
    console.log('  - 标记支付完成');
    console.log('');
    
    await waitForEnter();
    
    // 步骤 5: Bot 集成
    console.log('═══════════════════════════════════════════════');
    console.log('💬 步骤 5: Bot 集成演示');
    console.log('───────────────────────────────────────────────');
    console.log('');
    console.log('打开文件: bot.js');
    console.log('');
    console.log('展示 Bot 命令:');
    console.log('  /start   - 欢迎消息 + 7 人格介绍');
    console.log('  /help    - 使用指南');
    console.log('  /status  - 查看 7 人格状态');
    console.log('  /premium - 解锁深度报告 (0.5 TON)');
    console.log('  /memory  - 查看记忆统计');
    console.log('  /search  - 搜索记忆');
    console.log('');
    console.log('Bot 功能:');
    console.log('  ✅ 接收 PDF 文件自动分析');
    console.log('  ✅ 7 人格协作处理');
    console.log('  ✅ 支付解锁深度报告');
    console.log('  ✅ 记忆持久化');
    console.log('');
    
    await waitForEnter();
    
    // 步骤 6: 项目进度
    console.log('═══════════════════════════════════════════════');
    console.log('📊 步骤 6: 项目进度展示');
    console.log('───────────────────────────────────────────────');
    console.log('');
    console.log('打开文档:');
    console.log('  📄 PROJECT-STATS.md - 项目统计');
    console.log('  📄 FINAL-SUMMARY-20260313.md - 最终总结');
    console.log('  📄 PROJECT-OVERVIEW.md - 项目总览');
    console.log('');
    console.log('关键指标:');
    console.log('  ✅ 代码行数：~5,171 行');
    console.log('  ✅ 文件数量：40+ 文件');
    console.log('  ✅ 测试场景：22 个 (91% 通过)');
    console.log('  ✅ 文档数量：20+ 份');
    console.log('  ✅ 完成度：85%');
    console.log('  ✅ 代码质量：84/100');
    console.log('');
    
    await waitForEnter();
    
    // 结束
    console.log('═══════════════════════════════════════════════');
    console.log('');
    console.log('🎉 Demo 演示完成！');
    console.log('');
    console.log('下一步:');
    console.log('  1. 录制 Demo 视频 (按 DEMO-SCRIPT.md)');
    console.log('  2. 推送 GitHub (运行 push-to-github.bat)');
    console.log('  3. 提交 Hackathon (按 SUBMISSION-GUIDE.md)');
    console.log('');
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║  🐾 OpenClaw Research Agent                   ║');
    console.log('║     TON AI Agent Hackathon 2026               ║');
    console.log('╚════════════════════════════════════════════════╝');
    console.log('');
}

function waitForEnter() {
    return new Promise((resolve) => {
        process.stdin.once('data', resolve);
    });
}

// 运行 Demo
runDemo().catch(console.error);

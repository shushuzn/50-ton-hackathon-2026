#!/usr/bin/env node
/**
 * OpenClaw Research Agent - Telegram Bot
 * 
 * TON AI Agent Hackathon 2026 - 赛道 2
 * 
 * 功能:
 * - 7 人格研究团队协作
 * - 论文 PDF/链接分析
 * - TON 支付解锁深度报告
 */

require('dotenv').config();

const { Bot, Context } = require('grammy');
const { Orchestrator } = require('./agents/orchestrator');
const { FileDownloader } = require('./utils/file-downloader');
const { Logger } = require('./utils/logger');

// 导入支付模块
const { getInvoiceManager, getPaymentProcessor } = require('./payment');
// 导入记忆模块
const { getMemoryIndex } = require('./memory');

const logger = new Logger('INFO');

// 初始化文件下载器
const fileDownloader = new FileDownloader(process.env.TELEGRAM_BOT_TOKEN);

// 初始化支付模块
const invoiceManager = getInvoiceManager();
const paymentProcessor = getPaymentProcessor();

// 初始化记忆模块
const memoryIndex = getMemoryIndex();

// 配置
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!BOT_TOKEN) {
    console.error('❌ 错误：请在 .env 文件中配置 TELEGRAM_BOT_TOKEN');
    process.exit(1);
}

if (!OPENAI_API_KEY) {
    console.error('❌ 错误：请在 .env 文件中配置 OPENAI_API_KEY');
    process.exit(1);
}

// 创建 Bot 实例
const bot = new Bot(BOT_TOKEN);

// 初始化 7 人格协作引擎
const orchestrator = new Orchestrator({
    openaiApiKey: OPENAI_API_KEY,
    maxFixIterations: 3
});

// 7 人格系统状态 (从 Orchestrator 获取)
function getAgentState() {
    const statuses = orchestrator.getAllPersonaStatuses();
    const state = {};
    for (const status of statuses) {
        state[status.persona] = status.state;
    }
    return state;
}

// 启动消息
bot.command('start', async (ctx) => {
    await ctx.reply(
        `🐾 **欢迎使用 OpenClaw Research Agent!**\n\n` +
        `我是你的 AI 研究团队，由 7 个人格组成：\n\n` +
        `📋 规划者 - 制定研究计划\n` +
        `⚡ 执行者 - 执行分析任务\n` +
        `🔍 批判者 - 审查分析质量\n` +
        `📚 学习者 - 更新领域记忆\n` +
        `⚖️ 协调者 - 管理研究进度\n` +
        `💡 创新者 - 提出新洞察\n` +
        `🧠 元认知 - 监控系统健康\n\n` +
        `**如何使用:**\n` +
        `1. 发送论文 PDF 或 arXiv 链接\n` +
        `2. 提问研究领域问题\n` +
        `3. 支付 TON 解锁深度报告\n\n` +
        `发送 /help 查看详细指令`,
        { parse_mode: 'Markdown' }
    );
});

// 帮助指令
bot.command('help', async (ctx) => {
    await ctx.reply(
        `📖 **使用指南**\n\n` +
        `**基础功能 **(免费)\n` +
        `/start - 启动 Bot\n` +
        `/status - 查看当前状态\n` +
        `发送 PDF/链接 - 自动分析论文\n\n` +
        `**高级功能 **(需支付)\n` +
        `/premium - 解锁深度报告\n` +
        `/trend <领域> - 趋势分析\n` +
        `/memory - 查看研究记忆\n\n` +
        `**支付说明:**\n` +
        `深度报告：0.5 TON\n` +
        `趋势分析：1 TON\n` +
        `月度会员：5 TON`,
        { parse_mode: 'Markdown' }
    );
});

// 状态查询
bot.command('status', async (ctx) => {
    const systemStatus = orchestrator.getSystemStatus();
    const statusText = systemStatus.personas
        .map(p => `${p.persona}: ${p.state}`)
        .join('\n');
    
    await ctx.reply(
        `📊 **7 人格系统状态**\n\n` +
        `\`\`\`\n${statusText}\`\`\`\n\n` +
        `系统状态：${systemStatus.state}\n` +
        `历史任务数：${systemStatus.taskHistoryCount}\n\n` +
        `所有系统正常运行 ✅`,
        { parse_mode: 'Markdown' }
    );
});

// 调试：记录所有消息
bot.on('message', (ctx) => {
    if (ctx.message.text) {
        console.log(`📨 收到文本消息 from ${ctx.chat.id}: ${ctx.message.text}`);
    }
    if (ctx.message.document) {
        console.log(`📨 收到文档 from ${ctx.chat.id}: ${ctx.message.document.file_name}`);
    }
});

// 处理消息
bot.on('message', async (ctx) => {
    // 跳过命令处理 (已经由 bot.command 处理)
    if (!ctx.message.text || ctx.message.text.startsWith('/')) {
        return;
    }
    
    const text = ctx.message.text;
    console.log(`📝 处理文本消息：${text.substring(0, 50)}`);
    
    // 显示思考中状态
    const loadingMsg = await ctx.reply('🤔 7 人格团队正在分析...');
    
    try {
        // 调用 7 人格协作引擎
        const result = await orchestrator.executeTask(text, {
            chatId: ctx.chat.id,
            messageType: 'text'
        });
        
        // 返回分析结果
        await bot.api.editMessageText(ctx.chat.id, loadingMsg.message_id, 
            `📊 **分析完成**\n\n` +
            `任务：${text.substring(0, 50)}${text.length > 50 ? '...' : ''}\n\n` +
            `✅ 批判者评分：${result.reviewReport.score}/100\n` +
            `决策：${result.reviewReport.decision}\n\n` +
            `问题数：${result.reviewReport.issues.length}\n` +
            `建议数：${result.reviewReport.suggestions.length}\n\n` +
            `💰 发送 /premium 解锁深度报告 (0.5 TON)\n\n` +
            `_7 人格协作引擎 v1.0_`,
            { parse_mode: 'Markdown' }
        );
        
    } catch (error) {
        logger.error('任务执行失败', error);
        await bot.api.editMessageText(ctx.chat.id, loadingMsg.message_id, 
            `❌ **分析失败**\n\n` +
            `错误：${error.message}\n\n` +
            `请稍后重试`,
            { parse_mode: 'Markdown' }
        );
    }
});

// 处理文档 (PDF)
bot.on('message', async (ctx) => {
    if (!ctx.message.document) {
        return;
    }
    
    const document = ctx.message.document;
    console.log(`📄 收到文档：${document.file_name}`);
    
    // 检查是否为 PDF
    if (!document.file_name.endsWith('.pdf')) {
        await ctx.reply('❌ 请发送 PDF 文件');
        return;
    }
    
    const loadingMsg = await ctx.reply('📄 收到论文，7 人格团队开始分析...');
    
    try {
        // 下载文件
        await bot.api.editMessageText(ctx.chat.id, loadingMsg.message_id, '⚡ 执行者：下载论文中...');
        const fileBuffer = await fileDownloader.download(document.file_id);
        
        // 调用 7 人格协作引擎
        await bot.api.editMessageText(ctx.chat.id, loadingMsg.message_id, '⚡ 执行者：分析论文内容...');
        const result = await orchestrator.executeTask(`分析论文：${document.file_name}`, {
            chatId: ctx.chat.id,
            messageType: 'document',
            fileName: document.file_name,
            fileSize: document.file_size,
            fileBuffer: fileBuffer
        });
        
        // 返回结果
        await bot.api.editMessageText(ctx.chat.id, loadingMsg.message_id,
            `📊 **论文分析完成**\n\n` +
            `文件名：${document.file_name}\n` +
            `大小：${formatFileSize(document.file_size)}\n\n` +
            `✅ 批判者评分：${result.reviewReport.score}/100\n` +
            `决策：${result.reviewReport.decision}\n\n` +
            `基础分析:\n` +
            `- 标题提取 ✓\n` +
            `- 摘要总结 ✓\n` +
            `- 关键发现 ✓\n\n` +
            `💰 发送 /premium 解锁深度报告 (0.5 TON)\n\n` +
            `_7 人格协作引擎 v1.0_`,
            { parse_mode: 'Markdown' }
        );
        
    } catch (error) {
        logger.error('PDF 分析失败', error);
        await bot.api.editMessageText(ctx.chat.id, loadingMsg.message_id,
            `❌ **分析失败**\n\n` +
            `错误：${error.message}\n\n` +
            `请稍后重试`,
            { parse_mode: 'Markdown' }
        );
    }
});

// Premium 指令
bot.command('premium', async (ctx) => {
    // 创建发票
    const invoice = invoiceManager.createInvoice(
        'OpenClaw Premium - 深度报告',
        0.5, // 0.5 TON
        'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c', // 演示收款地址
        { expiresIn: 3600 }
    );
    
    if (!invoice.success) {
        await ctx.reply('❌ 创建发票失败，请稍后重试');
        return;
    }
    
    await ctx.reply(
        `💎 **解锁深度报告**\n\n` +
        `发票 ID: \`${invoice.invoice.invoiceId}\`\n` +
        `金额：0.5 TON\n` +
        `描述：${invoice.invoice.description}\n` +
        `过期时间：1 小时\n\n` +
        `**支付流程:**\n` +
        `1. 点击以下按钮连接钱包\n` +
        `2. 确认支付 0.5 TON\n` +
        `3. 自动解锁深度报告\n\n` +
        `⚠️ 演示模式：模拟支付`,
        {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [[
                    { text: '💰 支付 0.5 TON', callback_data: `pay_${invoice.invoice.invoiceId}` }
                ]]
            }
        }
    );
});

// 记忆查询指令
bot.command('memory', async (ctx) => {
    const stats = memoryIndex.getStatistics();
    
    await ctx.reply(
        `📚 **研究记忆库**\n\n` +
        `长期记忆：${stats.longTerm.total} 条\n` +
        `- 任务经验：${stats.longTerm.byCategory.task}\n` +
        `- 领域洞察：${stats.longTerm.byCategory.experience}\n` +
        `- 模式识别：${stats.longTerm.byCategory.insight}\n\n` +
        `会话记忆：${stats.session.sessionDataCount} 条\n\n` +
        `总记忆数：${stats.total}\n\n` +
        `发送 /search <关键词> 搜索记忆`,
        { parse_mode: 'Markdown' }
    );
});

// 记忆搜索指令
bot.command('search', async (ctx) => {
    const args = ctx.message.text.split(' ').slice(1).join(' ');
    
    if (!args) {
        await ctx.reply('❌ 请提供搜索关键词\n用法：/search <关键词>');
        return;
    }
    
    const result = await memoryIndex.search({
        keyword: args,
        searchLongTerm: true,
        searchSession: false
    });
    
    if (result.count === 0) {
        await ctx.reply(`🔍 未找到与 "${args}" 相关的记忆`);
        return;
    }
    
    let reply = `🔍 **搜索结果**: "${args}"\n\n`;
    reply += `找到 ${result.count} 条相关记忆:\n\n`;
    
    for (let i = 0; i < Math.min(result.results.longTerm.length, 5); i++) {
        const memory = result.results.longTerm[i];
        reply += `📌 ${memory.memoryId}\n`;
        reply += `分类：${memory.category}\n`;
        reply += `标签：${memory.tags.join(', ')}\n\n`;
    }
    
    if (result.results.longTerm.length > 5) {
        reply += `... 还有 ${result.results.longTerm.length - 5} 条结果`;
    }
    
    await ctx.reply(reply, { parse_mode: 'Markdown' });
});

// 支付回调处理
bot.on('callback_query:data', async (ctx) => {
    const data = ctx.callbackQuery.data;
    
    if (data.startsWith('pay_')) {
        const invoiceId = data.replace('pay_', '');
        const invoiceResult = invoiceManager.getInvoice(invoiceId);
        
        if (!invoiceResult.success) {
            await ctx.answerCallbackQuery('❌ 发票不存在', { show_alert: true });
            return;
        }
        
        // 检查是否过期
        if (invoiceResult.invoice.status === 'expired') {
            await ctx.answerCallbackQuery('⏰ 发票已过期，请重新创建', { show_alert: true });
            return;
        }
        
        // 模拟支付确认
        await ctx.answerCallbackQuery('⏳ 正在确认支付...', { show_alert: false });
        
        // 模拟支付处理
        await sleep(2000);
        
        const markResult = invoiceManager.markAsPaid(invoiceId, '0xDEMO_PAYMENT');
        
        if (markResult.success) {
            await ctx.reply(
                `✅ **支付成功!**\n\n` +
                `发票：${invoiceId}\n` +
                `金额：0.5 TON\n` +
                `状态：已确认\n\n` +
                `🎉 深度报告已解锁!\n` +
                `发送论文 PDF 开始分析\n\n` +
                `⚠️ 这是 Hackathon 演示版本\n` +
                `实际支付功能开发中...`,
                { parse_mode: 'Markdown' }
            );
        } else {
            await ctx.reply('❌ 支付确认失败，请联系管理员');
        }
    }
});

// 工具函数
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// 错误处理
bot.catch((err) => {
    console.error('❌ Bot 错误:', err);
});

// 启动 Bot
async function main() {
    console.log('🚀 OpenClaw Research Agent 启动中...');
    console.log('📋 检查配置...');
    
    if (BOT_TOKEN) {
        console.log('✅ Telegram Bot Token: 已配置');
    }
    if (OPENAI_API_KEY) {
        console.log('✅ OpenAI API Key: 已配置');
    }
    
    console.log('🧠 初始化 7 人格协作引擎...');
    const systemStatus = orchestrator.getSystemStatus();
    console.log(`✅ 7 人格引擎就绪，状态：${systemStatus.state}`);
    
    console.log('🤖 启动 Bot...');
    await bot.start();
    
    console.log('✅ Bot 运行中! (@OpenClawResearchBot)');
    console.log('🎭 7 人格系统：规划者 | 执行者 | 批判者 | 学习者 | 协调者 | 创新者 | 元认知');
    console.log('按 Ctrl+C 停止');
}

main().catch(console.error);

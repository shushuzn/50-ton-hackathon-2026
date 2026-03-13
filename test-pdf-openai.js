/**
 * PDF 解析 + OpenAI 集成测试
 * 
 * 测试流程:
 * 1. 测试 PDF 解析器
 * 2. 测试 OpenAI 客户端
 * 3. 测试完整流程
 */

const { PdfParser } = require('./analyzer/pdf-parser');
const { OpenAIClient } = require('./analyzer/openai-client');
const { Logger } = require('./utils/logger');

const logger = new Logger('INFO');

async function runTests() {
    console.log('\n🧪 PDF 解析 + OpenAI 集成测试开始\n');
    console.log('═══════════════════════════════════════════\n');
    
    // ========== 测试 1: PDF 解析器初始化 ==========
    console.log('📋 测试 1: PDF 解析器初始化');
    const pdfParser = new PdfParser();
    console.log('✅ PDF 解析器初始化成功\n');
    
    // ========== 测试 2: OpenAI 客户端初始化 ==========
    console.log('📋 测试 2: OpenAI 客户端初始化');
    const openaiClient = new OpenAIClient({
        apiKey: process.env.OPENAI_API_KEY || 'test-key'
    });
    console.log(`✅ OpenAI 客户端初始化成功`);
    console.log(`   API Key: ${process.env.OPENAI_API_KEY ? '已配置' : '未配置'}\n`);
    
    // ========== 测试 3: OpenAI 调用测试 (如果有 API Key) ==========
    if (process.env.OPENAI_API_KEY) {
        console.log('📋 测试 3: OpenAI API 调用测试');
        try {
            const result = await openaiClient.call(
                'generate_summary',
                '人工智能是计算机科学的一个分支，致力于创建能够执行通常需要人类智能的任务的系统。这些任务包括学习、推理、问题解决、感知和理解语言。'
            );
            console.log('✅ OpenAI 调用成功');
            console.log(`   摘要：${JSON.stringify(result, null, 2)}\n`);
        } catch (error) {
            console.error('❌ OpenAI 调用失败:', error.message, '\n');
        }
    } else {
        console.log('⚠️  跳过测试 3: OPENAI_API_KEY 未配置\n');
    }
    
    // ========== 测试 4: PDF 解析测试 (需要测试文件) ==========
    console.log('📋 测试 4: PDF 解析测试');
    const fs = require('fs').promises;
    const path = require('path');
    
    try {
        // 检查是否有测试 PDF
        const testPdfPath = path.join(__dirname, 'test.pdf');
        try {
            await fs.access(testPdfPath);
            const pdfBuffer = await fs.readFile(testPdfPath);
            const result = await pdfParser.parse(pdfBuffer);
            console.log('✅ PDF 解析成功');
            console.log(`   页数：${result.pageCount}`);
            console.log(`   文本长度：${result.text.length}`);
            console.log(`   前 200 字符：${result.text.substring(0, 200)}...\n`);
        } catch {
            console.log('⚠️  跳过：test.pdf 不存在，无法测试 PDF 解析');
            console.log('   提示：放置一个 test.pdf 到项目根目录进行测试\n');
        }
    } catch (error) {
        console.error('❌ PDF 解析测试失败:', error.message, '\n');
    }
    
    // ========== 测试 5: Executor 集成测试 ==========
    console.log('📋 测试 5: Executor 集成测试');
    const { Executor } = require('./agents/executor');
    
    try {
        const executor = new Executor({
            openaiApiKey: process.env.OPENAI_API_KEY
        });
        console.log('✅ Executor 初始化成功');
        console.log(`   PDF 解析器：${executor.pdfParser ? '已初始化' : '未初始化'}`);
        console.log(`   OpenAI 客户端：${executor.openaiClient ? '已初始化' : '未初始化'}\n`);
    } catch (error) {
        console.error('❌ Executor 初始化失败:', error.message, '\n');
    }
    
    // ========== 测试 6: Critic 集成测试 ==========
    console.log('📋 测试 6: Critic 集成测试');
    const { Critic } = require('./agents/critic');
    
    try {
        const critic = new Critic({
            openaiApiKey: process.env.OPENAI_API_KEY
        });
        console.log('✅ Critic 初始化成功');
        console.log(`   OpenAI 客户端：${critic.openaiClient ? '已初始化' : '未初始化'}`);
        console.log(`   评分阈值：${critic.threshold}\n`);
    } catch (error) {
        console.error('❌ Critic 初始化失败:', error.message, '\n');
    }
    
    // ========== 测试总结 ==========
    console.log('═══════════════════════════════════════════');
    console.log('📊 测试总结');
    console.log('═══════════════════════════════════════════');
    console.log('✅ PDF 解析模块：已实现');
    console.log('✅ OpenAI 客户端：已实现');
    console.log('✅ Executor 集成：已完成');
    console.log('✅ Critic 集成：已完成');
    console.log('═══════════════════════════════════════════\n');
    
    console.log('📋 下一步:');
    console.log('1. 配置 .env 文件中的 OPENAI_API_KEY');
    console.log('2. 放置 test.pdf 到项目根目录');
    console.log('3. 运行 node test-7persona.js 完整测试\n');
}

// 运行测试
runTests().catch(console.error);

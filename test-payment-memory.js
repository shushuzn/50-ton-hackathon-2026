/**
 * TON 支付 + 记忆持久化测试
 */

const { getTONConnect, getPaymentProcessor, getInvoiceManager } = require('./payment');
const { getLongTermMemory, getSessionStore, getMemoryIndex } = require('./memory');
const { Logger } = require('./utils/logger');
const logger = new Logger('INFO');

async function testPayment() {
    logger.info('=== TON 支付测试 ===', 'test');
    
    // 测试发票管理器
    const invoiceManager = getInvoiceManager();
    
    console.log('\n1. 创建发票测试');
    const invoiceResult = invoiceManager.createInvoice(
        'OpenClaw Premium Access',
        10, // 10 TON
        'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c', // 测试地址
        { expiresIn: 3600 }
    );
    console.log('发票创建:', invoiceResult.success ? '✅' : '❌');
    if (invoiceResult.success) {
        console.log('  - 发票 ID:', invoiceResult.invoice.invoiceId);
        console.log('  - 金额:', invoiceResult.invoice.amount, 'TON');
        console.log('  - 状态:', invoiceResult.invoice.status);
    }
    
    console.log('\n2. 获取发票信息测试');
    const invoiceInfo = invoiceManager.getInvoice(invoiceResult.invoice.invoiceId);
    console.log('发票查询:', invoiceInfo.success ? '✅' : '❌');
    
    console.log('\n3. 发票统计测试');
    const stats = invoiceManager.getStatistics();
    console.log('统计信息:', stats);
    
    console.log('\n4. 标记发票为已支付测试');
    const markResult = invoiceManager.markAsPaid(
        invoiceResult.invoice.invoiceId,
        '0x1234567890ABCDEF'
    );
    console.log('标记支付:', markResult.success ? '✅' : '❌');
    
    console.log('\n5. 支付历史测试');
    const paymentProcessor = getPaymentProcessor();
    const history = paymentProcessor.getPaymentHistory(5);
    console.log('支付历史:', history.length, '条记录');
    
    logger.info('TON 支付测试完成', 'test');
}

async function testMemory() {
    logger.info('=== 记忆持久化测试 ===', 'test');
    
    // 测试长期记忆
    const longTermMemory = getLongTermMemory();
    
    console.log('\n1. 存储长期记忆测试');
    const storeResult = await longTermMemory.store('experience', {
        title: 'TON 支付集成经验',
        content: '成功实现 TON Connect 支付模块',
        lessons: ['模块化设计', '错误处理重要']
    }, {
        tags: ['payment', 'ton', 'integration'],
        source: 'test'
    });
    console.log('记忆存储:', storeResult.success ? '✅' : '❌');
    if (storeResult.success) {
        console.log('  - 记忆 ID:', storeResult.memoryId);
    }
    
    console.log('\n2. 检索记忆测试');
    const retrieveResult = await longTermMemory.retrieve(storeResult.memoryId);
    console.log('记忆检索:', retrieveResult.success ? '✅' : '❌');
    if (retrieveResult.success) {
        console.log('  - 标题:', retrieveResult.memory.data.title);
    }
    
    console.log('\n3. 搜索记忆测试');
    const searchResult = await longTermMemory.search({
        category: 'experience',
        tags: ['payment']
    });
    console.log('记忆搜索:', searchResult.success ? '✅' : '❌');
    console.log('  - 结果数量:', searchResult.count);
    
    console.log('\n4. 记忆统计测试');
    const memoryStats = longTermMemory.getStatistics();
    console.log('记忆统计:', memoryStats);
    
    // 测试会话存储
    const sessionStore = getSessionStore();
    
    console.log('\n5. 会话启动测试');
    const sessionResult = sessionStore.startSession();
    console.log('会话启动:', sessionResult.success ? '✅' : '❌');
    console.log('  - 会话 ID:', sessionResult.sessionId);
    
    console.log('\n6. 会话数据存储测试');
    sessionStore.set('test_key', { value: 'test_value' });
    const getData = sessionStore.get('test_key');
    console.log('会话数据:', getData.success ? '✅' : '❌');
    
    console.log('\n7. 会话持久化测试');
    const persistResult = sessionStore.persist();
    console.log('会话持久化:', persistResult.success ? '✅' : '❌');
    
    // 测试记忆索引
    const memoryIndex = getMemoryIndex();
    
    console.log('\n8. 记忆索引搜索测试');
    const indexSearch = await memoryIndex.search({
        keyword: 'payment',
        searchLongTerm: true,
        searchSession: true
    });
    console.log('索引搜索:', indexSearch.success ? '✅' : '❌');
    console.log('  - 总结果:', indexSearch.total);
    
    console.log('\n9. 记忆索引统计测试');
    const indexStats = memoryIndex.getStatistics();
    console.log('索引统计:', indexStats);
    
    logger.info('记忆持久化测试完成', 'test');
}

async function main() {
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║  TON 支付 + 记忆持久化测试                     ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    
    try {
        // 测试 TON 支付
        await testPayment();
        
        // 测试记忆持久化
        await testMemory();
        
        console.log('\n╔════════════════════════════════════════════════╗');
        console.log('║  ✅ 所有测试完成！                             ║');
        console.log('╚════════════════════════════════════════════════╝\n');
        
    } catch (error) {
        console.error('\n❌ 测试失败:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// 运行测试
if (require.main === module) {
    main();
}

module.exports = { testPayment, testMemory, main };

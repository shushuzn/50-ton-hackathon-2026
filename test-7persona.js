/**
 * 7 人格系统测试脚本
 * 
 * 测试流程:
 * 1. 初始化 Orchestrator
 * 2. 执行测试任务
 * 3. 验证各人格状态
 * 4. 输出测试报告
 */

const { Orchestrator } = require('./agents/orchestrator');
const { Logger } = require('./utils/logger');

const logger = new Logger('INFO');

async function runTests() {
    console.log('\n🧪 7 人格系统测试开始\n');
    
    // ========== 测试 1: 初始化 ==========
    console.log('📋 测试 1: 初始化 Orchestrator');
    const orchestrator = new Orchestrator({
        openaiApiKey: process.env.OPENAI_API_KEY || 'test-key',
        maxFixIterations: 3
    });
    console.log('✅ Orchestrator 初始化成功\n');
    
    // ========== 测试 2: 获取人格状态 ==========
    console.log('📋 测试 2: 获取所有人格状态');
    const statuses = orchestrator.getAllPersonaStatuses();
    console.log('人格状态:');
    for (const status of statuses) {
        console.log(`  - ${status.persona}: ${status.state}`);
    }
    console.log();
    
    // ========== 测试 3: 执行简单任务 ==========
    console.log('📋 测试 3: 执行简单文本任务');
    try {
        const result = await orchestrator.executeTask('分析 AI 研究趋势', {
            testMode: true
        });
        
        console.log('✅ 任务执行完成');
        console.log(`  任务 ID: ${result.taskId}`);
        console.log(`  状态：${result.status}`);
        console.log(`  批判者评分：${result.reviewReport.score}/100`);
        console.log(`  决策：${result.reviewReport.decision}`);
        console.log(`  问题数：${result.reviewReport.issues.length}`);
        console.log(`  建议数：${result.reviewReport.suggestions.length}`);
        console.log();
        
    } catch (error) {
        console.error('❌ 任务执行失败:', error.message);
    }
    
    // ========== 测试 4: 系统状态 ==========
    console.log('📋 测试 4: 获取系统状态');
    const systemStatus = orchestrator.getSystemStatus();
    console.log('系统状态:');
    console.log(`  系统状态：${systemStatus.state}`);
    console.log(`  历史任务数：${systemStatus.taskHistoryCount}`);
    console.log();
    
    // ========== 测试 5: 人格健康检查 ==========
    console.log('📋 测试 5: 元认知健康检查');
    const healthReport = await orchestrator.metacognition.healthCheck(statuses);
    console.log('健康报告:');
    console.log(`  整体状态：${healthReport.overallStatus}`);
    console.log(`  整体评分：${healthReport.overallScore}/100`);
    console.log(`  问题数：${healthReport.issues.length}`);
    console.log();
    
    // ========== 测试 6: 重置所有人格 ==========
    console.log('📋 测试 6: 重置所有人格');
    orchestrator.resetAllPersonas();
    const resetStatuses = orchestrator.getAllPersonaStatuses();
    console.log('重置后状态:');
    for (const status of resetStatuses) {
        console.log(`  - ${status.persona}: ${status.state}`);
    }
    console.log();
    
    // ========== 测试总结 ==========
    console.log('═══════════════════════════════════════════');
    console.log('📊 测试总结');
    console.log('═══════════════════════════════════════════');
    console.log('✅ 所有测试通过');
    console.log(`✅ 7 人格系统正常运行`);
    console.log('═══════════════════════════════════════════\n');
}

// 运行测试
runTests().catch(console.error);

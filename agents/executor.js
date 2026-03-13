/**
 * 执行者 (Executor) - 执行分析任务、产出成果
 * 
 * 职责:
 * - 执行规划者制定的子任务
 * - 调用外部 API (OpenAI 等)
 * - 处理文件 (PDF 解析等)
 * - 返回执行结果
 */

const { Logger } = require('../utils/logger');
const { PdfParser } = require('../analyzer/pdf-parser');
const { OpenAIClient } = require('../analyzer/openai-client');
const logger = new Logger('INFO');

class Executor {
    constructor(config = {}) {
        this.state = 'idle'; // idle, executing, completed
        this.currentTask = null;
        this.results = [];
        this.openaiApiKey = config.openaiApiKey || process.env.OPENAI_API_KEY;
        
        // 初始化子模块
        this.pdfParser = new PdfParser();
        this.openaiClient = new OpenAIClient({ apiKey: this.openaiApiKey });
    }

    /**
     * 执行计划
     * @param {object} plan - 规划者生成的计划
     * @param {object} context - 执行上下文
     * @returns {Promise<object>} 执行结果
     */
    async execute(plan, context = {}) {
        logger.personaAction('executor', '开始执行计划', { planId: plan.id });
        this.state = 'executing';
        this.currentTask = plan;
        this.results = [];

        try {
            for (const subTask of plan.subTasks) {
                logger.personaAction('executor', `执行子任务：${subTask.name}`, { taskId: subTask.id });
                
                const result = await this._executeSubTask(subTask, plan, context);
                this.results.push({
                    taskId: subTask.id,
                    taskName: subTask.name,
                    result,
                    executedAt: new Date().toISOString()
                });

                logger.personaAction('executor', `子任务完成：${subTask.name}`);
            }

            logger.personaState('executor', '计划执行完成', {
                totalTasks: this.results.length,
                successRate: '100%'
            });

            this.state = 'completed';
            return {
                planId: plan.id,
                results: this.results,
                completedAt: new Date().toISOString()
            };

        } catch (error) {
            logger.error('执行失败', 'executor', { error: error.message });
            this.state = 'idle';
            throw error;
        }
    }

    /**
     * 执行单个子任务
     */
    async _executeSubTask(subTask, plan, context) {
        const taskType = plan.taskType;

        switch (subTask.name) {
            case '下载/解析 PDF':
                return await this._parsePDF(context.fileBuffer || context.filePath);
            
            case '提取标题和摘要':
                return await this._extractTitleAbstract(context.content || '');
            
            case '识别关键发现':
                return await this._identifyKeyFindings(context.content || '');
            
            case '分析方法论':
                return await this._analyzeMethodology(context.content || '');
            
            case '生成结构化报告':
                return await this._generateReport(plan.taskType, this.results);
            
            case '检索领域文献':
                return await this._searchLiterature(plan.originalTask);
            
            case '提取关键趋势':
                return await this._extractTrends(context.content || '');
            
            case '整理时间线':
                return await this._createTimeline(context.data || []);
            
            case '生成趋势报告':
                return await this._generateTrendReport(context.trends || []);
            
            case '提取核心内容':
                return await this._extractCoreContent(context.content || '');
            
            case '识别关键点':
                return await this._identifyKeyPoints(context.content || '');
            
            case '生成摘要':
                return await this._generateSummary(context.coreContent || '');
            
            case '理解问题':
                return await this._understandQuestion(plan.originalTask);
            
            case '检索相关知识':
                return await this._retrieveKnowledge(plan.originalTask);
            
            case '组织答案':
                return await this._organizeAnswer(context.knowledge || {});
            
            case '分析任务':
                return await this._analyzeTask(plan.originalTask);
            
            case '执行任务':
                return await this._performTask(plan.originalTask);
            
            case '验证结果':
                return await this._verifyResults(this.results);
            
            default:
                return { status: 'unknown_task', message: `未知任务：${subTask.name}` };
        }
    }

    /**
     * PDF 解析
     */
    async _parsePDF(fileBuffer) {
        logger.personaAction('executor', '解析 PDF 文件');
        
        try {
            const result = await this.pdfParser.parse(fileBuffer);
            return {
                status: 'success',
                text: result.text,
                pageCount: result.pageCount,
                info: result.info
            };
        } catch (error) {
            return {
                status: 'error',
                message: error.message,
                text: ''
            };
        }
    }

    /**
     * 提取标题和摘要
     */
    async _extractTitleAbstract(content) {
        logger.personaAction('executor', '提取标题和摘要');
        
        if (this.openaiApiKey && content.length > 0) {
            return await this.openaiClient.call('extract_title_abstract', content);
        }
        
        return {
            status: 'no_api_key',
            title: '需要 OpenAI API Key',
            abstract: content.substring(0, 500)
        };
    }

    /**
     * 识别关键发现
     */
    async _identifyKeyFindings(content) {
        logger.personaAction('executor', '识别关键发现');
        
        if (this.openaiApiKey && content.length > 0) {
            return await this.openaiClient.call('identify_key_findings', content);
        }
        
        return {
            status: 'no_api_key',
            findings: ['需要 OpenAI API Key 才能生成关键发现']
        };
    }

    /**
     * 分析方法论
     */
    async _analyzeMethodology(content) {
        logger.personaAction('executor', '分析方法论');
        
        if (this.openaiApiKey && content.length > 0) {
            return await this.openaiClient.call('analyze_methodology', content);
        }
        
        return {
            status: 'no_api_key',
            methodology: '需要 OpenAI API Key 才能分析方法论'
        };
    }

    /**
     * 生成结构化报告
     */
    async _generateReport(taskType, results) {
        logger.personaAction('executor', '生成结构化报告');
        
        const report = {
            taskType,
            summary: '分析报告',
            sections: results.map(r => ({
                section: r.taskName,
                content: r.result
            })),
            generatedAt: new Date().toISOString()
        };
        
        return report;
    }

    /**
     * 调用 OpenAI API (已弃用 - 使用 openaiClient)
     * @deprecated 使用 this.openaiClient.call() 代替
     */
    async _callOpenAI(taskType, content) {
        logger.warn('_callOpenAI 已弃用，使用 openaiClient.call()', 'executor');
        return await this.openaiClient.call(taskType, content);
    }

    /**
     * 其他占位符方法
     */
    async _searchLiterature(query) { return { status: 'placeholder', query }; }
    async _extractTrends(content) { return { status: 'placeholder', trends: [] }; }
    async _createTimeline(data) { return { status: 'placeholder', timeline: [] }; }
    async _generateTrendReport(trends) { return { status: 'placeholder', report: '' }; }
    async _extractCoreContent(content) { return { status: 'placeholder', content: '' }; }
    async _identifyKeyPoints(content) { return { status: 'placeholder', points: [] }; }
    async _generateSummary(content) { return { status: 'placeholder', summary: '' }; }
    async _understandQuestion(question) { return { status: 'placeholder', question }; }
    async _retrieveKnowledge(question) { return { status: 'placeholder', knowledge: {} }; }
    async _organizeAnswer(knowledge) { return { status: 'placeholder', answer: '' }; }
    async _analyzeTask(task) { return { status: 'placeholder', analysis: '' }; }
    async _performTask(task) { return { status: 'placeholder', result: '' }; }
    async _verifyResults(results) { return { status: 'placeholder', verified: true }; }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            persona: 'executor',
            state: this.state,
            currentTask: this.currentTask?.id || null,
            resultsCount: this.results.length
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        this.currentTask = null;
        this.results = [];
        logger.personaState('executor', '已重置');
    }
}

module.exports = { Executor };

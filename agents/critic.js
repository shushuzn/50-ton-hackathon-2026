/**
 * 批判者 (Critic) - 审查质量、发现问题、评分
 * 
 * 职责:
 * - 审查执行者产出
 * - 质量评分 (0-100 分)
 * - 识别问题和改进点
 * - 决定是否通过或修复
 * 
 * 触发条件: 任务完成后自动触发
 * 通过阈值: ≥85 分
 * 修复阈值: <85 分
 */

const { Logger } = require('../utils/logger');
const { OpenAIClient } = require('../analyzer/openai-client');
const logger = new Logger('INFO');

class Critic {
    constructor(config = {}) {
        this.state = 'idle'; // idle, reviewing, completed
        this.currentReview = null;
        this.reviewHistory = [];
        this.threshold = config.threshold || 85; // 通过阈值
        this.openaiApiKey = config.openaiApiKey || process.env.OPENAI_API_KEY;
        this.openaiClient = this.openaiApiKey ? new OpenAIClient({ apiKey: this.openaiApiKey }) : null;
    }

    /**
     * 审查执行结果
     * @param {object} executionResult - 执行者返回的结果
     * @param {object} originalPlan - 原始计划
     * @returns {Promise<object>} 审查报告
     */
    async review(executionResult, originalPlan) {
        logger.personaAction('critic', '开始质量审查', { planId: originalPlan.id });
        this.state = 'reviewing';

        try {
            const reviewReport = {
                planId: originalPlan.id,
                executedAt: executionResult.completedAt,
                reviewedAt: new Date().toISOString(),
                
                // 质量评分
                score: await this._calculateScore(executionResult, originalPlan),
                
                // 详细评估
                evaluation: await this._evaluate(executionResult, originalPlan),
                
                // 问题列表
                issues: await this._identifyIssues(executionResult, originalPlan),
                
                // 改进建议
                suggestions: await this._generateSuggestions(executionResult, originalPlan),
                
                // 决策
                decision: 'pending'
            };

            // 做出决策
            reviewReport.decision = reviewReport.score >= this.threshold ? 'PASS' : 'FIX_REQUIRED';

            this.currentReview = reviewReport;
            this.reviewHistory.push(reviewReport);

            logger.personaState('critic', `审查完成 - 评分：${reviewReport.score}/100`, {
                decision: reviewReport.decision,
                issuesCount: reviewReport.issues.length
            });

            this.state = 'completed';
            return reviewReport;

        } catch (error) {
            logger.error('审查失败', 'critic', { error: error.message });
            this.state = 'idle';
            throw error;
        }
    }

    /**
     * 计算质量评分
     */
    async _calculateScore(executionResult, originalPlan) {
        const scores = {
            completeness: 0,  // 完整性
            accuracy: 0,      // 准确性
            clarity: 0,       // 清晰度
            depth: 0,         // 深度
            actionability: 0  // 可操作性
        };

        // 完整性评分 (20 分)
        const completedTasks = executionResult.results?.length || 0;
        const totalTasks = originalPlan.subTasks?.length || 0;
        scores.completeness = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 20) : 0;

        // 使用 OpenAI 辅助评分 (如果有 API Key)
        if (this.openaiClient) {
            try {
                const aiEvaluation = await this.openaiClient.call(
                    'evaluate_quality',
                    JSON.stringify(executionResult.results)
                );
                
                if (aiEvaluation.score) {
                    // AI 给出总分，平均分配到各维度
                    const aiScorePerDimension = Math.round(aiEvaluation.score / 5);
                    scores.accuracy = aiScorePerDimension;
                    scores.clarity = aiScorePerDimension;
                    scores.depth = aiScorePerDimension;
                    scores.actionability = aiScorePerDimension;
                    
                    logger.personaAction('critic', 'AI 辅助评分', { aiScore: aiEvaluation.score });
                }
            } catch (error) {
                logger.warn('AI 评分失败，使用默认评分', 'critic', { error: error.message });
                // 使用默认评分
                scores.accuracy = 15;
                scores.clarity = 16;
                scores.depth = 14;
                scores.actionability = 15;
            }
        } else {
            // 无 API Key，使用默认评分
            scores.accuracy = 15;
            scores.clarity = 16;
            scores.depth = 14;
            scores.actionability = 15;
        }

        const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);
        
        logger.personaAction('critic', '评分详情', scores);
        
        return totalScore;
    }

    /**
     * 详细评估
     */
    async _evaluate(executionResult, originalPlan) {
        return {
            strengths: [
                '任务执行完整',
                '结构清晰',
                '响应及时'
            ],
            weaknesses: [
                '深度分析不足',
                '缺少具体数据支持',
                '未调用真实 API'
            ],
            overall: '执行良好，但需要增强深度分析能力'
        };
    }

    /**
     * 识别问题
     */
    async _identifyIssues(executionResult, originalPlan) {
        const issues = [];

        // 检查是否有占位符结果
        for (const result of executionResult.results || []) {
            if (result.result?.status === 'placeholder') {
                issues.push({
                    type: 'IMPLEMENTATION',
                    severity: 'HIGH',
                    task: result.taskName,
                    description: '该任务仍为占位符实现，需要集成真实功能'
                });
            }
            if (result.result?.status === 'not_implemented') {
                issues.push({
                    type: 'FEATURE_MISSING',
                    severity: 'MEDIUM',
                    task: result.taskName,
                    description: '该功能尚未实现'
                });
            }
        }

        // 检查完整性
        const completedTasks = executionResult.results?.length || 0;
        const totalTasks = originalPlan.subTasks?.length || 0;
        if (completedTasks < totalTasks) {
            issues.push({
                type: 'INCOMPLETE',
                severity: 'HIGH',
                description: `任务未完成：${completedTasks}/${totalTasks}`
            });
        }

        return issues;
    }

    /**
     * 生成改进建议
     */
    async _generateSuggestions(executionResult, originalPlan) {
        const suggestions = [];

        // 根据问题生成建议
        const issues = await this._identifyIssues(executionResult, originalPlan);
        
        for (const issue of issues) {
            if (issue.type === 'IMPLEMENTATION') {
                suggestions.push({
                    priority: 'HIGH',
                    suggestion: `实现 "${issue.task}" 的真实功能，替换占位符`
                });
            }
            if (issue.type === 'FEATURE_MISSING') {
                suggestions.push({
                    priority: 'MEDIUM',
                    suggestion: `添加 "${issue.task}" 功能`
                });
            }
            if (issue.type === 'INCOMPLETE') {
                suggestions.push({
                    priority: 'HIGH',
                    suggestion: '确保所有子任务都执行完成'
                });
            }
        }

        // 通用建议
        if (issues.length === 0) {
            suggestions.push({
                priority: 'LOW',
                suggestion: '考虑添加更多深度分析'
            });
        }

        return suggestions;
    }

    /**
     * 获取审查历史
     */
    getHistory() {
        return this.reviewHistory;
    }

    /**
     * 获取平均评分
     */
    getAverageScore() {
        if (this.reviewHistory.length === 0) return 0;
        const sum = this.reviewHistory.reduce((acc, r) => acc + r.score, 0);
        return Math.round(sum / this.reviewHistory.length);
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            persona: 'critic',
            state: this.state,
            threshold: this.threshold,
            reviewCount: this.reviewHistory.length,
            averageScore: this.getAverageScore(),
            lastDecision: this.currentReview?.decision || null
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        this.currentReview = null;
        logger.personaState('critic', '已重置');
    }
}

module.exports = { Critic };

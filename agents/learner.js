/**
 * 学习者 (Learner) - 从经验学习、更新记忆、确保进化
 * 
 * 职责:
 * - 任务完成后学习 (批判者≥85 分后触发)
 * - 每日经验总结
 * - MEMORY 持久化
 * - 模式识别
 * 
 * 触发条件:
 * - 批判者评分 ≥85 分
 * - 每日 23:00 自动总结
 * - 用户手动触发 "记住这个"
 */

const { Logger } = require('../utils/logger');
const { getLongTermMemory } = require('../memory/long-term');
const { getSessionStore } = require('../memory/session-store');
const logger = new Logger('INFO');

class Learner {
    constructor(config = {}) {
        this.state = 'idle'; // idle, learning, completed
        this.longTermMemory = getLongTermMemory();
        this.sessionStore = getSessionStore();
        this.learningHistory = [];
        this.patterns = [];
        this.dailySummaries = [];
    }

    /**
     * 从任务经验学习
     * @param {object} reviewReport - 批判者的审查报告
     * @param {object} executionResult - 执行结果
 * @param {object} originalPlan - 原始计划
     * @returns {Promise<object>} 学习结果
     */
    async learn(reviewReport, executionResult, originalPlan) {
        // 检查是否达到学习阈值
        if (reviewReport.score < 85) {
            logger.warn('评分低于 85 分，跳过学习', 'learner', { score: reviewReport.score });
            return {
                status: 'SKIPPED',
                reason: 'Score below threshold (85)',
                score: reviewReport.score
            };
        }

        logger.personaAction('learner', '开始从经验学习', { 
            planId: originalPlan.id, 
            score: reviewReport.score 
        });
        this.state = 'learning';

        try {
            // 提取关键经验
            const insights = await this._extractInsights(reviewReport, executionResult, originalPlan);
            
            // 识别模式
            const patterns = await this._identifyPatterns(insights);
            
            // 更新记忆
            const memoryUpdate = await this._updateMemory(insights, patterns);
            
            // 创建经验标签
            const tags = await this._createTags(insights);

            const learningResult = {
                planId: originalPlan.id,
                learnedAt: new Date().toISOString(),
                score: reviewReport.score,
                insights,
                patterns,
                memoryUpdate,
                tags,
                status: 'COMPLETED'
            };

            this.learningHistory.push(learningResult);

            logger.personaState('learner', '学习完成', {
                insightsCount: insights.length,
                patternsCount: patterns.length,
                tagsCount: tags.length
            });

            this.state = 'completed';
            return learningResult;

        } catch (error) {
            logger.error('学习失败', 'learner', { error: error.message });
            this.state = 'idle';
            throw error;
        }
    }

    /**
     * 提取关键经验
     */
    async _extractInsights(reviewReport, executionResult, originalPlan) {
        const insights = [];

        // 从成功中提取
        if (reviewReport.score >= 90) {
            insights.push({
                type: 'SUCCESS_PATTERN',
                category: 'QUALITY',
                insight: '高质量完成任务的模式',
                evidence: `评分：${reviewReport.score}/100`,
                confidence: 0.9
            });
        }

        // 从优势中提取
        for (const strength of reviewReport.evaluation?.strengths || []) {
            insights.push({
                type: 'STRENGTH',
                category: 'EXECUTION',
                insight: strength,
                evidence: '批判者审查报告',
                confidence: 0.8
            });
        }

        // 从改进点中提取 (即使通过也有改进空间)
        for (const suggestion of reviewReport.suggestions || []) {
            if (suggestion.priority === 'HIGH') {
                insights.push({
                    type: 'IMPROVEMENT_AREA',
                    category: 'OPTIMIZATION',
                    insight: suggestion.suggestion,
                    evidence: '批判者建议',
                    confidence: 0.7
                });
            }
        }

        // 任务类型特定经验
        insights.push({
            type: 'TASK_SPECIFIC',
            category: 'DOMAIN',
            insight: `${originalPlan.taskType} 类型任务的处理经验`,
            evidence: `任务：${originalPlan.originalTask.substring(0, 50)}`,
            confidence: 0.75
        });

        logger.personaAction('learner', '提取经验', { count: insights.length });
        return insights;
    }

    /**
     * 识别模式
     */
    async _identifyPatterns(insights) {
        const patterns = [];

        // 按类别分组
        const byCategory = {};
        for (const insight of insights) {
            if (!byCategory[insight.category]) {
                byCategory[insight.category] = [];
            }
            byCategory[insight.category].push(insight);
        }

        // 识别重复模式
        for (const [category, categoryInsights] of Object.entries(byCategory)) {
            if (categoryInsights.length >= 2) {
                patterns.push({
                    patternType: 'RECURRING_THEME',
                    category,
                    description: `${category} 类别出现 ${categoryInsights.length} 次`,
                    insights: categoryInsights,
                    frequency: categoryInsights.length
                });
            }
        }

        this.patterns.push(...patterns);
        return patterns;
    }

    /**
     * 更新记忆
     */
    async _updateMemory(insights, patterns) {
        const memoryEntry = {
            id: `mem_${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'TASK_LEARNING',
            insights: insights.map(i => ({
                type: i.type,
                category: i.category,
                insight: i.insight,
                confidence: i.confidence
            })),
            patterns: patterns.map(p => ({
                patternType: p.patternType,
                category: p.category,
                description: p.description
            })),
            metadata: {
                source: '7-persona-system',
                version: '1.0'
            }
        };

        // 持久化到长期记忆
        const storeResult = await this.longTermMemory.store('experience', memoryEntry, {
            tags: await this._createTags(insights),
            score: arguments[0]?.score || 0
        });

        if (storeResult.success) {
            memoryEntry.id = storeResult.memoryId;
            logger.personaAction('learner', '记忆已持久化', { 
                entryId: memoryEntry.id,
                category: 'experience'
            });
        }

        return memoryEntry;
    }

    /**
     * 创建标签
     */
    async _createTags(insights) {
        const tags = [];
        const tagMap = {
            'SUCCESS_PATTERN': 'SUCCESS',
            'STRENGTH': 'STRENGTH',
            'IMPROVEMENT_AREA': 'IMPROVE',
            'TASK_SPECIFIC': 'DOMAIN'
        };

        for (const insight of insights) {
            const tag = tagMap[insight.type] || 'GENERAL';
            if (!tags.includes(tag)) {
                tags.push(tag);
            }
        }

        // 添加任务类型标签
        tags.push('TASK_LEARNING');

        return tags;
    }

    /**
     * 每日总结
     */
    async dailySummary() {
        logger.personaAction('learner', '执行每日总结');
        
        const today = new Date().toISOString().split('T')[0];
        const todayLearnings = this.learningHistory.filter(l => 
            l.learnedAt.startsWith(today)
        );

        const summary = {
            date: today,
            totalLearnings: todayLearnings.length,
            averageScore: todayLearnings.length > 0 
                ? Math.round(todayLearnings.reduce((sum, l) => sum + l.score, 0) / todayLearnings.length)
                : 0,
            topInsights: todayLearnings.flatMap(l => l.insights).slice(0, 5),
            patterns: this.patterns.slice(-3),
            generatedAt: new Date().toISOString()
        };

        this.dailySummaries.push(summary);
        
        logger.personaState('learner', '每日总结完成', {
            learningsCount: summary.totalLearnings,
            averageScore: summary.averageScore
        });

        return summary;
    }

    /**
     * 获取学习历史
     */
    getHistory() {
        return this.learningHistory;
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            persona: 'learner',
            state: this.state,
            totalLearnings: this.learningHistory.length,
            patternsIdentified: this.patterns.length,
            dailySummaries: this.dailySummaries.length
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        logger.personaState('learner', '已重置');
    }
}

module.exports = { Learner };

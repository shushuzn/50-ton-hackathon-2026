/**
 * 元认知 (Metacognition) - 监控系统、人格健康、元进化
 * 
 * 职责:
 * - 系统健康监控 (每日/周/月)
 * - 人格健康检查
 * - 冲突仲裁 (最终仲裁者)
 * - 元进化决策
 * 
 * 触发条件:
 * - 每日 23:00 系统健康检查
 * - 每周日 23:00 周系统回顾
 * - 每月 1 日 元进化决策
 * - 人格冲突时最终仲裁
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class Metacognition {
    constructor(config = {}) {
        this.state = 'idle'; // idle, monitoring, evaluating
        this.healthReports = [];
        this.evolutionDecisions = [];
        this.conflictResolutions = [];
        
        // 配置
        this.dailyCheckTime = config.dailyCheckTime || '23:00';
        this.weeklyCheckDay = config.weeklyCheckDay || 'Sunday';
        this.monthlyCheckDay = config.monthlyCheckDay || 1;
        
        // 人格健康指标
        this.healthMetrics = {
            executor: { completionRate: 0, tasksPerHour: 0 },
            critic: { coverageRate: 0, averageScore: 0 },
            planner: { completionRate: 0, planAccuracy: 0 },
            learner: { updateFrequency: 0, insightsCount: 0 },
            coordinator: { restSuggestionRate: 0, arbitrationCount: 0 },
            innovator: { adoptionRate: 0, proposalsCount: 0 }
        };
    }

    /**
     * 系统健康检查
     * @param {object} personaStatuses - 各人格状态
     * @returns {Promise<object>} 健康报告
     */
    async healthCheck(personaStatuses) {
        logger.personaAction('metacognition', '开始系统健康检查');
        this.state = 'monitoring';

        const report = {
            id: `health_${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: this._getCheckType(),
            
            // 整体状态
            overallStatus: 'HEALTHY',
            overallScore: 0,
            
            // 人格健康
            personaHealth: await this._evaluatePersonaHealth(personaStatuses),
            
            // 系统指标
            systemMetrics: await this._calculateSystemMetrics(personaStatuses),
            
            // 问题列表
            issues: [],
            
            // 改进建议
            recommendations: [],
            
            // 进化建议
            evolutionSuggestions: []
        };

        // 评估整体状态
        report.overallScore = this._calculateOverallScore(report);
        report.overallStatus = this._determineOverallStatus(report.overallScore);
        
        // 识别问题
        report.issues = await this._identifyIssues(report);
        
        // 生成建议
        report.recommendations = await this._generateRecommendations(report);

        this.healthReports.push(report);

        logger.personaState('metacognition', '健康检查完成', {
            overallScore: report.overallScore,
            overallStatus: report.overallStatus,
            issuesCount: report.issues.length
        });

        this.state = 'idle';
        return report;
    }

    /**
     * 评估人格健康
     */
    async _evaluatePersonaHealth(personaStatuses) {
        const health = {};
        const thresholds = {
            executor: { completionRate: 80, tasksPerHour: 5 },
            critic: { coverageRate: 100, averageScore: 85 },
            planner: { completionRate: 70, planAccuracy: 80 },
            learner: { updateFrequency: 1, insightsCount: 5 },
            coordinator: { restSuggestionRate: 80, arbitrationCount: 0 },
            innovator: { adoptionRate: 30, proposalsCount: 2 }
        };

        for (const status of personaStatuses) {
            const persona = status.persona;
            const threshold = thresholds[persona];
            
            if (!threshold) continue;

            health[persona] = {
                status: status.state,
                healthy: true,
                metrics: {},
                warnings: []
            };

            // 检查各项指标
            for (const [metric, value] of Object.entries(threshold)) {
                const actualValue = this.healthMetrics[persona]?.[metric] || 0;
                health[persona].metrics[metric] = actualValue;
                
                if (actualValue < value) {
                    health[persona].healthy = false;
                    health[persona].warnings.push(`${metric}: ${actualValue} < ${value}`);
                }
            }
        }

        return health;
    }

    /**
     * 计算系统指标
     */
    async _calculateSystemMetrics(personaStatuses) {
        return {
            totalTasks: this.healthReports.reduce((sum, r) => sum + (r.personaHealth?.executor?.tasksCompleted || 0), 0),
            averageQuality: this._calculateAverageQuality(),
            systemUptime: this._calculateUptime(),
            conflictCount: this.conflictResolutions.length,
            evolutionCount: this.evolutionDecisions.length
        };
    }

    /**
     * 识别问题
     */
    async _identifyIssues(report) {
        const issues = [];

        // 检查人格健康
        for (const [persona, health] of Object.entries(report.personaHealth)) {
            if (!health.healthy) {
                issues.push({
                    type: 'PERSONA_UNHEALTHY',
                    severity: 'HIGH',
                    persona,
                    description: `${persona} 健康状态异常`,
                    warnings: health.warnings
                });
            }
        }

        // 检查整体评分
        if (report.overallScore < 70) {
            issues.push({
                type: 'LOW_OVERALL_SCORE',
                severity: 'CRITICAL',
                description: `系统整体评分 ${report.overallScore} 低于警戒线 70`
            });
        }

        return issues;
    }

    /**
     * 生成改进建议
     */
    async _generateRecommendations(report) {
        const recommendations = [];

        for (const issue of report.issues) {
            if (issue.type === 'PERSONA_UNHEALTHY') {
                recommendations.push({
                    priority: 'HIGH',
                    target: issue.persona,
                    suggestion: `优化 ${issue.persona} 工作流程`,
                    expectedImpact: '提升人格健康度'
                });
            }
            if (issue.type === 'LOW_OVERALL_SCORE') {
                recommendations.push({
                    priority: 'CRITICAL',
                    target: 'SYSTEM',
                    suggestion: '系统级优化，考虑元进化',
                    expectedImpact: '提升整体系统性能'
                });
            }
        }

        // 如果没有问题，给出优化建议
        if (recommendations.length === 0) {
            recommendations.push({
                priority: 'LOW',
                target: 'SYSTEM',
                suggestion: '系统运行良好，考虑功能增强',
                expectedImpact: '新增能力'
            });
        }

        return recommendations;
    }

    /**
     * 冲突仲裁 (最终仲裁者)
     * @param {object} conflict - 冲突信息
     * @returns {object} 仲裁结果
     */
    async resolveConflict(conflict) {
        logger.personaAction('metacognition', '冲突仲裁', conflict);
        this.state = 'evaluating';

        const resolution = {
            id: `resolution_${Date.now()}`,
            conflict,
            resolvedAt: new Date().toISOString(),
            
            // 仲裁原则
            principles: [
                '用户安全优先',
                '系统稳定优先',
                '长期价值优先',
                '质量优于速度'
            ],
            
            // 决策
            decision: this._makeDecision(conflict),
            
            // 理由
            reasoning: this._explainReasoning(conflict)
        };

        this.conflictResolutions.push(resolution);

        logger.personaState('metacognition', '冲突仲裁完成', {
            decision: resolution.decision
        });

        this.state = 'idle';
        return resolution;
    }

    /**
     * 元进化决策
     * @param {object} systemState - 系统状态
     * @returns {object} 进化决策
     */
    async evolutionDecision(systemState) {
        logger.personaAction('metacognition', '元进化决策');
        this.state = 'evaluating';

        const decision = {
            id: `evolution_${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'MONTHLY_EVOLUTION',
            
            // 当前状态评估
            currentAssessment: {
                strengths: systemState.strengths || ['7 人格完整架构', '质量保障机制'],
                weaknesses: systemState.weaknesses || ['部分功能待实现', '需要更多测试'],
                opportunities: systemState.opportunities || ['TON 支付集成', '论文分析深化'],
                threats: systemState.threats || ['API 成本', '时间限制']
            },
            
            // 进化方向
            evolutionDirections: [
                {
                    direction: '功能完善',
                    priority: 'HIGH',
                    actions: ['实现 PDF 解析', '集成 OpenAI API', '完成 TON 支付']
                },
                {
                    direction: '性能优化',
                    priority: 'MEDIUM',
                    actions: ['缓存机制', '并发优化', '成本优化']
                },
                {
                    direction: '系统增强',
                    priority: 'LOW',
                    actions: ['人格自适应', '自动进化', '负荷优化']
                }
            ],
            
            // 决策
            approvedEvolutions: ['功能完善'],
            deferredEvolutions: ['系统增强']
        };

        this.evolutionDecisions.push(decision);

        logger.personaState('metacognition', '元进化决策完成', {
            approvedCount: decision.approvedEvolutions.length
        });

        this.state = 'idle';
        return decision;
    }

    /**
     * 获取健康报告历史
     */
    getHealthReports() {
        return this.healthReports;
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            persona: 'metacognition',
            state: this.state,
            healthReportsCount: this.healthReports.length,
            conflictResolutionsCount: this.conflictResolutions.length,
            evolutionDecisionsCount: this.evolutionDecisions.length,
            lastCheckType: this.healthReports.length > 0 ? this.healthReports[this.healthReports.length - 1].type : null
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        logger.personaState('metacognition', '已重置');
    }

    // ========== 私有方法 ==========

    _getCheckType() {
        const now = new Date();
        const day = now.getDay();
        const date = now.getDate();
        
        if (date === this.monthlyCheckDay) return 'MONTHLY';
        if (day === 0) return 'WEEKLY'; // Sunday
        return 'DAILY';
    }

    _calculateOverallScore(report) {
        const personaScores = Object.values(report.personaHealth).map(h => 
            h.healthy ? 100 : 70
        );
        const avgPersonaScore = personaScores.reduce((a, b) => a + b, 0) / personaScores.length;
        
        const issuePenalty = report.issues.length * 10;
        return Math.max(0, Math.min(100, avgPersonaScore - issuePenalty));
    }

    _determineOverallStatus(score) {
        if (score >= 90) return 'EXCELLENT';
        if (score >= 80) return 'GOOD';
        if (score >= 70) return 'HEALTHY';
        if (score >= 60) return 'WARNING';
        return 'CRITICAL';
    }

    _calculateAverageQuality() {
        // 占位符
        return 85;
    }

    _calculateUptime() {
        // 占位符
        return 99.9;
    }

    _makeDecision(conflict) {
        // 简单决策逻辑
        return 'FOLLOW_PRINCIPLES';
    }

    _explainReasoning(conflict) {
        return '基于系统核心原则做出的决策';
    }
}

module.exports = { Metacognition };

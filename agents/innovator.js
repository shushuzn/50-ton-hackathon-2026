/**
 * 创新者 (Innovator) - 突破常规、创造性思维、新方案探索
 * 
 * 职责:
 * - 突破常规 (挑战现有假设)
 * - 创造性思维 (提供替代方案)
 * - 新方案探索 (探索未尝试路径)
 * - 风险承担 (可控范围内尝试)
 * 
 * 触发条件:
 * - 任务重复≥3 次 → 提出优化方案
 * - 效率<50% → 提出替代方法
 * - 批判者<60 分 → 提出全新方案
 * - 用户手动触发 "有新想法吗"
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class Innovator {
    constructor(config = {}) {
        this.state = 'idle'; // idle, ideating, completed
        this.proposals = [];
        this.innovationHistory = [];
        
        // 配置
        this.repeatThreshold = config.repeatThreshold || 3;
        this.efficiencyThreshold = config.efficiencyThreshold || 50;
        this.criticLowScoreThreshold = config.criticLowScoreThreshold || 60;
        
        // 创新方法库
        this.innovationMethods = [
            'REVERSE_THINKING',    // 逆向思维
            'ANALOGY_THINKING',    // 类比思维
            'EXTREME_THINKING',    // 极端思维
            'COMBINATION_THINKING', // 组合思维
            'FIRST_PRINCIPLES'     // 第一性原理
        ];
    }

    /**
     * 检查是否需要创新
     * @param {object} context - 上下文信息
     * @returns {Promise<object>} 创新建议
     */
    async checkInnovationNeed(context) {
        logger.personaAction('innovator', '检查创新需求');

        const triggers = [];

        // 检查重复任务
        if (context.repeatCount >= this.repeatThreshold) {
            triggers.push({
                type: 'REPEAT_TASK',
                message: `任务重复 ${context.repeatCount} 次，需要优化`,
                method: 'REVERSE_THINKING'
            });
        }

        // 检查效率
        if (context.efficiency < this.efficiencyThreshold) {
            triggers.push({
                type: 'LOW_EFFICIENCY',
                message: `效率 ${context.efficiency}% 低于阈值 ${this.efficiencyThreshold}%`,
                method: 'ANALOGY_THINKING'
            });
        }

        // 检查批判者低分
        if (context.criticScore < this.criticLowScoreThreshold) {
            triggers.push({
                type: 'LOW_CRITIC_SCORE',
                message: `批判者评分 ${context.criticScore} 分，需要全新方案`,
                method: 'FIRST_PRINCIPLES'
            });
        }

        if (triggers.length === 0) {
            return { status: 'NO_INNOVATION_NEEDED' };
        }

        // 生成创新提案
        const proposals = await Promise.all(
            triggers.map(t => this._generateProposal(t, context))
        );

        return {
            status: 'INNOVATION_PROPOSED',
            triggers,
            proposals
        };
    }

    /**
     * 生成创新提案
     */
    async _generateProposal(trigger, context) {
        this.state = 'ideating';

        const proposal = {
            id: `inn_${Date.now()}`,
            trigger: trigger.type,
            method: trigger.method,
            title: this._generateTitle(trigger, context),
            currentSituation: this._analyzeCurrentSituation(context),
            innovativeApproach: await this._applyInnovationMethod(trigger.method, context),
            riskAssessment: this._assessRisk(context),
            expectedBenefits: this._estimateBenefits(context),
            status: 'PENDING_REVIEW',
            createdAt: new Date().toISOString()
        };

        this.proposals.push(proposal);
        this.innovationHistory.push(proposal);

        logger.personaState('innovator', '创新提案生成', {
            proposalId: proposal.id,
            method: proposal.method
        });

        this.state = 'completed';
        return proposal;
    }

    /**
     * 生成标题
     */
    _generateTitle(trigger, context) {
        const titles = {
            'REPEAT_TASK': '任务流程优化方案',
            'LOW_EFFICIENCY': '效率提升替代方案',
            'LOW_CRITIC_SCORE': '全新方法提案'
        };
        return titles[trigger.type] || '创新提案';
    }

    /**
     * 分析现状
     */
    _analyzeCurrentSituation(context) {
        return {
            currentMethod: context.currentMethod || '现有方法',
            limitations: context.limitations || ['效率低', '质量不稳定'],
            painPoints: context.painPoints || ['耗时长', '重复劳动']
        };
    }

    /**
     * 应用创新方法
     */
    async _applyInnovationMethod(method, context) {
        const methods = {
            'REVERSE_THINKING': async () => {
                // 逆向思维：如何反向解决问题？
                return {
                    coreIdea: '反向思考问题',
                    steps: [
                        '识别当前假设',
                        '反转核心假设',
                        '探索反转后的解决方案',
                        '提取可行元素'
                    ],
                    example: '不是"如何更快完成"，而是"如何让任务不需要完成"'
                };
            },
            'ANALOGY_THINKING': async () => {
                // 类比思维：其他领域如何解决类似问题？
                return {
                    coreIdea: '跨领域类比',
                    steps: [
                        '识别问题本质',
                        '寻找类似问题的其他领域',
                        '移植解决方案',
                        '适配当前场景'
                    ],
                    example: '软件开发的敏捷方法 → 研究流程优化'
                };
            },
            'EXTREME_THINKING': async () => {
                // 极端思维：如果条件极端会怎样？
                return {
                    coreIdea: '极端条件思考',
                    steps: [
                        '设定极端条件 (时间无限/时间为零)',
                        '思考极端条件下的解决方案',
                        '提取核心原则',
                        '应用到正常条件'
                    ],
                    example: '如果时间无限会怎么做？如果时间为零会怎么做？'
                };
            },
            'COMBINATION_THINKING': async () => {
                // 组合思维：如何组合现有方案？
                return {
                    coreIdea: '方案组合创新',
                    steps: [
                        '列出所有现有方案',
                        '寻找可组合的元素',
                        '设计组合方案',
                        '验证协同效应'
                    ],
                    example: '方案 A + 方案 B = 新方案 C'
                };
            },
            'FIRST_PRINCIPLES': async () => {
                // 第一性原理：回归本质重新思考
                return {
                    coreIdea: '第一性原理思考',
                    steps: [
                        '剥离所有假设',
                        '回归问题本质',
                        '从基本原理重新构建',
                        '验证新方案'
                    ],
                    example: '剥离假设 → 回归本质 → 重新构建'
                };
            }
        };

        return await methods[method]();
    }

    /**
     * 风险评估
     */
    _assessRisk(context) {
        const riskLevels = {
            'LOW': {
                level: 'LOW',
                description: '现有方法优化，风险可控',
                approval: '执行者自决'
            },
            'MEDIUM': {
                level: 'MEDIUM',
                description: '新方法尝试，需协调者审批',
                approval: '协调者审批'
            },
            'HIGH': {
                level: 'HIGH',
                description: '颠覆性改变，需规划者 + 批判者审批',
                approval: '规划者 + 批判者审批'
            },
            'EXTREME': {
                level: 'EXTREME',
                description: '系统重构，需元认知审批',
                approval: '元认知审批'
            }
        };

        // 简单风险评估逻辑
        if (context.isSystemChange) return riskLevels.EXTREME;
        if (context.isWorkflowChange) return riskLevels.HIGH;
        if (context.isNewMethod) return riskLevels.MEDIUM;
        return riskLevels.LOW;
    }

    /**
     * 预估收益
     */
    _estimateBenefits(context) {
        return {
            efficiencyGain: context.potentialEfficiencyGain || '10-30%',
            qualityGain: context.potentialQualityGain || '质量提升',
            newCapabilities: context.potentialNewCapabilities || ['新能力 1', '新能力 2'],
            timeSavings: context.potentialTimeSavings || '节省时间'
        };
    }

    /**
     * 头脑风暴
     * @param {string} topic - 主题
     * @param {number} ideaCount - 创意数量
     * @returns {Promise<array>} 创意列表
     */
    async brainstorm(topic, ideaCount = 10) {
        logger.personaAction('innovator', '头脑风暴', { topic, ideaCount });
        this.state = 'ideating';

        const ideas = [];
        
        // 生成创意 (占位符 - 实际应调用 AI)
        for (let i = 0; i < ideaCount; i++) {
            ideas.push({
                id: `idea_${i + 1}`,
                topic,
                description: `创意 ${i + 1}: 关于${topic}的创新想法`,
                method: this.innovationMethods[i % this.innovationMethods.length],
                feasibility: Math.random() > 0.5 ? 'HIGH' : 'MEDIUM'
            });
        }

        logger.personaState('innovator', '头脑风暴完成', { ideasCount: ideas.length });
        this.state = 'completed';
        
        return ideas;
    }

    /**
     * 获取提案历史
     */
    getHistory() {
        return this.innovationHistory;
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            persona: 'innovator',
            state: this.state,
            totalProposals: this.proposals.length,
            innovationHistoryCount: this.innovationHistory.length,
            methods: this.innovationMethods
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        logger.personaState('innovator', '已重置');
    }
}

module.exports = { Innovator };

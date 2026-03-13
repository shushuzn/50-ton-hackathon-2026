/**
 * 协调者 (Coordinator) - 平衡决策、强制休息、防止过度消耗
 * 
 * 职责:
 * - 工作时长监控 (每 60 分钟检查)
 * - 强制休息建议 (90/120/180 分钟)
 * - 优先级仲裁 (人格冲突时)
 * - 负荷平衡 (防止过载)
 * 
 * 触发条件:
 * - 每 60 分钟自动检查
 * - 连续工作 90 分钟强制休息
 * - 人格冲突时仲裁
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class Coordinator {
    constructor(config = {}) {
        this.state = 'idle'; // idle, monitoring, arbitrating
        this.workStartTime = null;
        this.lastRestTime = null;
        this.restSuggestions = [];
        this.arbitrations = [];
        
        // 配置
        this.checkInterval = config.checkInterval || 60 * 60 * 1000; // 60 分钟
        this.forcedRestThreshold = config.forcedRestThreshold || 90 * 60 * 1000; // 90 分钟
        this.maxContinuousWork = config.maxContinuousWork || 180 * 60 * 1000; // 180 分钟
        
        // 启动监控
        this._startMonitoring();
    }

    /**
     * 开始工作会话
     */
    startWorkSession() {
        this.workStartTime = Date.now();
        this.state = 'monitoring';
        logger.personaAction('coordinator', '工作会话开始');
    }

    /**
     * 结束工作会话
     */
    endWorkSession() {
        if (this.workStartTime) {
            const duration = Date.now() - this.workStartTime;
            logger.personaAction('coordinator', '工作会话结束', { 
                duration: this._formatDuration(duration) 
            });
        }
        this.workStartTime = null;
        this.state = 'idle';
    }

    /**
     * 检查工作时长
     * @returns {object} 检查报告
     */
    checkWorkDuration() {
        if (!this.workStartTime) {
            return { status: 'NO_ACTIVE_SESSION' };
        }

        const elapsed = Date.now() - this.workStartTime;
        const sinceLastRest = this.lastRestTime 
            ? Date.now() - this.lastRestTime 
            : elapsed;

        const report = {
            elapsed,
            elapsedFormatted: this._formatDuration(elapsed),
            sinceLastRest,
            sinceLastRestFormatted: this._formatDuration(sinceLastRest),
            restLevel: this._getRestLevel(sinceLastRest),
            suggestion: null
        };

        // 生成休息建议
        if (sinceLastRest >= this.maxContinuousWork) {
            report.suggestion = {
                level: 'CRITICAL',
                action: 'FORCE_STOP',
                message: `⚠️ 已工作 ${report.sinceLastRestFormatted}，强制停止工作！请休息至少 30 分钟。`,
                restDuration: 30
            };
        } else if (sinceLastRest >= 120 * 60 * 1000) {
            report.suggestion = {
                level: 'HIGH',
                action: 'FORCE_REST',
                message: `已工作 ${report.sinceLastRestFormatted}，强制休息 20 分钟。建议散步或冥想。`,
                restDuration: 20
            };
        } else if (sinceLastRest >= 90 * 60 * 1000) {
            report.suggestion = {
                level: 'MEDIUM',
                action: 'FORCE_REST',
                message: `已工作 ${report.sinceLastRestFormatted}，强制休息 10 分钟。请离开屏幕，活动身体。`,
                restDuration: 10
            };
        } else if (sinceLastRest >= 60 * 60 * 1000) {
            report.suggestion = {
                level: 'LOW',
                action: 'SUGGEST_REST',
                message: `已工作 ${report.sinceLastRestFormatted}，建议休息 5 分钟。`,
                restDuration: 5
            };
        }

        if (report.suggestion) {
            this.restSuggestions.push({
                timestamp: new Date().toISOString(),
                ...report
            });
            logger.personaAction('coordinator', `休息建议：${report.suggestion.level}`, {
                message: report.suggestion.message
            });
        }

        return report;
    }

    /**
     * 记录休息
     */
    recordRest(durationMinutes) {
        this.lastRestTime = Date.now();
        logger.personaAction('coordinator', '休息记录', { duration: durationMinutes });
    }

    /**
     * 优先级仲裁
     * @param {string} conflictType - 冲突类型
     * @param {array} personas - 涉及的人格
     * @returns {object} 仲裁结果
     */
    async arbitrate(conflictType, personas) {
        logger.personaAction('coordinator', '开始优先级仲裁', { conflictType, personas });
        this.state = 'arbitrating';

        const arbitrationRules = {
            'executor_vs_critic': {
                winner: 'critic',
                reason: '质量 > 速度',
                action: '执行修复循环'
            },
            'executor_vs_planner': {
                winner: 'planner',
                reason: '方向 > 产出',
                action: '遵循规划者计划'
            },
            'executor_vs_learner': {
                winner: 'learner',
                reason: '进化 > 产出',
                action: '优先更新记忆'
            },
            'user_vs_coordinator': {
                winner: 'user',
                reason: '用户指令优先 (但记录风险)',
                action: '执行用户指令，记录风险'
            }
        };

        const rule = arbitrationRules[conflictType] || {
            winner: 'unknown',
            reason: '无匹配仲裁规则',
            action: '人工判断'
        };

        const result = {
            conflictType,
            personas,
            winner: rule.winner,
            reason: rule.reason,
            action: rule.action,
            arbitratedAt: new Date().toISOString()
        };

        this.arbitrations.push(result);

        logger.personaState('coordinator', '仲裁完成', {
            winner: rule.winner,
            reason: rule.reason
        });

        this.state = 'monitoring';
        return result;
    }

    /**
     * 检查人格负荷
     * @param {array} personaStatuses - 各人格状态
     * @returns {object} 负荷报告
     */
    checkPersonaLoad(personaStatuses) {
        const loadReport = {
            timestamp: new Date().toISOString(),
            overloaded: [],
            warnings: [],
            healthy: []
        };

        for (const status of personaStatuses) {
            // 简单负荷判断逻辑
            if (status.state === 'executing' || status.state === 'reviewing') {
                loadReport.healthy.push(status.persona);
            } else if (status.state === 'busy') {
                loadReport.warnings.push(status.persona);
            } else {
                loadReport.overloaded.push(status.persona);
            }
        }

        if (loadReport.overloaded.length > 0) {
            logger.warn('人格过载警告', 'coordinator', {
                overloaded: loadReport.overloaded
            });
        }

        return loadReport;
    }

    /**
     * 获取休息历史
     */
    getRestHistory() {
        return this.restSuggestions;
    }

    /**
     * 获取仲裁历史
     */
    getArbitrationHistory() {
        return this.arbitrations;
    }

    /**
     * 获取状态
     */
    getStatus() {
        const workDuration = this.workStartTime 
            ? Date.now() - this.workStartTime 
            : 0;

        return {
            persona: 'coordinator',
            state: this.state,
            workStartTime: this.workStartTime ? new Date(this.workStartTime).toISOString() : null,
            workDuration: this._formatDuration(workDuration),
            lastRestTime: this.lastRestTime ? new Date(this.lastRestTime).toISOString() : null,
            restSuggestionsCount: this.restSuggestions.length,
            arbitrationsCount: this.arbitrations.length
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        this.workStartTime = null;
        logger.personaState('coordinator', '已重置');
    }

    // ========== 私有方法 ==========

    /**
     * 启动定时监控
     */
    _startMonitoring() {
        setInterval(() => {
            if (this.state === 'monitoring') {
                this.checkWorkDuration();
            }
        }, this.checkInterval);

        logger.personaAction('coordinator', '定时监控已启动', {
            checkInterval: `${this.checkInterval / 60000}分钟`
        });
    }

    /**
     * 获取休息级别
     */
    _getRestLevel(duration) {
        if (duration >= this.maxContinuousWork) return 'CRITICAL';
        if (duration >= 120 * 60 * 1000) return 'HIGH';
        if (duration >= 90 * 60 * 1000) return 'MEDIUM';
        if (duration >= 60 * 60 * 1000) return 'LOW';
        return 'OK';
    }

    /**
     * 格式化时长
     */
    _formatDuration(ms) {
        const minutes = Math.floor(ms / 60000);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}小时${minutes % 60}分钟`;
        }
        return `${minutes}分钟`;
    }
}

module.exports = { Coordinator };

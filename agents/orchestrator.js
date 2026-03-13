/**
 * 7 人格协作引擎 (Orchestrator)
 * 
 * 职责:
 * - 协调 7 个人格的协作流程
 * - 管理人格状态切换
 * - 执行完整工作流
 * 
 * 工作流程:
 * 用户指令 → 规划者 → 执行者 → 批判者 → (≥85 分→学习者 | <85 分→执行者修复)
 *                              ↓
 *                        协调者 (每 60 分钟检查)
 *                              ↓
 *                        元认知 (每日/周/月监控)
 *                        
 * 创新者 (并行): 检测到重复/低效 → 提出创新方案
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

const { Planner } = require('./planner');
const { Executor } = require('./executor');
const { Critic } = require('./critic');
const { Learner } = require('./learner');
const { Coordinator } = require('./coordinator');
const { Innovator } = require('./innovator');
const { Metacognition } = require('./metacognition');

class Orchestrator {
    constructor(config = {}) {
        logger.info('初始化 7 人格协作引擎');
        
        // 初始化 7 个人格
        this.planner = new Planner();
        this.executor = new Executor(config);
        this.critic = new Critic(config);
        this.learner = new Learner(config);
        this.coordinator = new Coordinator(config);
        this.innovator = new Innovator(config);
        this.metacognition = new Metacognition(config);
        
        // 系统状态
        this.state = 'idle'; // idle, running, paused, stopped
        this.currentTask = null;
        this.taskHistory = [];
        
        // 配置
        this.maxFixIterations = config.maxFixIterations || 3;
        
        logger.info('7 人格协作引擎初始化完成');
    }

    /**
     * 执行完整任务流程
     * @param {string} task - 任务描述
     * @param {object} context - 上下文信息
     * @returns {Promise<object>} 任务结果
     */
    async executeTask(task, context = {}) {
        logger.info('开始执行任务', null, { task: task.substring(0, 50) });
        this.state = 'running';
        this.currentTask = { task, context, startedAt: new Date().toISOString() };
        
        // 启动协调者监控
        this.coordinator.startWorkSession();

        try {
            // ========== 1. 规划者 ==========
            logger.info('阶段 1: 规划者制定计划', 'orchestrator');
            const plan = await this.planner.plan(task, context);
            
            // 检查创新需求 (并行)
            const innovationCheck = await this.innovator.checkInnovationNeed({
                repeatCount: this._getTaskRepeatCount(task),
                efficiency: context.efficiency || 70,
                criticScore: context.lastCriticScore || 100
            });
            
            if (innovationCheck.status === 'INNOVATION_PROPOSED') {
                logger.info('创新者提出优化方案', 'orchestrator', {
                    proposals: innovationCheck.proposals.length
                });
            }

            // ========== 2. 执行者 ==========
            logger.info('阶段 2: 执行者执行任务', 'orchestrator');
            const executionResult = await this.executor.execute(plan, context);

            // ========== 3. 批判者 ==========
            logger.info('阶段 3: 批判者审查质量', 'orchestrator');
            const reviewReport = await this.critic.review(executionResult, plan);

            // ========== 4. 决策分支 ==========
            let learningResult = null;
            
            if (reviewReport.score >= 85) {
                // === 通过 → 学习者 ===
                logger.info(`批判者评分 ${reviewReport.score} ≥ 85，触发学习者`, 'orchestrator');
                learningResult = await this.learner.learn(reviewReport, executionResult, plan);
            } else {
                // === 未通过 → 修复循环 ===
                logger.warn(`批判者评分 ${reviewReport.score} < 85，触发修复循环`, 'orchestrator');
                
                const fixResult = await this._fixLoop(plan, executionResult, reviewReport);
                
                // 修复后重新审查
                const secondReview = await this.critic.review(fixResult, plan);
                
                if (secondReview.score >= 85) {
                    learningResult = await this.learner.learn(secondReview, fixResult, plan);
                } else {
                    logger.error('修复后仍未通过，任务失败', 'orchestrator');
                }
            }

            // ========== 5. 协调者检查 ==========
            const restCheck = this.coordinator.checkWorkDuration();
            if (restCheck.suggestion) {
                logger.warn('协调者休息建议', 'orchestrator', {
                    level: restCheck.suggestion.level,
                    message: restCheck.suggestion.message
                });
            }

            // ========== 6. 元认知监控 (如果是每日检查时间) ==========
            if (this._isDailyCheckTime()) {
                const personaStatuses = this.getAllPersonaStatuses();
                const healthReport = await this.metacognition.healthCheck(personaStatuses);
                logger.info('元认知健康检查完成', 'orchestrator', {
                    overallScore: healthReport.overallScore,
                    status: healthReport.overallStatus
                });
            }

            // 任务完成
            const taskResult = {
                taskId: `task_${Date.now()}`,
                task,
                plan,
                executionResult,
                reviewReport,
                learningResult,
                completedAt: new Date().toISOString(),
                status: reviewReport.score >= 85 ? 'SUCCESS' : 'FAILED'
            };

            this.taskHistory.push(taskResult);
            this.state = 'idle';
            
            logger.info('任务执行完成', 'orchestrator', {
                taskId: taskResult.taskId,
                status: taskResult.status,
                score: reviewReport.score
            });

            return taskResult;

        } catch (error) {
            logger.error('任务执行失败', 'orchestrator', { error: error.message });
            this.state = 'idle';
            throw error;
        }
    }

    /**
     * 修复循环
     */
    async _fixLoop(plan, executionResult, reviewReport) {
        let currentResult = executionResult;
        let iterations = 0;

        while (iterations < this.maxFixIterations) {
            iterations++;
            logger.info(`修复循环第 ${iterations} 次迭代`, 'orchestrator');

            // 执行者修复 - 传递批判者建议
            currentResult = await this.executor.execute(plan, {
                ...plan.context,
                fixIssues: reviewReport.issues,
                suggestions: reviewReport.suggestions,
                previousResult: currentResult
            });

            // 重新审查
            reviewReport = await this.critic.review(currentResult, plan);

            if (reviewReport.score >= 85) {
                logger.info(`修复后评分 ${reviewReport.score}，通过`, 'orchestrator');
                break;
            }

            logger.warn(`修复后评分 ${reviewReport.score}，仍低于 85`, 'orchestrator');
        }

        if (iterations >= this.maxFixIterations) {
            logger.error('达到最大修复次数', 'orchestrator', { iterations });
        }

        return currentResult;
    }

    /**
     * 获取所有人格状态
     */
    getAllPersonaStatuses() {
        return [
            this.planner.getStatus(),
            this.executor.getStatus(),
            this.critic.getStatus(),
            this.learner.getStatus(),
            this.coordinator.getStatus(),
            this.innovator.getStatus(),
            this.metacognition.getStatus()
        ];
    }

    /**
     * 获取系统状态
     */
    getSystemStatus() {
        return {
            state: this.state,
            currentTask: this.currentTask ? {
                task: this.currentTask.task.substring(0, 50),
                startedAt: this.currentTask.startedAt
            } : null,
            taskHistoryCount: this.taskHistory.length,
            personas: this.getAllPersonaStatuses()
        };
    }

    /**
     * 重置所有人格
     */
    resetAllPersonas() {
        logger.info('重置所有人格', 'orchestrator');
        this.planner.reset();
        this.executor.reset();
        this.critic.reset();
        this.learner.reset();
        this.coordinator.reset();
        this.innovator.reset();
        this.metacognition.reset();
        this.state = 'idle';
        this.currentTask = null;
    }

    // ========== 私有方法 ==========

    _getTaskRepeatCount(task) {
        // 简单计数逻辑
        return this.taskHistory.filter(t => t.task === task).length;
    }

    _isDailyCheckTime() {
        const now = new Date();
        const hour = now.getHours();
        return hour === 23; // 23:00
    }
}

module.exports = { Orchestrator };

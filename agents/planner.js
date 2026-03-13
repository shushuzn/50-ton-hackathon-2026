/**
 * 规划者 (Planner) - 制定研究计划、分解任务
 * 
 * 职责:
 * - 分析用户请求
 * - 制定执行计划
 * - 分配子任务
 * - 设置优先级
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class Planner {
    constructor() {
        this.state = 'idle'; // idle, planning, completed
        this.currentPlan = null;
    }

    /**
     * 分析任务并制定计划
     * @param {string} task - 任务描述
     * @param {object} context - 上下文信息
     * @returns {Promise<object>} 计划对象
     */
    async plan(task, context = {}) {
        logger.personaAction('planner', '开始制定计划', { task: task.substring(0, 50) });
        this.state = 'planning';

        try {
            // 任务类型识别
            const taskType = this._identifyTaskType(task);
            
            // 生成子任务
            const subTasks = this._generateSubTasks(taskType, task);
            
            // 设置优先级
            const prioritizedTasks = this._prioritizeTasks(subTasks);
            
            // 估算时间
            const estimatedTime = this._estimateTime(prioritizedTasks);
            
            this.currentPlan = {
                id: `plan_${Date.now()}`,
                taskType,
                originalTask: task,
                subTasks: prioritizedTasks,
                estimatedTime,
                createdAt: new Date().toISOString(),
                context
            };

            logger.personaState('planner', '计划完成', {
                taskType,
                subTaskCount: prioritizedTasks.length,
                estimatedTime
            });

            this.state = 'completed';
            return this.currentPlan;

        } catch (error) {
            logger.error('规划失败', 'planner', { error: error.message });
            this.state = 'idle';
            throw error;
        }
    }

    /**
     * 识别任务类型
     */
    _identifyTaskType(task) {
        const lowerTask = task.toLowerCase();
        
        if (lowerTask.includes('pdf') || lowerTask.includes('论文') || lowerTask.includes('paper')) {
            return 'paper_analysis';
        }
        if (lowerTask.includes('趋势') || lowerTask.includes('trend')) {
            return 'trend_analysis';
        }
        if (lowerTask.includes('总结') || lowerTask.includes('summary')) {
            return 'summary';
        }
        if (lowerTask.includes('问题') || lowerTask.includes('question')) {
            return 'question_answering';
        }
        
        return 'general';
    }

    /**
     * 生成子任务
     */
    _generateSubTasks(taskType, task) {
        const taskTemplates = {
            paper_analysis: [
                { id: 1, name: '下载/解析 PDF', priority: 1, estimatedMinutes: 2 },
                { id: 2, name: '提取标题和摘要', priority: 2, estimatedMinutes: 1 },
                { id: 3, name: '识别关键发现', priority: 3, estimatedMinutes: 2 },
                { id: 4, name: '分析方法论', priority: 4, estimatedMinutes: 2 },
                { id: 5, name: '生成结构化报告', priority: 5, estimatedMinutes: 2 }
            ],
            trend_analysis: [
                { id: 1, name: '检索领域文献', priority: 1, estimatedMinutes: 3 },
                { id: 2, name: '提取关键趋势', priority: 2, estimatedMinutes: 2 },
                { id: 3, name: '整理时间线', priority: 3, estimatedMinutes: 2 },
                { id: 4, name: '生成趋势报告', priority: 4, estimatedMinutes: 2 }
            ],
            summary: [
                { id: 1, name: '提取核心内容', priority: 1, estimatedMinutes: 1 },
                { id: 2, name: '识别关键点', priority: 2, estimatedMinutes: 1 },
                { id: 3, name: '生成摘要', priority: 3, estimatedMinutes: 2 }
            ],
            question_answering: [
                { id: 1, name: '理解问题', priority: 1, estimatedMinutes: 1 },
                { id: 2, name: '检索相关知识', priority: 2, estimatedMinutes: 2 },
                { id: 3, name: '组织答案', priority: 3, estimatedMinutes: 2 }
            ],
            general: [
                { id: 1, name: '分析任务', priority: 1, estimatedMinutes: 1 },
                { id: 2, name: '执行任务', priority: 2, estimatedMinutes: 3 },
                { id: 3, name: '验证结果', priority: 3, estimatedMinutes: 1 }
            ]
        };

        return taskTemplates[taskType] || taskTemplates.general;
    }

    /**
     * 优先级排序
     */
    _prioritizeTasks(tasks) {
        return [...tasks].sort((a, b) => a.priority - b.priority);
    }

    /**
     * 估算总时间
     */
    _estimateTime(tasks) {
        return tasks.reduce((total, task) => total + task.estimatedMinutes, 0);
    }

    /**
     * 获取当前计划
     */
    getCurrentPlan() {
        return this.currentPlan;
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            persona: 'planner',
            state: this.state,
            hasPlan: !!this.currentPlan,
            planId: this.currentPlan?.id
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        this.currentPlan = null;
        logger.personaState('planner', '已重置');
    }
}

module.exports = { Planner };

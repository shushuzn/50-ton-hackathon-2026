/**
 * 7 人格 Agent 系统索引
 * 
 * 导出所有 Agent 模块
 */

const { Planner } = require('./planner');
const { Executor } = require('./executor');
const { Critic } = require('./critic');
const { Learner } = require('./learner');
const { Coordinator } = require('./coordinator');
const { Innovator } = require('./innovator');
const { Metacognition } = require('./metacognition');
const { Orchestrator } = require('./orchestrator');

module.exports = {
    // 7 个人格
    Planner,
    Executor,
    Critic,
    Learner,
    Coordinator,
    Innovator,
    Metacognition,
    
    // 协作引擎
    Orchestrator
};

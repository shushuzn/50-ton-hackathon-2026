/**
 * 记忆索引和搜索
 * 
 * 功能:
 * - 统一记忆访问接口
 * - 跨记忆类型搜索
 * - 记忆关联分析
 */

const { getLongTermMemory } = require('./long-term');
const { getSessionStore } = require('./session-store');
const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class MemoryIndex {
    constructor() {
        this.longTerm = getLongTermMemory();
        this.session = getSessionStore();
        
        logger.info('记忆索引初始化', 'memory-index');
    }

    /**
     * 存储记忆 (自动选择存储类型)
     * @param {string} type - 类型 (long-term / session)
     * @param {string} category - 分类
     * @param {Object} data - 数据
     * @param {Object} metadata - 元数据
     */
    async store(type, category, data, metadata = {}) {
        if (type === 'long-term') {
            return await this.longTerm.store(category, data, metadata);
        } else if (type === 'session') {
            const key = `${category}_${Date.now()}`;
            return this.session.set(key, { category, data, metadata });
        } else {
            return {
                success: false,
                error: '未知存储类型'
            };
        }
    }

    /**
     * 搜索记忆
     * @param {Object} query - 查询条件
     */
    async search(query) {
        const results = {
            longTerm: [],
            session: []
        };

        // 搜索长期记忆
        if (query.searchLongTerm !== false) {
            const ltResult = await this.longTerm.search(query);
            if (ltResult.success) {
                results.longTerm = ltResult.results;
            }
        }

        // 搜索会话记忆
        if (query.searchSession !== false) {
            const sessionResult = this.session.getAll();
            if (sessionResult.success) {
                const sessionData = sessionResult.data;
                
                // 简单关键词匹配
                if (query.keyword) {
                    for (const [key, value] of Object.entries(sessionData)) {
                        const str = JSON.stringify(value).toLowerCase();
                        if (str.includes(query.keyword.toLowerCase())) {
                            results.session.push({
                                key: key,
                                preview: str.substring(0, 200)
                            });
                        }
                    }
                } else {
                    results.session = Object.keys(sessionData).map(key => ({
                        key: key,
                        preview: JSON.stringify(sessionData[key]).substring(0, 200)
                    }));
                }
            }
        }

        logger.info('记忆搜索完成', 'memory-index', {
            longTermCount: results.longTerm.length,
            sessionCount: results.session.length
        });

        return {
            success: true,
            results: results,
            total: results.longTerm.length + results.session.length
        };
    }

    /**
     * 获取相关记忆
     * @param {string} memoryId - 记忆 ID
     * @param {number} limit - 数量限制
     */
    async getRelated(memoryId, limit = 5) {
        try {
            // 获取源记忆
            const sourceResult = await this.longTerm.retrieve(memoryId);
            
            if (!sourceResult.success) {
                return {
                    success: false,
                    error: '记忆不存在'
                };
            }

            const source = sourceResult.memory;
            
            // 基于标签搜索相关记忆
            const tags = source.tags || [];
            if (tags.length === 0) {
                return {
                    success: true,
                    related: [],
                    count: 0
                };
            }

            const searchResult = await this.longTerm.search({
                tags: tags,
                fromDate: source.metadata.createdAt - 7 * 24 * 60 * 60 * 1000 // 7 天内
            });

            const related = searchResult.results
                .filter(r => r.memoryId !== memoryId)
                .slice(0, limit);

            logger.info('相关记忆检索完成', 'memory-index', {
                sourceId: memoryId,
                relatedCount: related.length
            });

            return {
                success: true,
                related: related,
                count: related.length
            };
        } catch (error) {
            logger.error('获取相关记忆失败', 'memory-index', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取记忆统计
     */
    getStatistics() {
        const ltStats = this.longTerm.getStatistics();
        const sessionStats = {
            currentSession: this.session.getCurrentSessionId(),
            sessionDataCount: this.session.getAll().success ? 
                Object.keys(this.session.getAll().data || {}).length : 0
        };

        return {
            longTerm: ltStats,
            session: sessionStats,
            total: ltStats.total + sessionStats.sessionDataCount
        };
    }

    /**
     * 导出所有记忆
     */
    async exportAll() {
        const allMemories = [];
        
        // 导出长期记忆
        const ltMemories = this.longTerm.getAll();
        for (const memory of ltMemories) {
            const result = await this.longTerm.retrieve(memory.memoryId);
            if (result.success) {
                allMemories.push(result.memory);
            }
        }

        // 导出会话记忆
        const sessionResult = this.session.getAll();
        if (sessionResult.success) {
            allMemories.push({
                type: 'session',
                sessionId: this.session.getCurrentSessionId(),
                data: sessionResult.data
            });
        }

        return {
            success: true,
            memories: allMemories,
            count: allMemories.length
        };
    }
}

// 单例模式
let instance = null;

function getMemoryIndex() {
    if (!instance) {
        instance = new MemoryIndex();
    }
    return instance;
}

module.exports = {
    MemoryIndex,
    getMemoryIndex
};

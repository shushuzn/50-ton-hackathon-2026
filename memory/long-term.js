/**
 * 长期记忆存储
 * 
 * 功能:
 * - JSON 文件存储记忆
 * - 记忆分类 (任务/经验/洞察)
 * - 记忆检索和搜索
 * - 自动备份
 */

const fs = require('fs');
const path = require('path');
const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class LongTermMemory {
    constructor(basePath = null) {
        this.basePath = basePath || path.join(__dirname, '..', 'memory', 'long-term');
        this.memoryIndex = new Map(); // 内存索引
        
        // 确保目录存在
        if (!fs.existsSync(this.basePath)) {
            fs.mkdirSync(this.basePath, { recursive: true });
        }
        
        // 加载现有记忆
        this._loadIndex();
        
        logger.info('长期记忆初始化', 'long-term-memory', {
            basePath: this.basePath,
            loadedCount: this.memoryIndex.size
        });
    }

    /**
     * 存储记忆
     * @param {string} category - 分类 (task/experience/insight)
     * @param {Object} data - 记忆数据
     * @param {Object} metadata - 元数据
     */
    async store(category, data, metadata = {}) {
        try {
            const memoryId = this._generateId(category);
            const timestamp = Date.now();
            
            const memory = {
                memoryId: memoryId,
                category: category,
                data: data,
                metadata: {
                    ...metadata,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                    version: 1
                },
                tags: metadata.tags || []
            };

            // 保存到文件
            const filePath = this._getFilePath(memoryId);
            fs.writeFileSync(filePath, JSON.stringify(memory, null, 2), 'utf8');
            
            // 更新索引
            this.memoryIndex.set(memoryId, {
                category: category,
                filePath: filePath,
                createdAt: timestamp,
                tags: memory.tags
            });

            logger.info('记忆已存储', 'long-term-memory', {
                memoryId: memoryId,
                category: category
            });

            return {
                success: true,
                memoryId: memoryId,
                category: category
            };
        } catch (error) {
            logger.error('存储记忆失败', 'long-term-memory', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 检索记忆
     * @param {string} memoryId - 记忆 ID
     */
    async retrieve(memoryId) {
        try {
            const indexEntry = this.memoryIndex.get(memoryId);
            
            if (!indexEntry) {
                return {
                    success: false,
                    error: '记忆不存在'
                };
            }

            const content = fs.readFileSync(indexEntry.filePath, 'utf8');
            const memory = JSON.parse(content);

            logger.info('记忆已检索', 'long-term-memory', { memoryId });

            return {
                success: true,
                memory: memory
            };
        } catch (error) {
            logger.error('检索记忆失败', 'long-term-memory', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 搜索记忆
     * @param {Object} query - 查询条件
     */
    search(query) {
        try {
            const results = [];

            for (const [memoryId, index] of this.memoryIndex.entries()) {
                let match = true;

                // 分类过滤
                if (query.category && index.category !== query.category) {
                    match = false;
                }

                // 标签过滤
                if (query.tags && query.tags.length > 0) {
                    const hasTag = query.tags.some(tag => index.tags.includes(tag));
                    if (!hasTag) {
                        match = false;
                    }
                }

                // 时间范围过滤
                if (query.fromDate && index.createdAt < query.fromDate) {
                    match = false;
                }
                if (query.toDate && index.createdAt > query.toDate) {
                    match = false;
                }

                if (match) {
                    results.push({
                        memoryId: memoryId,
                        category: index.category,
                        createdAt: index.createdAt,
                        tags: index.tags
                    });
                }
            }

            // 按时间排序
            results.sort((a, b) => b.createdAt - a.createdAt);

            logger.info('记忆搜索完成', 'long-term-memory', {
                query: JSON.stringify(query),
                resultsCount: results.length
            });

            return {
                success: true,
                results: results,
                count: results.length
            };
        } catch (error) {
            logger.error('搜索记忆失败', 'long-term-memory', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 更新记忆
     * @param {string} memoryId - 记忆 ID
     * @param {Object} data - 新数据
     */
    async update(memoryId, data) {
        try {
            const retrieveResult = await this.retrieve(memoryId);
            
            if (!retrieveResult.success) {
                return retrieveResult;
            }

            const memory = retrieveResult.memory;
            memory.data = { ...memory.data, ...data };
            memory.metadata.updatedAt = Date.now();
            memory.metadata.version++;

            // 保存更新
            const filePath = this._getFilePath(memoryId);
            fs.writeFileSync(filePath, JSON.stringify(memory, null, 2), 'utf8');

            logger.info('记忆已更新', 'long-term-memory', {
                memoryId: memoryId,
                version: memory.metadata.version
            });

            return {
                success: true,
                memoryId: memoryId,
                version: memory.metadata.version
            };
        } catch (error) {
            logger.error('更新记忆失败', 'long-term-memory', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 删除记忆
     * @param {string} memoryId - 记忆 ID
     */
    async delete(memoryId) {
        try {
            const indexEntry = this.memoryIndex.get(memoryId);
            
            if (!indexEntry) {
                return {
                    success: false,
                    error: '记忆不存在'
                };
            }

            // 删除文件
            fs.unlinkSync(indexEntry.filePath);
            
            // 删除索引
            this.memoryIndex.delete(memoryId);

            logger.info('记忆已删除', 'long-term-memory', { memoryId });

            return {
                success: true,
                memoryId: memoryId
            };
        } catch (error) {
            logger.error('删除记忆失败', 'long-term-memory', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取所有记忆
     */
    getAll(category = null) {
        const results = [];

        for (const [memoryId, index] of this.memoryIndex.entries()) {
            if (!category || index.category === category) {
                results.push({
                    memoryId: memoryId,
                    category: index.category,
                    createdAt: index.createdAt,
                    tags: index.tags
                });
            }
        }

        return results.sort((a, b) => b.createdAt - a.createdAt);
    }

    /**
     * 加载索引
     */
    _loadIndex() {
        try {
            const files = fs.readdirSync(this.basePath);
            
            for (const file of files) {
                if (file.endsWith('.json')) {
                    const filePath = path.join(this.basePath, file);
                    const content = fs.readFileSync(filePath, 'utf8');
                    const memory = JSON.parse(content);
                    
                    this.memoryIndex.set(memory.memoryId, {
                        category: memory.category,
                        filePath: filePath,
                        createdAt: memory.metadata.createdAt,
                        tags: memory.tags || []
                    });
                }
            }

            logger.info('记忆索引加载完成', 'long-term-memory', {
                count: this.memoryIndex.size
            });
        } catch (error) {
            logger.error('加载索引失败', 'long-term-memory', {
                error: error?.message || String(error)
            });
        }
    }

    /**
     * 生成记忆 ID
     */
    _generateId(category) {
        const prefix = category.substring(0, 3).toUpperCase();
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 获取文件路径
     */
    _getFilePath(memoryId) {
        return path.join(this.basePath, `${memoryId}.json`);
    }

    /**
     * 获取统计信息
     */
    getStatistics() {
        const memories = Array.from(this.memoryIndex.values());
        
        return {
            total: memories.length,
            byCategory: {
                task: memories.filter(m => m.category === 'task').length,
                experience: memories.filter(m => m.category === 'experience').length,
                insight: memories.filter(m => m.category === 'insight').length
            }
        };
    }
}

// 单例模式
let instance = null;

function getLongTermMemory() {
    if (!instance) {
        instance = new LongTermMemory();
    }
    return instance;
}

module.exports = {
    LongTermMemory,
    getLongTermMemory
};

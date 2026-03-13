/**
 * 会话记忆存储
 * 
 * 功能:
 * - 会话期间临时记忆
 * - 自动持久化到长期记忆
 * - 会话恢复
 */

const fs = require('fs');
const path = require('path');
const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class SessionStore {
    constructor(sessionDir = null) {
        this.sessionDir = sessionDir || path.join(__dirname, '..', 'memory', 'sessions');
        this.currentSession = null;
        this.sessionData = new Map();
        
        // 确保目录存在
        if (!fs.existsSync(this.sessionDir)) {
            fs.mkdirSync(this.sessionDir, { recursive: true });
        }
        
        logger.info('会话存储初始化', 'session-store', {
            sessionDir: this.sessionDir
        });
    }

    /**
     * 开始新会话
     */
    startSession(sessionId = null) {
        const id = sessionId || `session_${Date.now()}`;
        
        this.currentSession = {
            sessionId: id,
            startedAt: Date.now(),
            lastActivity: Date.now(),
            data: {},
            memoryCount: 0
        };
        
        this.sessionData.set(id, this.currentSession);
        
        logger.info('会话已启动', 'session-store', {
            sessionId: id
        });

        return {
            success: true,
            sessionId: id
        };
    }

    /**
     * 获取当前会话 ID
     */
    getCurrentSessionId() {
        return this.currentSession ? this.currentSession.sessionId : null;
    }

    /**
     * 存储会话数据
     * @param {string} key - 键
     * @param {any} value - 值
     */
    set(key, value) {
        if (!this.currentSession) {
            return {
                success: false,
                error: '会话未启动'
            };
        }

        this.currentSession.data[key] = value;
        this.currentSession.lastActivity = Date.now();
        this.currentSession.memoryCount++;

        logger.debug('会话数据已存储', 'session-store', {
            key: key,
            sessionId: this.currentSession.sessionId
        });

        return {
            success: true,
            key: key
        };
    }

    /**
     * 获取会话数据
     * @param {string} key - 键
     */
    get(key) {
        if (!this.currentSession) {
            return {
                success: false,
                error: '会话未启动'
            };
        }

        const value = this.currentSession.data[key];
        
        return {
            success: true,
            value: value
        };
    }

    /**
     * 获取所有会话数据
     */
    getAll() {
        if (!this.currentSession) {
            return {
                success: false,
                error: '会话未启动'
            };
        }

        return {
            success: true,
            data: this.currentSession.data
        };
    }

    /**
     * 持久化会话到文件
     */
    persist() {
        if (!this.currentSession) {
            return {
                success: false,
                error: '会话未启动'
            };
        }

        try {
            const filePath = this._getSessionFilePath(this.currentSession.sessionId);
            fs.writeFileSync(filePath, JSON.stringify(this.currentSession, null, 2), 'utf8');
            
            logger.info('会话已持久化', 'session-store', {
                sessionId: this.currentSession.sessionId,
                memoryCount: this.currentSession.memoryCount
            });

            return {
                success: true,
                sessionId: this.currentSession.sessionId
            };
        } catch (error) {
            logger.error('持久化会话失败', 'session-store', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 恢复会话
     * @param {string} sessionId - 会话 ID
     */
    restoreSession(sessionId) {
        try {
            const filePath = this._getSessionFilePath(sessionId);
            
            if (!fs.existsSync(filePath)) {
                return {
                    success: false,
                    error: '会话文件不存在'
                };
            }

            const content = fs.readFileSync(filePath, 'utf8');
            const session = JSON.parse(content);
            
            this.currentSession = session;
            this.sessionData.set(sessionId, session);

            logger.info('会话已恢复', 'session-store', {
                sessionId: sessionId,
                memoryCount: session.memoryCount
            });

            return {
                success: true,
                session: session
            };
        } catch (error) {
            logger.error('恢复会话失败', 'session-store', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 结束会话
     */
    endSession() {
        if (!this.currentSession) {
            return {
                success: false,
                error: '会话未启动'
            };
        }

        // 持久化
        this.persist();

        const sessionId = this.currentSession.sessionId;
        this.currentSession.endedAt = Date.now();
        
        logger.info('会话已结束', 'session-store', {
            sessionId: sessionId,
            duration: this.currentSession.endedAt - this.currentSession.startedAt
        });

        return {
            success: true,
            sessionId: sessionId
        };
    }

    /**
     * 获取会话历史
     */
    getSessionHistory(limit = 10) {
        try {
            const files = fs.readdirSync(this.sessionDir)
                .filter(f => f.endsWith('.json'))
                .sort()
                .reverse()
                .slice(0, limit);

            const sessions = [];
            for (const file of files) {
                const filePath = path.join(this.sessionDir, file);
                const content = fs.readFileSync(filePath, 'utf8');
                const session = JSON.parse(content);
                
                sessions.push({
                    sessionId: session.sessionId,
                    startedAt: session.startedAt,
                    endedAt: session.endedAt,
                    memoryCount: session.memoryCount
                });
            }

            return {
                success: true,
                sessions: sessions
            };
        } catch (error) {
            logger.error('获取会话历史失败', 'session-store', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取会话文件路径
     */
    _getSessionFilePath(sessionId) {
        return path.join(this.sessionDir, `${sessionId}.json`);
    }

    /**
     * 清理旧会话 (保留最近 N 个)
     */
    cleanup(keepCount = 10) {
        try {
            const files = fs.readdirSync(this.sessionDir)
                .filter(f => f.endsWith('.json'))
                .sort();

            const toDelete = files.slice(0, -keepCount);
            
            for (const file of toDelete) {
                fs.unlinkSync(path.join(this.sessionDir, file));
            }

            logger.info('会话清理完成', 'session-store', {
                deleted: toDelete.length,
                kept: keepCount
            });

            return {
                success: true,
                deleted: toDelete.length
            };
        } catch (error) {
            logger.error('清理会话失败', 'session-store', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// 单例模式
let instance = null;

function getSessionStore() {
    if (!instance) {
        instance = new SessionStore();
    }
    return instance;
}

module.exports = {
    SessionStore,
    getSessionStore
};

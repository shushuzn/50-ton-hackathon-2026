/**
 * 日志工具
 * 用于 7 人格系统的统一日志输出
 */

const LOG_LEVELS = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3
};

const COLORS = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

const PERSONA_COLORS = {
    planner: COLORS.blue,
    executor: COLORS.green,
    critic: COLORS.red,
    learner: COLORS.cyan,
    coordinator: COLORS.yellow,
    innovator: COLORS.magenta,
    metacognition: COLORS.magenta
};

class Logger {
    constructor(level = 'INFO') {
        this.level = LOG_LEVELS[level] || LOG_LEVELS.INFO;
        this.prefix = '🐾 OpenClaw';
    }

    _formatTime() {
        return new Date().toLocaleTimeString('zh-CN', { hour12: false });
    }

    _log(level, color, persona, message, data = null) {
        if (LOG_LEVELS[level] < this.level) return;

        const time = this._formatTime();
        const personaColor = persona ? PERSONA_COLORS[persona] || COLORS.reset : COLORS.reset;
        const personaTag = persona ? `[${persona.toUpperCase()}]` : '';
        
        let logLine = `${COLORS.cyan}[${time}]${COLORS.reset} ${this.prefix} ${color}[${level}]${COLORS.reset}`;
        
        if (personaTag) {
            logLine += ` ${personaColor}${personaTag}${COLORS.reset}`;
        }
        
        logLine += ` - ${message}`;
        
        console.log(logLine);
        
        if (data) {
            console.log(COLORS.yellow + JSON.stringify(data, null, 2) + COLORS.reset);
        }
    }

    debug(message, data = null) {
        this._log('DEBUG', COLORS.cyan, null, message, data);
    }

    info(message, persona = null, data = null) {
        this._log('INFO', COLORS.green, persona, message, data);
    }

    warn(message, persona = null, data = null) {
        this._log('WARN', COLORS.yellow, persona, message, data);
    }

    error(message, persona = null, data = null) {
        this._log('ERROR', COLORS.red, persona, message, data);
    }

    // 人格专用日志
    personaAction(persona, action, data = null) {
        this._log('INFO', COLORS.green, persona, action, data);
    }

    personaState(persona, state, data = null) {
        this._log('INFO', COLORS.cyan, persona, `状态：${state}`, data);
    }
}

module.exports = { Logger, LOG_LEVELS, COLORS };

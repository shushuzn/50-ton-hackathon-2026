/**
 * OpenAI API 客户端
 * 
 * 功能:
 * - 调用 OpenAI GPT 模型
 * - 支持多种任务类型 (摘要/分析/评分等)
 * - 错误处理和重试机制
 */

const fetch = require('node-fetch');
const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class OpenAIClient {
    constructor(config = {}) {
        this.apiKey = config.apiKey || process.env.OPENAI_API_KEY;
        this.baseUrl = 'https://api.openai.com/v1';
        this.model = config.model || 'gpt-4o-mini';
        this.state = 'idle';
        this.requestCount = 0;
    }

    /**
     * 调用 OpenAI API
     * @param {string} taskType - 任务类型
     * @param {string} content - 输入内容
     * @param {object} options - 额外选项
     * @returns {Promise<object>} API 响应
     */
    async call(taskType, content, options = {}) {
        if (!this.apiKey) {
            throw new Error('OpenAI API Key 未配置');
        }

        logger.personaAction('executor', '调用 OpenAI API', { taskType, model: this.model });
        this.state = 'calling';
        this.requestCount++;

        try {
            // 构建 prompt
            const prompt = this._buildPrompt(taskType, content, options);

            // 调用 API
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: this._getSystemPrompt(taskType)
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: options.temperature || 0.3,
                    max_tokens: options.maxTokens || 2000
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(`OpenAI API 错误：${error.error?.message || response.statusText}`);
            }

            const data = await response.json();
            const result = this._parseResponse(taskType, data.choices[0].message.content);

            logger.personaAction('executor', 'OpenAI API 调用完成', {
                taskType,
                tokens: data.usage?.total_tokens
            });

            this.state = 'completed';
            return result;

        } catch (error) {
            logger.error('OpenAI API 调用失败', 'executor', { error: error.message });
            this.state = 'error';
            throw error;
        }
    }

    /**
     * 构建 Prompt
     */
    _buildPrompt(taskType, content, options) {
        // 类型检查：确保 content 是字符串
        const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
        
        const prompts = {
            extract_title_abstract: `请从以下论文内容中提取标题和摘要：\n\n${contentStr.substring(0, 3000)}`,
            
            identify_key_findings: `请从以下论文内容中识别关键发现 (3-5 条)：\n\n${contentStr.substring(0, 3000)}`,
            
            analyze_methodology: `请分析以下论文的研究方法论：\n\n${contentStr.substring(0, 3000)}`,
            
            generate_summary: `请为以下内容生成简洁摘要 (200 字以内)：\n\n${contentStr.substring(0, 2000)}`,
            
            evaluate_quality: `请评估以下分析结果的质量，按 5 个维度评分 (各 20 分):\n- 完整性\n- 准确性\n- 清晰度\n- 深度\n- 可操作性\n\n分析内容：\n${contentStr.substring(0, 3000)}`,
            
            suggest_improvements: `请针对以下分析结果提出改进建议：\n\n${contentStr.substring(0, 2000)}`,
            
            answer_question: `请回答以下问题：\n\n问题：${options.question}\n\n参考内容：\n${contentStr.substring(0, 3000)}`
        };

        return prompts[taskType] || `请处理以下内容：\n\n${contentStr.substring(0, 2000)}`;
    }

    /**
     * 获取 System Prompt
     */
    _getSystemPrompt(taskType) {
        const systemPrompts = {
            extract_title_abstract: '你是一个学术论文分析助手，擅长从论文中提取标题和摘要。请准确提取，保持原文格式。',
            
            identify_key_findings: '你是一个科研分析专家，擅长识别论文的关键发现。请列出 3-5 条最重要的发现，每条简洁明了。',
            
            analyze_methodology: '你是一个研究方法论专家，擅长分析学术研究的方法。请详细说明研究设计、数据收集和分析方法。',
            
            generate_summary: '你是一个专业摘要生成器，擅长生成简洁准确的内容摘要。请用 200 字以内概括核心内容。',
            
            evaluate_quality: '你是一个严格的质量评估专家，擅长评估分析报告的质量。请客观评分并提供详细理由。',
            
            suggest_improvements: '你是一个改进建议专家，擅长发现不足并提出建设性建议。请提供具体可执行的改进方案。',
            
            answer_question: '你是一个知识渊博的研究助手，擅长基于给定内容准确回答问题。请确保答案有依据。'
        };

        return systemPrompts[taskType] || '你是一个 AI 助手，请帮助用户处理任务。';
    }

    /**
     * 解析响应
     */
    _parseResponse(taskType, content) {
        // 尝试解析 JSON 格式响应
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (e) {
            // 不是 JSON 格式，返回原始内容
        }

        // 根据任务类型结构化响应
        const parsers = {
            extract_title_abstract: () => {
                const lines = content.split('\n').filter(l => l.trim());
                return {
                    title: lines[0]?.replace(/^标题 [:：]?\s*/i, '') || '',
                    abstract: lines.slice(1).join('\n').replace(/^摘要 [:：]?\s*/i, '') || ''
                };
            },
            
            identify_key_findings: () => {
                const findings = content.split(/\n|\.|;/)
                    .filter(l => l.trim() && l.length > 10)
                    .slice(0, 5)
                    .map(l => l.replace(/^[-*•\d.]+\s*/, '').trim());
                return { findings };
            },
            
            evaluate_quality: () => {
                // 尝试提取分数
                const scoreMatch = content.match(/(\d+)\s*分/);
                return {
                    evaluation: content,
                    score: scoreMatch ? parseInt(scoreMatch[1]) : null
                };
            }
        };

        if (parsers[taskType]) {
            return parsers[taskType]();
        }

        return { content };
    }

    /**
     * 获取使用统计
     */
    getStats() {
        return {
            requestCount: this.requestCount,
            state: this.state
        };
    }

    /**
     * 重置状态
     */
    reset() {
        this.state = 'idle';
        this.requestCount = 0;
    }
}

module.exports = { OpenAIClient };

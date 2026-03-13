/**
 * PDF 解析器
 * 
 * 功能:
 * - 从 PDF 文件提取文本
 * - 支持 Buffer 和文件路径输入
 * - 返回结构化文本内容
 */

const pdf = require('pdf-parse');
const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

class PdfParser {
    constructor() {
        this.state = 'idle';
    }

    /**
     * 解析 PDF 文件
     * @param {Buffer|string} input - PDF Buffer 或文件路径
     * @returns {Promise<object>} 解析结果
     */
    async parse(input) {
        logger.personaAction('executor', '解析 PDF 文件');
        this.state = 'parsing';

        try {
            let data;

            if (Buffer.isBuffer(input)) {
                data = await pdf(input);
            } else if (typeof input === 'string') {
                // 文件路径
                const fs = require('fs').promises;
                const buffer = await fs.readFile(input);
                data = await pdf(buffer);
            } else {
                throw new Error('不支持的输入类型，需要 Buffer 或文件路径');
            }

            const result = {
                status: 'success',
                text: data.text,
                pageCount: data.numpages,
                info: data.info,
                version: data.version,
                parsedAt: new Date().toISOString()
            };

            logger.personaAction('executor', 'PDF 解析完成', {
                pageCount: result.pageCount,
                textLength: result.text.length
            });

            this.state = 'completed';
            return result;

        } catch (error) {
            logger.error('PDF 解析失败', 'executor', { error: error.message });
            this.state = 'error';
            throw error;
        }
    }

    /**
     * 提取 PDF 特定部分
     * @param {string} text - PDF 全文
     * @param {string} section - 部分名称 (abstract, introduction, conclusion 等)
     * @returns {string} 提取的内容
     */
    extractSection(text, section) {
        const patterns = {
            abstract: /abstract\s*:?\s*([\s\S]*?)(?:introduction|keywords|$)/i,
            introduction: /introduction\s*:?\s*([\s\S]*?)(?:method|results|$)/i,
            conclusion: /conclusion\s*:?\s*([\s\S]*?)(?:references|$)/i,
            keywords: /keywords?\s*:?\s*([\s\S]*?)(?:introduction|$)/i
        };

        const pattern = patterns[section.toLowerCase()];
        if (!pattern) {
            return '';
        }

        const match = text.match(pattern);
        return match ? match[1].trim() : '';
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            module: 'pdf-parser',
            state: this.state
        };
    }
}

module.exports = { PdfParser };

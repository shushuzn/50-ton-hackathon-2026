/**
 * 文件下载工具
 * 
 * 功能:
 * - 从 Telegram Bot API 下载文件
 * - 支持 Buffer 和临时文件存储
 * - 自动清理临时文件
 */

const fetch = require('node-fetch');
const fs = require('fs').promises;
const path = require('path');
const { Logger } = require('./logger');
const logger = new Logger('INFO');

class FileDownloader {
    constructor(botToken) {
        this.botToken = botToken;
        this.baseUrl = `https://api.telegram.org/bot${botToken}`;
        this.tempDir = path.join(__dirname, '..', 'temp');
        this.state = 'idle';
    }

    /**
     * 下载 Telegram 文件
     * @param {string} fileId - Telegram 文件 ID
     * @returns {Promise<Buffer>} 文件 Buffer
     */
    async download(fileId) {
        logger.personaAction('executor', '下载 Telegram 文件', { fileId });
        this.state = 'downloading';

        try {
            // 确保临时目录存在
            await fs.mkdir(this.tempDir, { recursive: true });

            // 获取文件信息
            const fileInfoResponse = await fetch(`${this.baseUrl}/getFile?file_id=${fileId}`);
            
            if (!fileInfoResponse.ok) {
                throw new Error('获取文件信息失败');
            }

            const fileInfo = await fileInfoResponse.json();
            
            if (!fileInfo.ok) {
                throw new Error(`Telegram API 错误：${fileInfo.description}`);
            }

            const filePath = fileInfo.result.file_path;
            const fileName = path.basename(filePath);
            const tempPath = path.join(this.tempDir, fileName);

            logger.personaAction('executor', '获取文件路径', { filePath });

            // 下载文件
            const downloadUrl = `https://api.telegram.org/file/bot${this.botToken}/${filePath}`;
            const downloadResponse = await fetch(downloadUrl);

            if (!downloadResponse.ok) {
                throw new Error('下载文件失败');
            }

            const buffer = await downloadResponse.buffer();

            logger.personaAction('executor', '文件下载完成', {
                size: buffer.length,
                tempPath
            });

            this.state = 'completed';
            return buffer;

        } catch (error) {
            logger.error('文件下载失败', 'executor', { error: error.message });
            this.state = 'error';
            throw error;
        }
    }

    /**
     * 下载并保存为临时文件
     * @param {string} fileId - Telegram 文件 ID
     * @returns {Promise<string>} 临时文件路径
     */
    async downloadToTemp(fileId) {
        const buffer = await this.download(fileId);
        const tempPath = path.join(this.tempDir, `temp_${Date.now()}.pdf`);
        
        await fs.writeFile(tempPath, buffer);
        logger.personaAction('executor', '临时文件已保存', { tempPath });
        
        return tempPath;
    }

    /**
     * 清理临时文件
     */
    async cleanup() {
        try {
            const files = await fs.readdir(this.tempDir);
            for (const file of files) {
                await fs.unlink(path.join(this.tempDir, file));
            }
            logger.personaAction('executor', '临时文件已清理');
        } catch (error) {
            logger.warn('清理临时文件失败', 'executor', { error: error.message });
        }
    }

    /**
     * 获取状态
     */
    getStatus() {
        return {
            module: 'file-downloader',
            state: this.state,
            tempDir: this.tempDir
        };
    }
}

module.exports = { FileDownloader };

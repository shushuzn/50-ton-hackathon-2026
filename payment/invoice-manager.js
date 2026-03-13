/**
 * 发票管理器
 * 
 * 功能:
 * - 创建支付发票
 * - 管理发票状态
 * - 查询发票信息
 * - 发票过期处理
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

// 简化版 TON 单位转换
function toNano(amount) {
    return BigInt(Math.floor(amount * 1e9)).toString();
}

function fromNano(amount) {
    if (typeof amount === 'string') {
        amount = BigInt(amount);
    }
    return Number(amount) / 1e9;
}

class InvoiceManager {
    constructor() {
        this.invoices = new Map(); // 发票存储
        this.invoiceCounter = 0;
        
        logger.info('发票管理器初始化', 'invoice-manager');
    }

    /**
     * 创建发票
     * @param {string} description - 描述
     * @param {number} amount - 金额 (TON)
     * @param {string} recipientAddress - 收款地址
     * @param {Object} options - 选项
     */
    createInvoice(description, amount, recipientAddress, options = {}) {
        try {
            this.invoiceCounter++;
            const invoiceId = `INV-${Date.now()}-${this.invoiceCounter}`;
            
            const invoice = {
                invoiceId: invoiceId,
                description: description,
                amount: amount,
                amountNano: toNano(amount).toString(),
                recipientAddress: recipientAddress,
                status: 'pending',
                createdAt: Date.now(),
                expiresAt: Date.now() + (options.expiresIn || 3600) * 1000, // 默认 1 小时
                paidAt: null,
                transactionHash: null,
                metadata: options.metadata || {}
            };

            this.invoices.set(invoiceId, invoice);

            logger.info('发票已创建', 'invoice-manager', {
                invoiceId: invoiceId,
                amount: amount,
                description: description
            });

            return {
                success: true,
                invoice: {
                    invoiceId: invoiceId,
                    description: description,
                    amount: amount,
                    recipientAddress: recipientAddress,
                    expiresAt: invoice.expiresAt
                }
            };
        } catch (error) {
            logger.error('创建发票失败', 'invoice-manager', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取发票信息
     * @param {string} invoiceId - 发票 ID
     */
    getInvoice(invoiceId) {
        const invoice = this.invoices.get(invoiceId);
        
        if (!invoice) {
            return {
                success: false,
                error: '发票不存在'
            };
        }

        // 检查是否过期
        if (invoice.status === 'pending' && Date.now() > invoice.expiresAt) {
            invoice.status = 'expired';
            logger.info('发票已过期', 'invoice-manager', { invoiceId });
        }

        return {
            success: true,
            invoice: {
                ...invoice,
                amountNano: undefined // 不暴露内部格式
            }
        };
    }

    /**
     * 标记发票为已支付
     * @param {string} invoiceId - 发票 ID
     * @param {string} transactionHash - 交易哈希
     */
    markAsPaid(invoiceId, transactionHash) {
        const invoice = this.invoices.get(invoiceId);
        
        if (!invoice) {
            return {
                success: false,
                error: '发票不存在'
            };
        }

        if (invoice.status !== 'pending') {
            return {
                success: false,
                error: `发票状态不是待支付 (${invoice.status})`
            };
        }

        invoice.status = 'paid';
        invoice.paidAt = Date.now();
        invoice.transactionHash = transactionHash;

        logger.info('发票已标记为支付', 'invoice-manager', {
            invoiceId: invoiceId,
            transactionHash: transactionHash
        });

        return {
            success: true,
            invoiceId: invoiceId,
            status: 'paid'
        };
    }

    /**
     * 取消发票
     * @param {string} invoiceId - 发票 ID
     */
    cancelInvoice(invoiceId) {
        const invoice = this.invoices.get(invoiceId);
        
        if (!invoice) {
            return {
                success: false,
                error: '发票不存在'
            };
        }

        if (invoice.status === 'paid') {
            return {
                success: false,
                error: '已支付发票不能取消'
            };
        }

        invoice.status = 'cancelled';
        logger.info('发票已取消', 'invoice-manager', { invoiceId });

        return {
            success: true,
            invoiceId: invoiceId,
            status: 'cancelled'
        };
    }

    /**
     * 获取所有发票
     * @param {string} status - 状态过滤 (可选)
     */
    getAllInvoices(status = null) {
        let invoices = Array.from(this.invoices.values());

        if (status) {
            invoices = invoices.filter(inv => inv.status === status);
        }

        return invoices.map(inv => ({
            invoiceId: inv.invoiceId,
            description: inv.description,
            amount: inv.amount,
            status: inv.status,
            createdAt: new Date(inv.createdAt).toISOString(),
            expiresAt: new Date(inv.expiresAt).toISOString()
        }));
    }

    /**
     * 清理过期发票
     */
    cleanupExpiredInvoices() {
        const now = Date.now();
        let cleaned = 0;

        for (const [id, invoice] of this.invoices.entries()) {
            if (invoice.status === 'pending' && now > invoice.expiresAt) {
                invoice.status = 'expired';
                cleaned++;
            }
        }

        logger.info('清理过期发票', 'invoice-manager', { cleaned });
        return cleaned;
    }

    /**
     * 获取发票统计
     */
    getStatistics() {
        const invoices = Array.from(this.invoices.values());
        
        return {
            total: invoices.length,
            pending: invoices.filter(i => i.status === 'pending').length,
            paid: invoices.filter(i => i.status === 'paid').length,
            expired: invoices.filter(i => i.status === 'expired').length,
            cancelled: invoices.filter(i => i.status === 'cancelled').length,
            totalAmount: invoices
                .filter(i => i.status === 'paid')
                .reduce((sum, i) => sum + i.amount, 0)
        };
    }
}

// 单例模式
let instance = null;

function getInvoiceManager() {
    if (!instance) {
        instance = new InvoiceManager();
    }
    return instance;
}

module.exports = {
    InvoiceManager,
    getInvoiceManager
};

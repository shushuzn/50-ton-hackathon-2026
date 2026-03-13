/**
 * 支付处理器
 * 
 * 功能:
 * - 创建支付交易
 * - 发送支付请求
 * - 验证支付结果
 * - 处理支付回调
 */

const { getTONConnect } = require('./ton-connect');
const { Logger } = require('../utils/logger');
const logger = new Logger('INFO');

// 简化版 TON 单位转换 (不依赖 ton-core)
function toNano(amount) {
    return BigInt(Math.floor(amount * 1e9));
}

function fromNano(amount) {
    if (typeof amount === 'string') {
        amount = BigInt(amount);
    }
    return Number(amount) / 1e9;
}

class PaymentProcessor {
    constructor() {
        this.tonConnect = getTONConnect();
        this.pendingPayments = new Map(); // 待处理支付
        this.completedPayments = new Map(); // 已完成支付
        
        logger.info('支付处理器初始化', 'payment-processor');
    }

    /**
     * 创建支付交易
     * @param {string} toAddress - 收款地址
     * @param {number} amount - 金额 (TON)
     * @param {string} comment - 备注
     */
    createTransaction(toAddress, amount, comment = '') {
        try {
            const transaction = {
                address: toAddress,
                amount: toNano(amount).toString(),
                payload: comment ? this._createCommentPayload(comment) : undefined
            };

            logger.info('创建支付交易', 'payment-processor', {
                to: toAddress,
                amount: amount,
                comment: comment
            });

            return {
                success: true,
                transaction: transaction,
                amount: amount,
                toAddress: toAddress
            };
        } catch (error) {
            logger.error('创建交易失败', 'payment-processor', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 发送支付请求
     * @param {Object} transaction - 交易对象
     */
    async sendPayment(transaction) {
        // 简化实现：模拟支付流程
        logger.info('发送支付请求 (模拟)', 'payment-processor', {
            to: transaction.address,
            amount: fromNano(transaction.amount)
        });
        
        const paymentId = this._generatePaymentId();
        this.pendingPayments.set(paymentId, {
            transaction: transaction,
            createdAt: Date.now(),
            status: 'pending'
        });
        
        return {
            success: true,
            paymentId: paymentId,
            message: '支付请求已创建 (模拟模式)'
        };
    }

    /**
     * 验证支付状态
     * @param {string} paymentId - 支付 ID
     */
    async verifyPayment(paymentId) {
        try {
            const payment = this.pendingPayments.get(paymentId);
            
            if (!payment) {
                return {
                    success: false,
                    error: '支付记录不存在'
                };
            }

            // TODO: 查询区块链确认交易状态
            // 这里简化处理，假设交易已确认
            payment.status = 'confirmed';
            payment.confirmedAt = Date.now();
            
            // 移动到已完成
            this.completedPayments.set(paymentId, payment);
            this.pendingPayments.delete(paymentId);

            logger.info('支付已确认', 'payment-processor', {
                paymentId: paymentId,
                amount: fromNano(payment.transaction.amount)
            });

            return {
                success: true,
                paymentId: paymentId,
                status: 'confirmed',
                amount: fromNano(payment.transaction.amount)
            };
        } catch (error) {
            logger.error('验证支付失败', 'payment-processor', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取支付历史
     */
    getPaymentHistory(limit = 10) {
        const history = Array.from(this.completedPayments.values())
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, limit);

        return history.map(payment => ({
            paymentId: this._findPaymentId(payment),
            amount: fromNano(payment.transaction.amount),
            to: payment.transaction.address,
            status: payment.status,
            createdAt: new Date(payment.createdAt).toISOString()
        }));
    }

    /**
     * 创建备注 payload
     */
    _createCommentPayload(comment) {
        // TON 交易备注编码 (简化版)
        const commentBytes = Buffer.from(comment, 'utf8');
        const payload = Buffer.alloc(4 + commentBytes.length);
        payload.writeUInt32BE(0x00000000, 0); // 文本操作码
        commentBytes.copy(payload, 4);
        return payload.toString('hex');
    }

    /**
     * 生成支付 ID
     */
    _generatePaymentId() {
        return `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 查找支付 ID
     */
    _findPaymentId(payment) {
        for (const [id, p] of this.completedPayments.entries()) {
            if (p === payment) return id;
        }
        for (const [id, p] of this.pendingPayments.entries()) {
            if (p === payment) return id;
        }
        return 'unknown';
    }
}

// 单例模式
let instance = null;

function getPaymentProcessor() {
    if (!instance) {
        instance = new PaymentProcessor();
    }
    return instance;
}

module.exports = {
    PaymentProcessor,
    getPaymentProcessor
};

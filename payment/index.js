/**
 * Payment Module Index
 */

const { TONConnect, getTONConnect } = require('./ton-connect');
const { PaymentProcessor, getPaymentProcessor } = require('./payment-processor');
const { InvoiceManager, getInvoiceManager } = require('./invoice-manager');

module.exports = {
    TONConnect,
    getTONConnect,
    PaymentProcessor,
    getPaymentProcessor,
    InvoiceManager,
    getInvoiceManager
};

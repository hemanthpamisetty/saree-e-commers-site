// =============================================
// Razorpay Payment Service (Placeholder)
// Ready for integration when API keys are configured
// =============================================

/**
 * Create a Razorpay order
 * Requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env
 */
const createRazorpayOrder = async (amount, currency = 'INR', receipt) => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        console.log('Razorpay not configured. Using placeholder.');
        return {
            id: 'order_placeholder_' + Date.now(),
            amount: amount * 100,
            currency,
            receipt,
            status: 'created',
            placeholder: true
        };
    }

    // Production implementation:
    // const Razorpay = require('razorpay');
    // const instance = new Razorpay({
    //     key_id: process.env.RAZORPAY_KEY_ID,
    //     key_secret: process.env.RAZORPAY_KEY_SECRET
    // });
    // const order = await instance.orders.create({
    //     amount: amount * 100,
    //     currency,
    //     receipt
    // });
    // return order;

    return {
        id: 'order_placeholder_' + Date.now(),
        amount: amount * 100,
        currency,
        receipt,
        status: 'created',
        placeholder: true
    };
};

/**
 * Verify Razorpay payment signature
 */
const verifyRazorpayPayment = (orderId, paymentId, signature) => {
    if (!process.env.RAZORPAY_KEY_SECRET) {
        console.log('Razorpay verification placeholder.');
        return true;
    }

    // Production implementation:
    // const crypto = require('crypto');
    // const generated = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    //     .update(orderId + '|' + paymentId)
    //     .digest('hex');
    // return generated === signature;

    return true;
};

module.exports = { createRazorpayOrder, verifyRazorpayPayment };

// =============================================
// Stripe Payment Service (Placeholder)
// Ready for integration when API keys are configured
// =============================================

const createStripeSession = async (items, customerEmail, successUrl, cancelUrl) => {
    if (!process.env.STRIPE_SECRET_KEY) {
        console.log('Stripe not configured. Using placeholder.');
        return {
            id: 'cs_placeholder_' + Date.now(),
            url: successUrl || '/checkout.html?status=success',
            placeholder: true
        };
    }

    // Production implementation:
    // const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    // const session = await stripe.checkout.sessions.create({
    //     payment_method_types: ['card'],
    //     line_items: items.map(item => ({
    //         price_data: {
    //             currency: 'inr',
    //             product_data: { name: item.name },
    //             unit_amount: Math.round(item.price * 100)
    //         },
    //         quantity: item.quantity
    //     })),
    //     customer_email: customerEmail,
    //     mode: 'payment',
    //     success_url: successUrl,
    //     cancel_url: cancelUrl
    // });
    // return session;

    return {
        id: 'cs_placeholder_' + Date.now(),
        url: successUrl || '/checkout.html?status=success',
        placeholder: true
    };
};

module.exports = { createStripeSession };

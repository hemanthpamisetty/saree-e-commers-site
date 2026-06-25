// =============================================
// Email Service - Nodemailer Configuration
// =============================================

const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    // Use environment variables for production
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        return nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT) || 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    // For development, log emails to console
    return null;
};

/**
 * Send an email
 * @param {Object} options - { to, subject, html, text }
 */
const sendEmail = async (options) => {
    const transporter = createTransporter();

    if (!transporter) {
        // Development mode: log to console instead of sending
        console.log('\n📧 Email (Development Mode):');
        console.log(`   To: ${options.to}`);
        console.log(`   Subject: ${options.subject}`);
        console.log(`   Preview: ${options.html ? options.html.substring(0, 100) + '...' : options.text}`);
        console.log('');
        return { messageId: 'dev-mode-' + Date.now() };
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || '"Sri Venkateshwara Sarees" <noreply@srisarees.com>',
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent:', info.messageId);
        return info;
    } catch (error) {
        console.error('❌ Email send failed:', error.message);
        throw error;
    }
};

/**
 * Send order confirmation email
 */
const sendOrderConfirmation = async (userEmail, userName, orderId, totalAmount, items) => {
    const itemsHtml = items.map(item => `
        <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.product_name}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.price * item.quantity).toLocaleString()}</td>
        </tr>
    `).join('');

    await sendEmail({
        to: userEmail,
        subject: `Order Confirmed - #ORD${String(orderId).padStart(6, '0')} | Sri Venkateshwara Sarees`,
        html: `
            <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
                <div style="background: linear-gradient(135deg, #8B0000, #B22222); padding: 30px; text-align: center;">
                    <h1 style="color: #FFD700; margin: 0; font-size: 24px;">🛍️ Order Confirmed!</h1>
                    <p style="color: #fff; margin: 5px 0 0;">Sri Venkateshwara Sarees</p>
                </div>
                <div style="padding: 30px;">
                    <h2 style="color: #333; margin-top: 0;">Hello, ${userName}! 🙏</h2>
                    <p style="color: #555;">Your order <strong>#ORD${String(orderId).padStart(6, '0')}</strong> has been placed successfully.</p>
                    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                        <thead>
                            <tr style="background: #FFF8F0;">
                                <th style="padding: 10px; text-align: left; border-bottom: 2px solid #8B0000;">Product</th>
                                <th style="padding: 10px; text-align: center; border-bottom: 2px solid #8B0000;">Qty</th>
                                <th style="padding: 10px; text-align: right; border-bottom: 2px solid #8B0000;">Amount</th>
                            </tr>
                        </thead>
                        <tbody>${itemsHtml}</tbody>
                        <tfoot>
                            <tr>
                                <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Total:</td>
                                <td style="padding: 10px; text-align: right; font-weight: bold; color: #8B0000;">₹${totalAmount.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                    <p style="color: #999; font-size: 13px;">Track your order from your account dashboard.</p>
                </div>
                <div style="background: #333; color: #999; padding: 20px; text-align: center; font-size: 12px;">
                    <p style="margin: 0;">© Sri Venkateshwara Sarees | All Rights Reserved</p>
                </div>
            </div>
        `
    });
};

/**
 * Send order status update email
 */
const sendOrderStatusUpdate = async (userEmail, userName, orderId, status) => {
    const statusEmojis = {
        confirmed: '✅', packed: '📦', shipped: '🚚',
        out_for_delivery: '🏍️', delivered: '🎉', cancelled: '❌'
    };

    const statusMessages = {
        confirmed: 'Your order has been confirmed and is being prepared.',
        packed: 'Your order has been packed and is ready for dispatch.',
        shipped: 'Your order has been shipped and is on its way!',
        out_for_delivery: 'Your order is out for delivery. It will arrive soon!',
        delivered: 'Your order has been delivered successfully. Enjoy your beautiful saree!',
        cancelled: 'Your order has been cancelled. If you paid online, refund will be processed within 5-7 days.'
    };

    await sendEmail({
        to: userEmail,
        subject: `Order ${status.replace(/_/g, ' ').toUpperCase()} - #ORD${String(orderId).padStart(6, '0')}`,
        html: `
            <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #8B0000, #B22222); padding: 30px; text-align: center;">
                    <h1 style="color: #FFD700; margin: 0;">${statusEmojis[status] || '📋'} Order Update</h1>
                </div>
                <div style="padding: 30px; background: #FFF8F0;">
                    <h2 style="color: #333;">Hello, ${userName}</h2>
                    <p style="color: #555; font-size: 16px;">${statusMessages[status] || 'Your order status has been updated.'}</p>
                    <p style="color: #555;">Order: <strong>#ORD${String(orderId).padStart(6, '0')}</strong></p>
                </div>
            </div>
        `
    });
};

module.exports = { sendEmail, sendOrderConfirmation, sendOrderStatusUpdate };

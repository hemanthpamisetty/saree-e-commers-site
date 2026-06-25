// =============================================
// Order Controller - Order Processing & Management
// =============================================

const { pool } = require('../config/db');
const { sendEmail } = require('../services/emailService');
const { createNotification } = require('./notificationController');

/**
 * POST /api/orders/create
 * Place a new order from cart
 */
const createOrder = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { address_id, payment_method = 'cod', coupon_code, notes } = req.body;

        // Get user's cart items
        const [cartItems] = await connection.query(
            `SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.discount, p.stock
             FROM cart c JOIN products p ON c.product_id = p.id
             WHERE c.user_id = ? AND c.saved_for_later = 0`,
            [req.user.id]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Your cart is empty.' });
        }

        // Validate stock
        for (const item of cartItems) {
            if (item.stock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for "${item.name}". Only ${item.stock} available.`
                });
            }
        }

        // Get shipping address
        let shippingAddress = null;
        if (address_id) {
            const [addresses] = await connection.query(
                'SELECT * FROM addresses WHERE id = ? AND user_id = ?',
                [address_id, req.user.id]
            );
            if (addresses.length > 0) {
                shippingAddress = addresses[0];
            }
        }

        // Calculate totals
        let subtotal = 0;
        cartItems.forEach(item => {
            const discountedPrice = item.price - (item.price * item.discount / 100);
            subtotal += discountedPrice * item.quantity;
        });

        // Apply coupon
        let discountAmount = 0;
        if (coupon_code) {
            const [coupons] = await connection.query(
                `SELECT * FROM coupons WHERE coupon_code = ? AND is_active = 1 AND expiry_date >= CURDATE()
                 AND (usage_limit IS NULL OR used_count < usage_limit)`,
                [coupon_code]
            );

            if (coupons.length > 0) {
                const coupon = coupons[0];
                if (subtotal >= coupon.min_order_amount) {
                    discountAmount = Math.round(subtotal * coupon.discount_percentage / 100 * 100) / 100;
                    if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
                        discountAmount = coupon.max_discount_amount;
                    }
                    // Increment usage
                    await connection.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [coupon.id]);
                }
            }
        }

        const gstRate = 0.05;
        const afterDiscount = subtotal - discountAmount;
        const gstAmount = Math.round(afterDiscount * gstRate * 100) / 100;
        const shippingCharge = afterDiscount >= 2000 ? 0 : 150;
        const totalAmount = Math.round((afterDiscount + gstAmount + shippingCharge) * 100) / 100;

        // Create order
        const [orderResult] = await connection.query(
            `INSERT INTO orders (user_id, address_id, subtotal, shipping_charge, gst_amount, discount_amount, total_amount, coupon_code, payment_method, shipping_address, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.user.id, address_id || null, Math.round(subtotal * 100) / 100, shippingCharge, gstAmount,
             discountAmount, totalAmount, coupon_code || null, payment_method,
             shippingAddress ? JSON.stringify(shippingAddress) : null, notes || null]
        );

        const orderId = orderResult.insertId;

        // Insert order items and update stock
        for (const item of cartItems) {
            const discountedPrice = item.price - (item.price * item.discount / 100);
            await connection.query(
                'INSERT INTO order_items (order_id, product_id, product_name, quantity, price, discount) VALUES (?, ?, ?, ?, ?, ?)',
                [orderId, item.product_id, item.name, item.quantity, item.price, item.discount]
            );

            // Reduce stock
            await connection.query(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        // Clear cart
        await connection.query('DELETE FROM cart WHERE user_id = ? AND saved_for_later = 0', [req.user.id]);

        await connection.commit();

        // Trigger admin notification
        createNotification('new_order', 'New Order Placed', `Order #ORD${String(orderId).padStart(6, '0')} placed for ₹${totalAmount.toLocaleString('en-IN')}.`, '/admin/orders');

        // Send order confirmation email
        try {
            const [user] = await pool.query('SELECT email, name FROM users WHERE id = ?', [req.user.id]);
            await sendEmail({
                to: user[0].email,
                subject: `Order Confirmed - #ORD${String(orderId).padStart(6, '0')}`,
                html: `
                    <div style="font-family: 'Poppins', sans-serif; max-width: 600px; margin: 0 auto;">
                        <div style="background: linear-gradient(135deg, #8B0000, #B22222); padding: 30px; text-align: center;">
                            <h1 style="color: #FFD700; margin: 0;">Order Confirmed! 🎉</h1>
                        </div>
                        <div style="padding: 30px; background: #FFF8F0;">
                            <h2 style="color: #333;">Thank you, ${user[0].name}!</h2>
                            <p style="color: #555;">Your order #ORD${String(orderId).padStart(6, '0')} has been placed successfully.</p>
                            <div style="background: #fff; padding: 20px; border-radius: 8px; margin: 15px 0;">
                                <p><strong>Order Total:</strong> ₹${totalAmount.toLocaleString()}</p>
                                <p><strong>Payment Method:</strong> ${payment_method === 'cod' ? 'Cash on Delivery' : payment_method}</p>
                                <p><strong>Items:</strong> ${cartItems.length}</p>
                            </div>
                            <p style="color: #999; font-size: 12px;">You can track your order from your account dashboard.</p>
                        </div>
                    </div>
                `
            });
        } catch (emailErr) {
            console.log('Order email could not be sent:', emailErr.message);
        }

        res.status(201).json({
            success: true,
            message: 'Order placed successfully!',
            data: {
                orderId,
                orderNumber: `ORD${String(orderId).padStart(6, '0')}`,
                totalAmount,
                status: 'pending'
            }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Create order error:', error);
        res.status(500).json({ success: false, message: 'Server error while placing order.' });
    } finally {
        connection.release();
    }
};

/**
 * GET /api/orders/history
 * Get user's order history
 */
const getOrderHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [count] = await pool.query('SELECT COUNT(*) as total FROM orders WHERE user_id = ?', [req.user.id]);

        const [orders] = await pool.query(
            `SELECT o.*, 
                    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
             FROM orders o
             WHERE o.user_id = ?
             ORDER BY o.created_at DESC
             LIMIT ? OFFSET ?`,
            [req.user.id, parseInt(limit), offset]
        );

        // Get items for each order
        for (let order of orders) {
            const [items] = await pool.query(
                `SELECT oi.*, p.image FROM order_items oi
                 LEFT JOIN products p ON oi.product_id = p.id
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count[0].total,
                    pages: Math.ceil(count[0].total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Order history error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/orders/:id
 * Get single order details
 */
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        let query = 'SELECT o.* FROM orders o WHERE o.id = ?';
        let params = [id];

        // Non-admin users can only see their own orders
        if (req.user.role !== 'admin') {
            query += ' AND o.user_id = ?';
            params.push(req.user.id);
        }

        const [orders] = await pool.query(query, params);
        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        const [items] = await pool.query(
            `SELECT oi.*, p.image FROM order_items oi
             LEFT JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ?`,
            [id]
        );

        // Get user info for admin
        let userInfo = null;
        if (req.user.role === 'admin') {
            const [users] = await pool.query('SELECT id, name, email, phone FROM users WHERE id = ?', [orders[0].user_id]);
            userInfo = users[0] || null;
        }

        res.json({
            success: true,
            data: { ...orders[0], items, user: userInfo }
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/orders/:id/status (Admin)
 * Update order status
 */
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, payment_status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'return_requested', 'returned', 'exchange_requested', 'exchanged'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid order status.' });
        }

        let query = 'UPDATE orders SET ';
        let updates = [];
        let params = [];

        if (status) {
            updates.push('status = ?');
            params.push(status);

            if (status === 'delivered') {
                updates.push('payment_status = ?');
                params.push('paid');
            }
        }

        if (payment_status) {
            updates.push('payment_status = ?');
            params.push(payment_status);
        }

        if (updates.length === 0) {
            return res.status(400).json({ success: false, message: 'No update provided.' });
        }

        query += updates.join(', ') + ' WHERE id = ?';
        params.push(id);

        const [result] = await pool.query(query, params);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        // If cancelled, restore stock
        if (status === 'cancelled') {
            const [items] = await pool.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [id]);
            for (const item of items) {
                await pool.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id]);
            }
        }

        // Send status update email
        try {
            const [order] = await pool.query('SELECT user_id FROM orders WHERE id = ?', [id]);
            const [user] = await pool.query('SELECT email, name FROM users WHERE id = ?', [order[0].user_id]);

            const statusMessages = {
                confirmed: 'Your order has been confirmed and is being prepared.',
                packed: 'Your order has been packed and is ready for dispatch.',
                shipped: 'Your order has been shipped!',
                out_for_delivery: 'Your order is out for delivery. It will arrive soon!',
                delivered: 'Your order has been delivered successfully!',
                cancelled: 'Your order has been cancelled.'
            };

            if (status && statusMessages[status]) {
                await sendEmail({
                    to: user[0].email,
                    subject: `Order #ORD${String(id).padStart(6, '0')} - ${status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')}`,
                    html: `
                        <div style="font-family: 'Poppins', sans-serif; max-width: 600px; margin: 0 auto;">
                            <div style="background: linear-gradient(135deg, #8B0000, #B22222); padding: 30px; text-align: center;">
                                <h1 style="color: #FFD700; margin: 0;">Order Update</h1>
                            </div>
                            <div style="padding: 30px; background: #FFF8F0;">
                                <h2 style="color: #333;">Hello, ${user[0].name}</h2>
                                <p style="color: #555;">${statusMessages[status]}</p>
                                <p style="color: #555;">Order: <strong>#ORD${String(id).padStart(6, '0')}</strong></p>
                            </div>
                        </div>
                    `
                });
            }
        } catch (emailErr) {
            console.log('Status update email failed:', emailErr.message);
        }

        res.json({ success: true, message: `Order status updated to ${status || 'updated'}.` });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/orders/all (Admin)
 * Get all orders with filtering
 */
const getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit = 20, status, payment_status, sort = 'created_at', order = 'DESC' } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let where = [];
        let params = [];

        if (status) { where.push('o.status = ?'); params.push(status); }
        if (payment_status) { where.push('o.payment_status = ?'); params.push(payment_status); }

        const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

        const [count] = await pool.query(`SELECT COUNT(*) as total FROM orders o ${whereClause}`, params);

        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        const [orders] = await pool.query(
            `SELECT o.*, u.name as customer_name, u.email as customer_email,
                    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.id
             ${whereClause}
             ORDER BY o.created_at ${sortOrder}
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count[0].total,
                    pages: Math.ceil(count[0].total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/orders/:id/cancel
 * Cancel order (customer)
 */
const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const [orders] = await pool.query(
            'SELECT status FROM orders WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        if (!['pending', 'confirmed'].includes(orders[0].status)) {
            return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage.' });
        }

        // Restore stock
        const [items] = await pool.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [id]);
        for (const item of items) {
            await pool.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id]);
        }

        await pool.query('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?', ['cancelled', 'refunded', id]);

        res.json({ success: true, message: 'Order cancelled successfully.' });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/orders/:id/invoice
 * Get order invoice data
 */
const getInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        let query = 'SELECT o.* FROM orders o WHERE o.id = ?';
        let params = [id];

        if (req.user.role !== 'admin') {
            query += ' AND o.user_id = ?';
            params.push(req.user.id);
        }

        const [orders] = await pool.query(query, params);
        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
        const [user] = await pool.query('SELECT name, email, phone FROM users WHERE id = ?', [orders[0].user_id]);

        res.json({
            success: true,
            data: {
                order: orders[0],
                items,
                customer: user[0],
                company: {
                    name: 'Sri Venkateshwara Sarees',
                    address: '123, Silk Street, Kanchipuram, Tamil Nadu - 631502',
                    phone: '+91 98765 43210',
                    email: 'info@srisarees.com',
                    gst: 'GSTIN: 33AABCS1234H1Z5'
                }
            }
        });
    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/orders/:id/return
 * Request return (customer)
 */
const requestReturn = async (req, res) => {
    try {
        const { id } = req.params;
        const [orders] = await pool.query('SELECT status FROM orders WHERE id = ? AND user_id = ?', [id, req.user.id]);
        
        if (orders.length === 0) return res.status(404).json({ success: false, message: 'Order not found.' });
        if (orders[0].status !== 'delivered') return res.status(400).json({ success: false, message: 'Only delivered orders can be returned.' });

        await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['return_requested', id]);
        res.json({ success: true, message: 'Return requested successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/orders/:id/exchange
 * Request exchange (customer)
 */
const requestExchange = async (req, res) => {
    try {
        const { id } = req.params;
        const [orders] = await pool.query('SELECT status FROM orders WHERE id = ? AND user_id = ?', [id, req.user.id]);
        
        if (orders.length === 0) return res.status(404).json({ success: false, message: 'Order not found.' });
        if (orders[0].status !== 'delivered') return res.status(400).json({ success: false, message: 'Only delivered orders can be exchanged.' });

        await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['exchange_requested', id]);
        res.json({ success: true, message: 'Exchange requested successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = {
    createOrder, getOrderHistory, getOrderById, updateOrderStatus,
    getAllOrders, cancelOrder, getInvoice, requestReturn, requestExchange
};

// =============================================
// Cart Controller - Cart CRUD Operations
// =============================================

const { pool } = require('../config/db');

/**
 * GET /api/cart
 * Get user's cart with product details
 */
const getCart = async (req, res) => {
    try {
        const [items] = await pool.query(
            `SELECT c.id, c.product_id, c.quantity, c.saved_for_later,
                    p.name AS product_name, p.price, p.discount, p.image, p.stock, p.is_active
             FROM cart c
             JOIN products p ON c.product_id = p.id
             WHERE c.user_id = ?
             ORDER BY c.saved_for_later ASC, c.created_at DESC`,
            [req.user.id]
        );

        // Separate cart items and saved for later
        const cartItems = items.filter(i => !i.saved_for_later);
        const savedItems = items.filter(i => i.saved_for_later);

        // Calculate totals
        let subtotal = 0;
        cartItems.forEach(item => {
            const discountedPrice = item.price - (item.price * item.discount / 100);
            subtotal += discountedPrice * item.quantity;
        });

        const gstRate = 0.05; // 5% GST
        const gstAmount = Math.round(subtotal * gstRate * 100) / 100;
        const shippingCharge = subtotal >= 2000 ? 0 : 150;
        const total = Math.round((subtotal + gstAmount + shippingCharge) * 100) / 100;

        res.json({
            success: true,
            data: {
                cartItems,
                savedItems,
                summary: {
                    subtotal: Math.round(subtotal * 100) / 100,
                    gstAmount,
                    gstRate: gstRate * 100,
                    shippingCharge,
                    total,
                    itemCount: cartItems.length,
                    freeShippingThreshold: 2000
                }
            }
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/cart/add
 * Add item to cart
 */
const addToCart = async (req, res) => {
    try {
        const { product_id, quantity = 1 } = req.body;

        if (!product_id) {
            return res.status(400).json({ success: false, message: 'Product ID is required.' });
        }

        // Check product exists and has stock
        const [products] = await pool.query('SELECT id, stock, name FROM products WHERE id = ? AND is_active = 1', [product_id]);
        if (products.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        if (products[0].stock < quantity) {
            return res.status(400).json({ success: false, message: 'Insufficient stock available.' });
        }

        // Check if already in cart
        const [existing] = await pool.query('SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?', [req.user.id, product_id]);

        if (existing.length > 0) {
            const newQty = existing[0].quantity + parseInt(quantity);
            if (newQty > products[0].stock) {
                return res.status(400).json({ success: false, message: 'Cannot add more than available stock.' });
            }
            await pool.query('UPDATE cart SET quantity = ?, saved_for_later = 0 WHERE id = ?', [newQty, existing[0].id]);
        } else {
            await pool.query(
                'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
                [req.user.id, product_id, parseInt(quantity)]
            );
        }

        // Get updated cart count
        const [count] = await pool.query('SELECT COUNT(*) as count FROM cart WHERE user_id = ? AND saved_for_later = 0', [req.user.id]);

        res.status(201).json({
            success: true,
            message: `${products[0].name} added to cart!`,
            data: { cartCount: count[0].count }
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/cart/update/:id
 * Update cart item quantity
 */
const updateCartItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
        }

        // Check ownership and get product stock
        const [items] = await pool.query(
            `SELECT c.id, c.product_id, p.stock 
             FROM cart c JOIN products p ON c.product_id = p.id 
             WHERE c.id = ? AND c.user_id = ?`,
            [id, req.user.id]
        );

        if (items.length === 0) {
            return res.status(404).json({ success: false, message: 'Cart item not found.' });
        }

        if (quantity > items[0].stock) {
            return res.status(400).json({ success: false, message: `Only ${items[0].stock} items available in stock.` });
        }

        await pool.query('UPDATE cart SET quantity = ? WHERE id = ?', [parseInt(quantity), id]);

        res.json({ success: true, message: 'Cart updated.' });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/cart/remove/:id
 * Remove item from cart
 */
const removeFromCart = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [id, req.user.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Cart item not found.' });
        }

        res.json({ success: true, message: 'Item removed from cart.' });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/cart/clear
 * Clear entire cart
 */
const clearCart = async (req, res) => {
    try {
        await pool.query('DELETE FROM cart WHERE user_id = ? AND saved_for_later = 0', [req.user.id]);
        res.json({ success: true, message: 'Cart cleared.' });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/cart/save-for-later/:id
 * Move item to saved for later
 */
const saveForLater = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query(
            'UPDATE cart SET saved_for_later = 1 WHERE id = ? AND user_id = ?', [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Cart item not found.' });
        }

        res.json({ success: true, message: 'Item saved for later.' });
    } catch (error) {
        console.error('Save for later error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/cart/move-to-cart/:id
 * Move saved item back to cart
 */
const moveToCart = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query(
            'UPDATE cart SET saved_for_later = 0 WHERE id = ? AND user_id = ?', [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Item not found.' });
        }

        res.json({ success: true, message: 'Item moved to cart.' });
    } catch (error) {
        console.error('Move to cart error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/cart/count
 * Get cart item count
 */
const getCartCount = async (req, res) => {
    try {
        const [count] = await pool.query(
            'SELECT COUNT(*) as count FROM cart WHERE user_id = ? AND saved_for_later = 0',
            [req.user.id]
        );
        res.json({ success: true, data: { count: count[0].count } });
    } catch (error) {
        console.error('Cart count error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = {
    getCart, addToCart, updateCartItem, removeFromCart,
    clearCart, saveForLater, moveToCart, getCartCount
};

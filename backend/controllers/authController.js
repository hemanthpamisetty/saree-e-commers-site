// =============================================
// Auth Controller - Registration, Login, Password Management
// =============================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { sendEmail } = require('../services/emailService');
const { createNotification } = require('./notificationController');

const JWT_SECRET = process.env.JWT_SECRET || 'sri_venkateshwara_sarees_jwt_secret_key_2024';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Generate JWT Token
 */
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
};

/**
 * POST /api/auth/register
 * Register a new customer
 */
const register = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
        }

        // Check if user already exists
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const [result] = await pool.query(
            'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone || null, hashedPassword, 'customer']
        );

        const token = generateToken(result.insertId, 'customer');

        // Trigger admin notification
        createNotification('new_user', 'New Customer Registered', `${name} (${email}) has registered.`, '/admin/users');

        // Send welcome email
        try {
            await sendEmail({
                to: email,
                subject: 'Welcome to Sri Venkateshwara Sarees!',
                html: `
                    <div style="font-family: 'Poppins', sans-serif; max-width: 600px; margin: 0 auto;">
                        <div style="background: linear-gradient(135deg, #8B0000, #B22222); padding: 30px; text-align: center;">
                            <h1 style="color: #FFD700; margin: 0;">Sri Venkateshwara Sarees</h1>
                        </div>
                        <div style="padding: 30px; background: #FFF8F0;">
                            <h2 style="color: #333;">Welcome, ${name}! 🙏</h2>
                            <p style="color: #555;">Thank you for joining our family. Explore our exquisite collection of handcrafted sarees from across India.</p>
                            <p style="color: #555;">Use coupon code <strong style="color: #8B0000;">WELCOME10</strong> for 10% off your first order!</p>
                            <a href="#" style="display: inline-block; background: #8B0000; color: #FFD700; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 15px;">Shop Now</a>
                        </div>
                    </div>
                `
            });
        } catch (emailErr) {
            console.log('Welcome email could not be sent:', emailErr.message);
        }

        res.status(201).json({
            success: true,
            message: 'Registration successful!',
            data: {
                id: result.insertId,
                name,
                email,
                role: 'customer',
                token
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
};

/**
 * POST /api/auth/login
 * Login user
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        // Find user
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const user = users[0];

        // Check if blocked
        if (user.is_blocked) {
            return res.status(403).json({ success: false, message: 'Your account has been blocked. Please contact support.' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const token = generateToken(user.id, user.role);

        res.json({
            success: true,
            message: 'Login successful!',
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                avatar: user.avatar,
                force_password_change: user.force_password_change,
                token
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
};

/**
 * POST /api/auth/forgot-password
 * Send password reset email
 */
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required.' });
        }

        const [users] = await pool.query('SELECT id, name FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            // Don't reveal if email exists
            return res.json({ success: true, message: 'If an account exists with this email, you will receive a password reset link.' });
        }

        // Generate reset token
        const resetToken = require('crypto').randomBytes(32).toString('hex');
        const resetExpiry = new Date(Date.now() + 3600000); // 1 hour

        await pool.query('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
            [resetToken, resetExpiry, users[0].id]
        );

        // Send reset email
        try {
            await sendEmail({
                to: email,
                subject: 'Password Reset - Sri Venkateshwara Sarees',
                html: `
                    <div style="font-family: 'Poppins', sans-serif; max-width: 600px; margin: 0 auto;">
                        <div style="background: linear-gradient(135deg, #8B0000, #B22222); padding: 30px; text-align: center;">
                            <h1 style="color: #FFD700; margin: 0;">Password Reset</h1>
                        </div>
                        <div style="padding: 30px; background: #FFF8F0;">
                            <h2 style="color: #333;">Hello, ${users[0].name}</h2>
                            <p style="color: #555;">You requested a password reset. Your reset token is:</p>
                            <div style="background: #fff; border: 2px dashed #8B0000; padding: 15px; text-align: center; margin: 20px 0;">
                                <code style="font-size: 18px; color: #8B0000;">${resetToken}</code>
                            </div>
                            <p style="color: #999; font-size: 12px;">This token expires in 1 hour. If you didn't request this, please ignore this email.</p>
                        </div>
                    </div>
                `
            });
        } catch (emailErr) {
            console.log('Reset email could not be sent:', emailErr.message);
        }

        res.json({ success: true, message: 'If an account exists with this email, you will receive a password reset link.' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/auth/change-password
 * Change password (authenticated)
 */
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Current and new password are required.' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
        }

        // Get user with password
        const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        const isMatch = await bcrypt.compare(currentPassword, users[0].password);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE users SET password = ?, force_password_change = 0 WHERE id = ?',
            [hashedPassword, req.user.id]
        );

        res.json({ success: true, message: 'Password changed successfully.' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/auth/reset-password
 * Reset password with token
 */
const resetPassword = async (req, res) => {
    try {
        const { email, token, newPassword } = req.body;

        if (!email || !token || !newPassword) {
            return res.status(400).json({ success: false, message: 'Email, token and new password are required.' });
        }

        const [users] = await pool.query(
            'SELECT id FROM users WHERE email = ? AND reset_token = ? AND reset_token_expiry > NOW()',
            [email, token]
        );

        if (users.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query(
            'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL, force_password_change = 0 WHERE id = ?',
            [hashedPassword, users[0].id]
        );

        res.json({ success: true, message: 'Password reset successful. You can now login with your new password.' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/auth/profile
 * Get user profile
 */
const getProfile = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, name, email, phone, role, avatar, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        // Get addresses
        const [addresses] = await pool.query('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC', [req.user.id]);

        res.json({
            success: true,
            data: { ...users[0], addresses }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/auth/profile
 * Update user profile
 */
const updateProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;

        let avatarPath = null;
        if (req.file) {
            const { processImage } = require('../middleware/uploadMiddleware');
            const result = await processImage(req.file, 'avatars', { width: 200, height: 200, thumbWidth: 80, thumbHeight: 80 });
            avatarPath = result.path;
        }

        let query = 'UPDATE users SET name = ?, phone = ?';
        let params = [name || req.user.name, phone || null];

        if (avatarPath) {
            query += ', avatar = ?';
            params.push(avatarPath);
        }

        query += ' WHERE id = ?';
        params.push(req.user.id);

        await pool.query(query, params);

        // Return updated profile
        const [users] = await pool.query(
            'SELECT id, name, email, phone, role, avatar, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        res.json({
            success: true,
            message: 'Profile updated successfully.',
            data: users[0]
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/auth/address
 * Add a new address
 */
const addAddress = async (req, res) => {
    try {
        const { full_name, phone, address_line1, address_line2, city, state, pincode, is_default } = req.body;

        if (!full_name || !phone || !address_line1 || !city || !state || !pincode) {
            return res.status(400).json({ success: false, message: 'Please fill all required address fields.' });
        }

        // If setting as default, unset other defaults
        if (is_default) {
            await pool.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
        }

        const [result] = await pool.query(
            'INSERT INTO addresses (user_id, full_name, phone, address_line1, address_line2, city, state, pincode, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, full_name, phone, address_line1, address_line2 || null, city, state, pincode, is_default ? 1 : 0]
        );

        res.status(201).json({
            success: true,
            message: 'Address added successfully.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Add address error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/auth/address/:id
 * Update an address
 */
const updateAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, phone, address_line1, address_line2, city, state, pincode, is_default } = req.body;

        // Check ownership
        const [addr] = await pool.query('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [id, req.user.id]);
        if (addr.length === 0) {
            return res.status(404).json({ success: false, message: 'Address not found.' });
        }

        if (is_default) {
            await pool.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
        }

        await pool.query(
            'UPDATE addresses SET full_name = ?, phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, pincode = ?, is_default = ? WHERE id = ?',
            [full_name, phone, address_line1, address_line2 || null, city, state, pincode, is_default ? 1 : 0, id]
        );

        res.json({ success: true, message: 'Address updated successfully.' });
    } catch (error) {
        console.error('Update address error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/auth/address/:id
 * Delete an address
 */
const deleteAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [id, req.user.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Address not found.' });
        }

        res.json({ success: true, message: 'Address deleted successfully.' });
    } catch (error) {
        console.error('Delete address error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = {
    register, login, forgotPassword, changePassword, resetPassword,
    getProfile, updateProfile, addAddress, updateAddress, deleteAddress
};

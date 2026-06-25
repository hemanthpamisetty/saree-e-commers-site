// =============================================
// File Upload Middleware (Multer + Sharp)
// =============================================

const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '..', 'uploads');
const productDir = path.join(uploadDir, 'products');
const bannerDir = path.join(uploadDir, 'banners');
const avatarDir = path.join(uploadDir, 'avatars');
const categoryDir = path.join(uploadDir, 'categories');
const thumbDir = path.join(uploadDir, 'thumbnails');

[uploadDir, productDir, bannerDir, avatarDir, categoryDir, thumbDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Multer storage configuration
const storage = multer.memoryStorage();

// File filter - allow only images
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPG, JPEG, PNG, and WebP are allowed.'), false);
    }
};

// Multer upload instance
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB
    }
});

/**
 * Process and save uploaded image with Sharp
 * Compresses, resizes, and generates thumbnail
 */
const processImage = async (file, subDir, options = {}) => {
    const {
        width = 800,
        height = 1000,
        quality = 80,
        thumbWidth = 300,
        thumbHeight = 375
    } = options;

    const filename = `${uuidv4()}${path.extname(file.originalname) || '.jpg'}`;
    const filepath = path.join(uploadDir, subDir, filename);
    const thumbFilename = `thumb_${filename}`;
    const thumbPath = path.join(thumbDir, thumbFilename);

    // Process main image
    await sharp(file.buffer)
        .resize(width, height, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality })
        .toFile(filepath);

    // Generate thumbnail
    await sharp(file.buffer)
        .resize(thumbWidth, thumbHeight, { fit: 'cover' })
        .jpeg({ quality: 60 })
        .toFile(thumbPath);

    return {
        filename,
        path: `/uploads/${subDir}/${filename}`,
        thumbnail: `/uploads/thumbnails/${thumbFilename}`
    };
};

/**
 * Process multiple images
 */
const processMultipleImages = async (files, subDir) => {
    const results = [];
    for (const file of files) {
        const result = await processImage(file, subDir);
        results.push(result);
    }
    return results;
};

// Upload middleware for single product image
const uploadProductImage = upload.single('image');

// Upload middleware for multiple product images
const uploadProductImages = upload.array('images', 5);

// Upload middleware for banner image
const uploadBannerImage = upload.single('image');

// Upload middleware for avatar
const uploadAvatar = upload.single('avatar');

// Upload middleware for category image
const uploadCategoryImage = upload.single('image');

// Error handler for multer
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File too large. Maximum size is 5MB.'
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    if (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    next();
};

module.exports = {
    upload,
    uploadProductImage,
    uploadProductImages,
    uploadBannerImage,
    uploadAvatar,
    uploadCategoryImage,
    processImage,
    processMultipleImages,
    handleUploadError
};

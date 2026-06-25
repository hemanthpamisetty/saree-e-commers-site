const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Create a dummy text file and rename it to .jpg (Multer file filter checks mimetype, not content? Wait, sharp will fail if it's not a real image!)
// Let's copy a real image from frontend/public/assets/images
const sourceImg = path.join(__dirname, '../frontend/public/assets/images/categories/silk.jpg');

async function testUpload() {
    try {
        // First login to get token
        const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
            email: 'admin@srisarees.com',
            password: 'admin'
        });
        const token = loginRes.data.token;

        const form = new FormData();
        form.append('name', 'Test Multi Image Saree');
        form.append('price', '9999');
        form.append('description', 'Test desc');
        
        // Append same image twice
        form.append('images', fs.createReadStream(sourceImg));
        form.append('images', fs.createReadStream(sourceImg));

        console.log("Sending request...");
        const res = await axios.post('http://localhost:3000/api/products', form, {
            headers: {
                ...form.getHeaders(),
                Authorization: `Bearer ${token}`
            }
        });
        console.log("Response:", res.data);
    } catch(e) {
        console.error("Error:", e.response ? e.response.data : e.message);
    }
}
testUpload();

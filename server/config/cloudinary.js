const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'fykvplqc',
  api_key: process.env.CLOUDINARY_API_KEY || '989871524688814',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'Gf74iYuRe81YF920owvUS2dz_ao'
});

module.exports = cloudinary;
// Global Process Error Handlers for Crash Prevention
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // ignore if not supported
}
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');

const eventRoutes = require('./routes/eventRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// CRITICAL FIX: Trust Render's proxy immediately after initializing Express
app.set('trust proxy', 1);

const PORT = process.env.PORT || 5000;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(cors({
  origin: true,
  credentials: true,
  exposedHeaders: ['Content-Disposition']
}));

// Route handler for Chrome DevTools background checks to prevent 404 logs
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  res.status(200).json({});
});

// Global Request Timeout Middleware (60s to allow image uploads to Cloudinary)
app.use((req, res, next) => {
  req.setTimeout(60000, () => {
    if (!res.headersSent) {
      res.status(408).json({ success: false, message: 'Request Timeout' });
    }
  });
  next();
});

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use((req, res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  if (req.params) mongoSanitize.sanitize(req.params);
  if (req.query) mongoSanitize.sanitize(req.query);
  next();
});
app.use(cookieParser());

const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;
if (!mongoURI) {
  console.error('❌ FATAL ERROR: No MongoDB URI provided in environment variables.');
  process.exit(1);
}

mongoose.connect(mongoURI, { 
  serverSelectionTimeoutMS: 5000, 
  family: 4 
})
.then(() => console.log('✅ DATABASE CONNECTED SUCCESSFULLY!'))
.catch((err) => {
  console.error('❌ DATABASE CONNECTION ERROR:', err.message);
  process.exit(1);
});

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Pixelit API Server is running', health: '/api/v1/health' });
});

app.get('/ping', (req, res) => {
  res.send('Server is alive!');
});

// Database Health Route
app.get('/api/v1/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({ dbStatus: mongoose.connection.readyState });
});

app.use('/api/v1/event', eventRoutes);
app.use('/api/v1/registrations', registrationRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Max size is 5MB.' });
  }
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
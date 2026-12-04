const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const logger = require('./utils/logger');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const path = require('path');

const app = express();

// security headers on every response
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));


//allow only the React app's origin to call this API from a browser
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// prevent the unlimited adding auth endpoints: 20 max for 15 min pur IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many requests, please try again later' },
});
app.use('/api/v1/user', authLimiter);

// parse JSON bodies
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
// HTTP request log -> winston (method, path, status, time)
app.use(morgan(':method :url :status - :response-time ms', {
  stream: { write: (msg) => logger.info(msg.trim()) }
}));



//Link to UserRoute
const userRoutes = require('./routes/userRoutes');
app.use('/api/v1/user', userRoutes);
//link to employeeRoute
const employeeRoutes = require('./routes/employeeRoutes');
app.use('/api/v1/emp', employeeRoutes);

// health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});


//error handler
const { notFound, errorHandler } = require('./middleware/errorHandler');
app.use(notFound);
app.use(errorHandler);


module.exports = app;
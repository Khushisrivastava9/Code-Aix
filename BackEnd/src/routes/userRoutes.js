const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { registerUser, loginUser, forgotPassword, resetPassword, verifyEmail, refreshToken, logout } = require('../controllers/userController');


const authLimiter = rateLimit({
	windowMs: 60 * 1000, 
	max: 6,
	message: { message: 'Too many requests, please try again later.' },
});

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);
router.post('/refresh-token', authLimiter, refreshToken);
router.get('/verify-email', authLimiter, verifyEmail);
router.post('/logout', authLimiter, logout);

module.exports = router;
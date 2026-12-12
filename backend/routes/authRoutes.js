const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const limit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 35,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Demasiados intentos. Inténtalo más tarde.' }
});

router.post('/register', limit, register);
router.post('/login', limit, login);
router.get('/me', protect, getMe);

module.exports = router;

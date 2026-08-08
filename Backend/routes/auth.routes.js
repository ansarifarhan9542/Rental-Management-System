// routes/auth.routes.js
const express = require('express');
const router = express.Router();
const auth = require('../controllers/authcontroller');
const { authenticate } = require('../middlewares/auth');

// Public
router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/refresh', auth.refresh);
router.post('/forgot-password', auth.forgotPassword);
router.post('/reset-password', auth.resetPassword);

// Authenticated (any role) — self-service profile (AUTH-07, CUST-09/10)
router.get('/me', authenticate, auth.me);
router.patch('/me', authenticate, auth.updateProfile);
router.post('/me/change-password', authenticate, auth.changePassword);

router.get('/me/addresses', authenticate, auth.listAddresses);
router.post('/me/addresses', authenticate, auth.addAddress);
router.delete('/me/addresses/:addressId', authenticate, auth.deleteAddress);

router.get('/me/payment-methods', authenticate, auth.listPaymentMethods);
router.post('/me/payment-methods', authenticate, auth.addPaymentMethod);
router.delete('/me/payment-methods/:methodId', authenticate, auth.deletePaymentMethod);

module.exports = router;

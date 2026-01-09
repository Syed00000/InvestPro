const express = require('express');
const router = express.Router();
const { getDashboardStats, getROIHistory, getReferrals, getLevelIncome, deposit } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/dashboard', protect, getDashboardStats);
router.get('/roi-history', protect, getROIHistory);
router.get('/referrals', protect, getReferrals);
router.get('/level-income', protect, getLevelIncome);
router.post('/deposit', protect, deposit);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
    createInvestment,
    getMyInvestments,
    getInvestmentById,
    updateInvestment,
    deleteInvestment
} = require('../controllers/investmentController');
const { protect } = require('../middlewares/authMiddleware');

// Create and Get All
router.route('/')
    .post(protect, createInvestment);

router.route('/my')
    .get(protect, getMyInvestments);

// Get, Update, Delete by ID
router.route('/:id')
    .get(protect, getInvestmentById)
    .put(protect, updateInvestment)
    .delete(protect, deleteInvestment);

module.exports = router;

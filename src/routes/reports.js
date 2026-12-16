const express = require('express');
const controller = require('../controllers/reportController');

const router = express.Router();

router.get('/revenue', controller.getRevenueReport);

module.exports = router;

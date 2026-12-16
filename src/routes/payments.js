const express = require('express');
const controller = require('../controllers/paymentController');

const router = express.Router();

router.get('/', controller.listPayments);

module.exports = router;

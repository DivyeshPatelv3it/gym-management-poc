const express = require('express');

const router = express.Router();

router.use('/members', require('./members'));
router.use('/classes', require('./classes'));
router.use('/payments', require('./payments'));
router.use('/reports', require('./reports'));
router.use('/plans', require('./plans'));

module.exports = router;

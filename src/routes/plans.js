const express = require('express');
const controller = require('../controllers/planController');

const router = express.Router();

router.get('/', controller.listPlans);

module.exports = router;

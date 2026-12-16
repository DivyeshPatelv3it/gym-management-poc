const express = require('express');
const controller = require('../controllers/classController');

const router = express.Router();

router.post('/', controller.createClass);
router.get('/schedule', controller.getSchedule);
router.post('/:classId/book', controller.bookClass);

module.exports = router;

const express = require('express');
const controller = require('../controllers/memberController');

const router = express.Router();

router.post('/', controller.registerMember);
router.get('/', controller.listMembers);
router.get('/search', controller.searchMembers);
router.get('/:id', controller.getMember);
router.post('/:id/renew', controller.renewMembership);

module.exports = router;

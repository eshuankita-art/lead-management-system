const express = require('express');
const { trackOpen, trackClick } = require('../controllers/trackController');

const router = express.Router();

router.get('/open/:token', trackOpen);
router.get('/click/:token', trackClick);

module.exports = router;

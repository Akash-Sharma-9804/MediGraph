const express = require('express');
const router = express.Router();
const conditionController = require('../controllers/conditionController');

router.get('/', conditionController.getConditions);

module.exports = router;

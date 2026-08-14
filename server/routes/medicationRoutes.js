const express = require('express');
const router = express.Router();
const medicationController = require('../controllers/medicationController');
const { validate } = require('../middleware/validate');
const { medicationSchema } = require('../validators/medicationValidator');

router.get('/', medicationController.getMedications);
router.post('/', validate(medicationSchema), medicationController.createMedication);

module.exports = router;

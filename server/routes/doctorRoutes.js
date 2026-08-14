const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { validate } = require('../middleware/validate');
const { doctorSchema } = require('../validators/doctorValidator');

router.get('/', doctorController.getDoctors);
router.post('/', validate(doctorSchema), doctorController.createDoctor);

module.exports = router;

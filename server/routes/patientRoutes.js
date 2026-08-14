const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const interactionController = require('../controllers/interactionController');
const { validate } = require('../middleware/validate');
const { patientSchema } = require('../validators/patientValidator');

router.get('/', patientController.getPatients);
router.get('/:id', patientController.getPatient);
router.post('/', validate(patientSchema), patientController.createPatient);
router.put('/:id', validate(patientSchema), patientController.updatePatient);
router.delete('/:id', patientController.deletePatient);
router.get('/:id/medications', patientController.getPatientMedications);
router.post('/:id/medications', patientController.addPatientMedication);
router.delete('/:id/medications/:medicationId', patientController.removePatientMedication);
router.get('/:id/interactions', interactionController.getPatientInteractions);
router.get('/:id/risk-chains', interactionController.getPatientRiskChains);
router.get('/:id/network', interactionController.getPatientNetwork);
router.get('/:id/network/1hop', interactionController.getPatientNetwork1Hop);
router.get('/:id/network/chain', interactionController.getPatientNetworkInteractionChain);
router.get('/:id/network/risk', interactionController.getPatientNetworkRiskPropagation);
router.get('/:id/risk-score', interactionController.getPatientRiskScore);
router.get('/:id/conditions', interactionController.getPatientConditions);
router.get('/:id/prescribing-doctors', interactionController.getPatientPrescribingDoctors);

module.exports = router;

const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');

router.get('/', interactionController.getAllInteractions);
router.get('/patients/:id/interactions', interactionController.getPatientInteractions);
router.get('/patients/:id/risk-chains', interactionController.getPatientRiskChains);
router.get('/patients/:id/network', interactionController.getPatientNetwork);
router.get('/patients/:id/network/1hop', interactionController.getPatientNetwork1Hop);
router.get('/patients/:id/network/chain', interactionController.getPatientNetworkInteractionChain);
router.get('/patients/:id/network/risk', interactionController.getPatientNetworkRiskPropagation);
router.get('/patients/:id/risk-score', interactionController.getPatientRiskScore);
router.get('/high-risk', interactionController.getHighRiskPatients);

module.exports = router;

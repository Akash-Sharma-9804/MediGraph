const interactionService = require('../services/interactionService');

const getPatientInteractions = async (req, res, next) => {
  try {
    const interactions = await interactionService.getInteractionsForPatient(req.params.id);
    res.json(interactions);
  } catch (err) {
    next(err);
  }
};

const getPatientRiskChains = async (req, res, next) => {
  try {
    const chains = await interactionService.getIndirectRiskChains(req.params.id);
    res.json(chains);
  } catch (err) {
    next(err);
  }
};

const getPatientNetwork = async (req, res, next) => {
  try {
    const network = await interactionService.getPatientNetwork(req.params.id);
    res.json(network);
  } catch (err) {
    next(err);
  }
};

const getAllInteractions = async (req, res, next) => {
  try {
    const interactions = await interactionService.getAllInteractions();
    res.json(interactions);
  } catch (err) {
    next(err);
  }
};

const getPatientNetwork1Hop = async (req, res, next) => {
  try {
    const network = await interactionService.getPatientNetwork1Hop(req.params.id);
    res.json(network);
  } catch (err) {
    next(err);
  }
};

const getPatientNetworkInteractionChain = async (req, res, next) => {
  try {
    const network = await interactionService.getPatientNetworkInteractionChain(req.params.id);
    res.json(network);
  } catch (err) {
    next(err);
  }
};

const getPatientNetworkRiskPropagation = async (req, res, next) => {
  try {
    const network = await interactionService.getPatientNetworkRiskPropagation(req.params.id);
    res.json(network);
  } catch (err) {
    next(err);
  }
};

const getPatientRiskScore = async (req, res, next) => {
  try {
    const score = await interactionService.getPatientRiskScore(req.params.id);
    res.json(score);
  } catch (err) {
    next(err);
  }
};

const getHighRiskPatients = async (req, res, next) => {
  try {
    const patients = await interactionService.getHighRiskPatients();
    res.json(patients);
  } catch (err) {
    next(err);
  }
};

const getPatientConditions = async (req, res, next) => {
  try {
    const conditions = await interactionService.getPatientConditions(req.params.id);
    res.json(conditions);
  } catch (err) {
    next(err);
  }
};

const getPatientPrescribingDoctors = async (req, res, next) => {
  try {
    const doctors = await interactionService.getPatientPrescribingDoctors(req.params.id);
    res.json(doctors);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPatientInteractions,
  getPatientRiskChains,
  getPatientNetwork,
  getAllInteractions,
  getPatientNetwork1Hop,
  getPatientNetworkInteractionChain,
  getPatientNetworkRiskPropagation,
  getPatientRiskScore,
  getHighRiskPatients,
  getPatientConditions,
  getPatientPrescribingDoctors,
};

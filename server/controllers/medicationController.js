const medicationService = require('../services/medicationService');

const getMedications = async (req, res, next) => {
  try {
    const medications = await medicationService.getAllMedications();
    res.json(medications);
  } catch (err) {
    next(err);
  }
};

const createMedication = async (req, res, next) => {
  try {
    const medication = await medicationService.createMedication(req.body);
    res.status(201).json(medication);
  } catch (err) {
    next(err);
  }
};

module.exports = { getMedications, createMedication };

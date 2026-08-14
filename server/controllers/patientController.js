const patientService = require('../services/patientService');

const getPatients = async (req, res, next) => {
  try {
    const patients = await patientService.getAllPatients();
    res.json(patients);
  } catch (err) {
    next(err);
  }
};

const getPatient = async (req, res, next) => {
  try {
    const patient = await patientService.getPatientById(req.params.id);
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }
    res.json(patient);
  } catch (err) {
    next(err);
  }
};

const createPatient = async (req, res, next) => {
  try {
    const patient = await patientService.createPatient(req.body);
    res.status(201).json(patient);
  } catch (err) {
    next(err);
  }
};

const updatePatient = async (req, res, next) => {
  try {
    const patient = await patientService.updatePatient(req.params.id, req.body);
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }
    res.json(patient);
  } catch (err) {
    next(err);
  }
};

const deletePatient = async (req, res, next) => {
  try {
    await patientService.deletePatient(req.params.id);
    res.json({ message: 'Patient deleted' });
  } catch (err) {
    next(err);
  }
};

const getPatientMedications = async (req, res, next) => {
  try {
    const medications = await patientService.getPatientMedications(req.params.id);
    res.json(medications);
  } catch (err) {
    next(err);
  }
};

const addPatientMedication = async (req, res, next) => {
  try {
    await patientService.addPatientMedication(req.params.id, req.body.medicationId, req.body.dosage, req.body.since);
    res.status(201).json({ message: 'Medication added' });
  } catch (err) {
    next(err);
  }
};

const removePatientMedication = async (req, res, next) => {
  try {
    await patientService.removePatientMedication(req.params.id, req.params.medicationId);
    res.json({ message: 'Medication removed' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientMedications,
  addPatientMedication,
  removePatientMedication,
};

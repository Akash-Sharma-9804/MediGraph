const doctorService = require('../services/doctorService');

const getDoctors = async (req, res, next) => {
  try {
    const doctors = await doctorService.getAllDoctors();
    res.json(doctors);
  } catch (err) {
    next(err);
  }
};

const createDoctor = async (req, res, next) => {
  try {
    const doctor = await doctorService.createDoctor(req.body);
    res.status(201).json(doctor);
  } catch (err) {
    next(err);
  }
};

module.exports = { getDoctors, createDoctor };

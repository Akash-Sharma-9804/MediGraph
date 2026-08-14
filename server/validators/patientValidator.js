const Joi = require('joi');

const patientSchema = Joi.object({
  name: Joi.string().min(2).required(),
  age: Joi.number().integer().min(0).max(150).required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(7).required(),
});

module.exports = { patientSchema };

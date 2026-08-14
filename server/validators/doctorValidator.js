const Joi = require('joi');

const doctorSchema = Joi.object({
  name: Joi.string().min(2).required(),
  specialization: Joi.string().min(2).required(),
  hospital: Joi.string().min(2).required(),
});

module.exports = { doctorSchema };

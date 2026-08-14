const Joi = require('joi');

const medicationSchema = Joi.object({
  name: Joi.string().min(2).required(),
  genericName: Joi.string().min(2).required(),
  dosageForm: Joi.string().min(2).required(),
  manufacturer: Joi.string().min(2).required(),
});

module.exports = { medicationSchema };

const conditionService = require('../services/conditionService');

const getConditions = async (req, res, next) => {
  try {
    const conditions = await conditionService.getAllConditions();
    res.json(conditions);
  } catch (err) {
    next(err);
  }
};

module.exports = { getConditions };

const { getSession } = require('../db/cognodb');
const { serializeNeo4jValue } = require('../utils/helpers');
const queries = require('../queries/cypherQueries');

const getAllConditions = async () => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_ALL_CONDITIONS);
    return result.records.map((r) => serializeNeo4jValue(r.get('c').properties));
  } finally {
    await session.close();
  }
};

module.exports = { getAllConditions };

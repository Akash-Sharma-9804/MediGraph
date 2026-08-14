const { getSession } = require('../db/cognodb');
const { generateId, serializeNeo4jValue } = require('../utils/helpers');
const queries = require('../queries/cypherQueries');

const getAllMedications = async () => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_ALL_MEDICATIONS);
    return result.records.map((r) => serializeNeo4jValue(r.get('m').properties));
  } finally {
    await session.close();
  }
};

const createMedication = async (data) => {
  const session = getSession();
  try {
    const result = await session.run(queries.CREATE_MEDICATION, {
      id: generateId(),
      ...data,
    });
    return serializeNeo4jValue(result.records[0].get('m').properties);
  } finally {
    await session.close();
  }
};

module.exports = { getAllMedications, createMedication };

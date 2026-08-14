const { getSession } = require('../db/cognodb');
const { generateId, serializeNeo4jValue } = require('../utils/helpers');
const queries = require('../queries/cypherQueries');

const getAllDoctors = async () => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_ALL_DOCTORS);
    return result.records.map((r) => serializeNeo4jValue(r.get('d').properties));
  } finally {
    await session.close();
  }
};

const createDoctor = async (data) => {
  const session = getSession();
  try {
    const result = await session.run(queries.CREATE_DOCTOR, {
      id: generateId(),
      ...data,
    });
    return serializeNeo4jValue(result.records[0].get('d').properties);
  } finally {
    await session.close();
  }
};

module.exports = { getAllDoctors, createDoctor };

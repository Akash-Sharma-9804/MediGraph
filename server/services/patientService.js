const { getSession } = require('../db/cognodb');
const { generateId, serializeNeo4jValue } = require('../utils/helpers');
const queries = require('../queries/cypherQueries');

const getAllPatients = async () => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_ALL_PATIENTS);
    return result.records.map((r) => serializeNeo4jValue(r.get('p').properties));
  } finally {
    await session.close();
  }
};

const getPatientById = async (id) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_BY_ID, { id });
    const props = result.records[0]?.get('p')?.properties || null;
    return props ? serializeNeo4jValue(props) : null;
  } finally {
    await session.close();
  }
};

const createPatient = async (data) => {
  const session = getSession();
  try {
    const result = await session.run(queries.CREATE_PATIENT, {
      id: generateId(),
      ...data,
    });
    return serializeNeo4jValue(result.records[0].get('p').properties);
  } finally {
    await session.close();
  }
};

const updatePatient = async (id, data) => {
  const session = getSession();
  try {
    const result = await session.run(queries.UPDATE_PATIENT, { id, ...data });
    const props = result.records[0]?.get('p')?.properties || null;
    return props ? serializeNeo4jValue(props) : null;
  } finally {
    await session.close();
  }
};

const deletePatient = async (id) => {
  const session = getSession();
  try {
    await session.run(queries.DELETE_PATIENT, { id });
  } finally {
    await session.close();
  }
};

const getPatientMedications = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_MEDICATIONS, { patientId });
    return result.records.map((r) => serializeNeo4jValue({
      ...r.get('m').properties,
      dosage: r.get('dosage'),
      since: r.get('since'),
    }));
  } finally {
    await session.close();
  }
};

const addPatientMedication = async (patientId, medicationId, dosage, since) => {
  const session = getSession();
  try {
    await session.run(queries.ADD_PATIENT_MEDICATION, { patientId, medicationId, dosage, since });
  } finally {
    await session.close();
  }
};

const removePatientMedication = async (patientId, medicationId) => {
  const session = getSession();
  try {
    await session.run(queries.REMOVE_PATIENT_MEDICATION, { patientId, medicationId });
  } finally {
    await session.close();
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientMedications,
  addPatientMedication,
  removePatientMedication,
};

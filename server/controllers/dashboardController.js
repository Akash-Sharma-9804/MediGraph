const queries = require('../queries/cypherQueries');
const { getSession } = require('../db/cognodb');

const getDashboardSummary = async (req, res, next) => {
  // Helper to run a single query in its own session and close it
  const runQuery = async (query, params = {}) => {
    const s = getSession();
    try {
      return await s.run(query, params);
    } finally {
      await s.close();
    }
  };

  try {
    // run quick count queries and summary queries in parallel using separate sessions
    const [pRes, dRes, mRes, sevRes, topMedRes, genderRes, highRiskRes] = await Promise.all([
      runQuery(queries.COUNT_PATIENTS),
      runQuery(queries.COUNT_DOCTORS),
      runQuery(queries.COUNT_MEDICATIONS),
      runQuery(queries.GET_INTERACTION_SEVERITY_COUNTS),
      runQuery(queries.GET_TOP_MEDICATIONS, { limit: 6 }),
      runQuery(queries.GET_GENDER_COUNTS),
      runQuery(queries.GET_HIGH_RISK_PATIENTS),
    ]);

    const patients = pRes.records[0] ? (pRes.records[0].get('count').toNumber ? pRes.records[0].get('count').toNumber() : pRes.records[0].get('count')) : 0;
    const doctors = dRes.records[0] ? (dRes.records[0].get('count').toNumber ? dRes.records[0].get('count').toNumber() : dRes.records[0].get('count')) : 0;
    const medications = mRes.records[0] ? (mRes.records[0].get('count').toNumber ? mRes.records[0].get('count').toNumber() : mRes.records[0].get('count')) : 0;

    const severityData = (sevRes.records || []).map(r => ({
      name: r.get('severity') || 'Unknown',
      value: r.get('count') ? (r.get('count').toNumber ? r.get('count').toNumber() : r.get('count')) : 0,
    }));

    const topMedications = (topMedRes.records || []).map(r => ({
      name: r.get('name'),
      prescriptions: r.get('prescriptions') ? (r.get('prescriptions').toNumber ? r.get('prescriptions').toNumber() : r.get('prescriptions')) : 0,
    }));

    // recent patients in a separate session
    const recentPatientsResult = await runQuery(queries.GET_RECENT_PATIENTS, { limit: 6 });
    const recentPatients = recentPatientsResult.records.map(r => ({ id: r.get('id'), name: r.get('name'), gender: r.get('gender') || null }));

    // build aggregated gender counts from genderRes
    const genderCounts = {};
    if (genderRes && genderRes.records) {
      genderRes.records.forEach(r => {
        const g = r.get('gender') || 'Unknown';
        const c = r.get('count') ? (r.get('count').toNumber ? r.get('count').toNumber() : r.get('count')) : 0;
        genderCounts[g] = (genderCounts[g] || 0) + c;
      });
    }

    const highRiskPatients = (highRiskRes.records || []).map(r => ({
      id: r.get('id'),
      name: r.get('name'),
      age: r.get('age'),
      gender: r.get('gender'),
      interactionCount: r.get('interactionCount') ? (r.get('interactionCount').toNumber ? r.get('interactionCount').toNumber() : r.get('interactionCount')) : 0,
      riskScore: r.get('riskScore') ? (r.get('riskScore').toNumber ? r.get('riskScore').toNumber() : r.get('riskScore')) : 0,
    }));

    res.json({ counts: { patients, doctors, medications, gender: genderCounts }, recentPatients, severityData, topMedications, highRiskPatients });
  } catch (err) {
    console.error('getDashboardSummary error:', err && err.stack ? err.stack : err && err.message ? err.message : err)
    next(err);
  }
};

module.exports = { getDashboardSummary };

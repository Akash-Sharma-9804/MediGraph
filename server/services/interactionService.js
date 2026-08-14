const { getSession } = require('../db/cognodb');
const { serializeNeo4jValue } = require('../utils/helpers');
const queries = require('../queries/cypherQueries');

const getInteractionsForPatient = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_INTERACTIONS_FOR_PATIENT, { patientId });
    return result.records.map((r) => serializeNeo4jValue({
      medicationA: r.get('medicationA'),
      medicationB: r.get('medicationB'),
      severity: r.get('severity'),
      description: r.get('description'),
      doctorA: r.get('doctorA'),
      doctorB: r.get('doctorB'),
    }));
  } finally {
    await session.close();
  }
};

const getIndirectRiskChains = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_INDIRECT_RISK_CHAINS, { patientId });
    return result.records.map((r) => {
      const path = r.get('path');
      const segments = path.segments.map((seg) => ({
        start: seg.start.properties.name,
        end: seg.end.properties.name,
        relationship: seg.relationship.type,
      }));
      return serializeNeo4jValue({ segments });
    });
  } finally {
    await session.close();
  }
};

const getNodeLabel = (node) => {
  if (!node) return '';
  return node.properties.name || node.properties.genericName || node.properties.id || '';
};

const getNodeType = (node) => {
  if (!node) return 'Unknown';
  return node.labels?.[0] || 'Unknown';
};

const getPatientNetwork = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_NETWORK, { patientId });
    if (!result || !result.records || result.records.length === 0) return { nodes: [], edges: [] };

    const nodesMap = new Map();
    const edges = [];

    result.records.forEach((r) => {
      try {
        const p = r.get('p');
        const n1 = r.get('n1');
        const n2 = r.get('n2');
        const n3 = r.get('n3');
        const r1 = r.get('r1');
        const r2 = r.get('r2');
        const r3 = r.get('r3');

        if (p && p.properties && p.properties.id) {
          nodesMap.set(p.properties.id, serializeNeo4jValue({
            id: p.properties.id,
            label: getNodeLabel(p),
            type: 'Patient',
          }));
        }
        if (n1 && n1.properties && n1.properties.id) {
          nodesMap.set(n1.properties.id, serializeNeo4jValue({
            id: n1.properties.id,
            label: getNodeLabel(n1),
            type: getNodeType(n1),
          }));
        }
        if (n2 && n2.properties && n2.properties.id) {
          nodesMap.set(n2.properties.id, serializeNeo4jValue({
            id: n2.properties.id,
            label: getNodeLabel(n2),
            type: getNodeType(n2),
          }));
        }
        if (n3 && n3.properties && n3.properties.id) {
          nodesMap.set(n3.properties.id, serializeNeo4jValue({
            id: n3.properties.id,
            label: getNodeLabel(n3),
            type: getNodeType(n3),
          }));
        }

        // Build edges from known node pairs since relationship start/end are node IDs, not objects
        if (r1 && p && p.properties && n1 && n1.properties) {
          edges.push(serializeNeo4jValue({ source: p.properties.id, target: n1.properties.id, label: r1.type }));
        }
        if (r2 && n1 && n1.properties && n2 && n2.properties) {
          edges.push(serializeNeo4jValue({ source: n1.properties.id, target: n2.properties.id, label: r2.type }));
        }
        if (r3 && n2 && n2.properties && n3 && n3.properties) {
          edges.push(serializeNeo4jValue({ source: n2.properties.id, target: n3.properties.id, label: r3.type }));
        }
      } catch (innerErr) {
        console.error('Error processing network record:', innerErr && innerErr.message);
      }
    });

    const nodes = Array.from(nodesMap.values());
    const uniqueEdges = [];
    const edgeKeys = new Set();
    edges.forEach((e) => {
      const key = `${e.source}-${e.target}-${e.label}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        uniqueEdges.push(e);
      }
    });

    return { nodes, edges: uniqueEdges };
  } catch (err) {
    console.error('getPatientNetwork error:', err && err.message);
    throw err;
  } finally {
    await session.close();
  }
};

const getAllInteractions = async () => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_ALL_INTERACTIONS);
    return result.records.map((r) => serializeNeo4jValue({
      medicationA: r.get('medicationA'),
      medicationB: r.get('medicationB'),
      severity: r.get('severity'),
      description: r.get('description'),
    }));
  } finally {
    await session.close();
  }
};

const addNode = (map, node) => {
  if (!node) return;
  map.set(node.properties.id, serializeNeo4jValue({
    id: node.properties.id,
    label: getNodeLabel(node),
    type: getNodeType(node),
  }));
};

const addEdge = (set, edges, sourceId, targetId, label, severity) => {
  if (!sourceId || !targetId) return;
  const key = `${sourceId}-${targetId}-${label}`;
  if (set.has(key)) return;
  set.add(key);
  edges.push(serializeNeo4jValue({ source: sourceId, target: targetId, label, severity }));
};

const buildNetworkFromQuery = (records, extractors) => {
  const nodesMap = new Map();
  const edges = [];
  const edgeKeys = new Set();

  records.forEach((r) => {
    extractors.forEach((ext) => {
      // only attempt to get a named node when the extractor defines a nodeKey
      if (ext.nodeKey) {
        const node = r.get(ext.nodeKey);
        if (node) addNode(nodesMap, node);
      }

      if (ext.relatedKeys) {
        ext.relatedKeys.forEach((rk) => {
          const related = r.get(rk.key);
          if (related) addNode(nodesMap, related);
        });
      }

      if (ext.edgeKey && ext.sourceKey && ext.targetKey) {
        const rel = r.get(ext.edgeKey);
        const source = r.get(ext.sourceKey);
        const target = r.get(ext.targetKey);
        if (rel && source && target) {
          addEdge(edgeKeys, edges, source.properties.id, target.properties.id, rel.type, rel.properties?.severity);
        }
      }
    });
  });

  return { nodes: Array.from(nodesMap.values()), edges };
};

const getPatientNetwork1Hop = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_NETWORK_1HOP, { patientId });
    return buildNetworkFromQuery(result.records, [
      { nodeKey: 'p' },
      { nodeKey: 'n1', edgeKey: 'r1', sourceKey: 'p', targetKey: 'n1' },
    ]);
  } finally {
    await session.close();
  }
};

const getPatientNetworkInteractionChain = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_NETWORK_INTERACTION_CHAIN, { patientId });
    if (!result || !result.records) return { nodes: [], edges: [] };
    try {
      return buildNetworkFromQuery(result.records, [
        { nodeKey: 'p' },
        { nodeKey: 'm', edgeKey: 't', sourceKey: 'p', targetKey: 'm' },
        { nodeKey: 'm2', edgeKey: 'r', sourceKey: 'm', targetKey: 'm2' },
        { nodeKey: 'd', edgeKey: 'pd', sourceKey: 'd', targetKey: 'm' },
        { nodeKey: 'c', edgeKey: 'tr', sourceKey: 'm', targetKey: 'c' },
      ]);
    } catch (innerErr) {
      console.error('Error building interaction chain network:', innerErr && innerErr.message);
      return { nodes: [], edges: [] };
    }
  } catch (err) {
    console.error('getPatientNetworkInteractionChain error:', err && err.message);
    throw err;
  } finally {
    await session.close();
  }
};

const getPatientNetworkRiskPropagation = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_NETWORK_RISK_PROPAGATION, { patientId });
    if (!result || !result.records) return { nodes: [], edges: [] };
    try {
      return buildNetworkFromQuery(result.records, [
        { nodeKey: 'p' },
        { nodeKey: 'm1', edgeKey: 'r', sourceKey: 'm1', targetKey: 'm2' },
        { nodeKey: 'm2' },
        { nodeKey: 'd1', edgeKey: 'pd1', sourceKey: 'd1', targetKey: 'm1' },
        { nodeKey: 'd2', edgeKey: 'pd2', sourceKey: 'd2', targetKey: 'm2' },
      ]);
    } catch (innerErr) {
      console.error('Error building risk propagation network:', innerErr && innerErr.message);
      return { nodes: [], edges: [] };
    }
  } catch (err) {
    console.error('getPatientNetworkRiskPropagation error:', err && err.message);
    throw err;
  } finally {
    await session.close();
  }
};

const getPatientRiskScore = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_RISK_SCORE, { patientId });
    if (!result.records || result.records.length === 0) {
      return { interactionCount: 0, riskScore: 0, interactions: [] };
    }
    const record = result.records[0];
    return serializeNeo4jValue({
      interactionCount: record.get('interactionCount'),
      riskScore: record.get('riskScore'),
      interactions: record.get('interactions'),
    });
  } finally {
    await session.close();
  }
};

const getHighRiskPatients = async () => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_HIGH_RISK_PATIENTS);
    return result.records.map((r) => serializeNeo4jValue({
      id: r.get('id'),
      name: r.get('name'),
      age: r.get('age'),
      gender: r.get('gender'),
      interactionCount: r.get('interactionCount'),
      riskScore: r.get('riskScore'),
    }));
  } finally {
    await session.close();
  }
};

const getPatientConditions = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_CONDITIONS, { patientId });
    return result.records.map((r) => serializeNeo4jValue(r.get('c').properties));
  } finally {
    await session.close();
  }
};

const getPatientPrescribingDoctors = async (patientId) => {
  const session = getSession();
  try {
    const result = await session.run(queries.GET_PATIENT_PRESCRIBING_DOCTORS, { patientId });
    return result.records.map((r) => serializeNeo4jValue({
      ...r.get('d').properties,
      medications: r.get('medications'),
    }));
  } finally {
    await session.close();
  }
};

module.exports = {
  getInteractionsForPatient,
  getIndirectRiskChains,
  getPatientNetwork,
  getAllInteractions,
  getPatientNetwork1Hop,
  getPatientNetworkInteractionChain,
  getPatientNetworkRiskPropagation,
  getPatientRiskScore,
  getHighRiskPatients,
  getPatientConditions,
  getPatientPrescribingDoctors,
};

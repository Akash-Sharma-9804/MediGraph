module.exports = {
  GET_ALL_PATIENTS: `MATCH (p:Patient) RETURN p ORDER BY p.name`,

  GET_PATIENT_BY_ID: `
    MATCH (p:Patient {id: $id})
    RETURN p
  `,

  CREATE_PATIENT: `
    CREATE (p:Patient {id: $id, name: $name, age: $age, gender: $gender, email: $email, phone: $phone})
    RETURN p
  `,

  UPDATE_PATIENT: `
    MATCH (p:Patient {id: $id})
    SET p.name = $name, p.age = $age, p.gender = $gender, p.email = $email, p.phone = $phone
    RETURN p
  `,

  DELETE_PATIENT: `
    MATCH (p:Patient {id: $id})
    DETACH DELETE p
  `,

  GET_PATIENT_MEDICATIONS: `
    MATCH (p:Patient {id: $patientId})-[t:TAKES]->(m:Medication)
    RETURN m, t.dosage AS dosage, t.since AS since
  `,

  ADD_PATIENT_MEDICATION: `
    MATCH (p:Patient {id: $patientId}), (m:Medication {id: $medicationId})
    MERGE (p)-[t:TAKES]->(m)
    ON CREATE SET t.dosage = $dosage, t.since = $since
    RETURN m
  `,

  REMOVE_PATIENT_MEDICATION: `
    MATCH (p:Patient {id: $patientId})-[t:TAKES]->(m:Medication {id: $medicationId})
    DELETE t
  `,

  GET_ALL_DOCTORS: `MATCH (d:Doctor) RETURN d ORDER BY d.name`,

  CREATE_DOCTOR: `
    CREATE (d:Doctor {id: $id, name: $name, specialization: $specialization, hospital: $hospital})
    RETURN d
  `,

  GET_ALL_MEDICATIONS: `MATCH (m:Medication) RETURN m ORDER BY m.name`,

  CREATE_MEDICATION: `
    CREATE (m:Medication {id: $id, name: $name, genericName: $genericName, dosageForm: $dosageForm, manufacturer: $manufacturer})
    RETURN m
  `,

  GET_ALL_CONDITIONS: `MATCH (c:Condition) RETURN c ORDER BY c.name`,

  // Counts and lightweight dashboard queries
  COUNT_PATIENTS: `MATCH (p:Patient) RETURN count(p) AS count`,
  COUNT_DOCTORS: `MATCH (d:Doctor) RETURN count(d) AS count`,
  COUNT_MEDICATIONS: `MATCH (m:Medication) RETURN count(m) AS count`,
  GET_RECENT_PATIENTS: `MATCH (p:Patient) RETURN p.id AS id, p.name AS name, p.gender AS gender ORDER BY p.name ASC LIMIT $limit`,
  GET_GENDER_COUNTS: `MATCH (p:Patient) RETURN p.gender AS gender, count(p) AS count`,

  GET_INTERACTION_SEVERITY_COUNTS: `MATCH (m1:Medication)-[r:INTERACTS_WITH]->(m2:Medication) RETURN r.severity AS severity, count(*) AS count`,

  GET_TOP_MEDICATIONS: `MATCH (p:Patient)-[:TAKES]->(m:Medication) RETURN m.name AS name, count(p) AS prescriptions ORDER BY prescriptions DESC LIMIT $limit`,

  GET_INTERACTIONS_FOR_PATIENT: `
    MATCH (p:Patient {id: $patientId})-[:TAKES]->(m1:Medication)
    MATCH (p)-[:TAKES]->(m2:Medication)
    MATCH (m1)-[r:INTERACTS_WITH]->(m2)
    WHERE id(m1) < id(m2)
    MATCH (d1:Doctor)-[:PRESCRIBED]->(m1)
    MATCH (d2:Doctor)-[:PRESCRIBED]->(m2)
    RETURN m1.name AS medicationA, m2.name AS medicationB, r.severity AS severity, r.description AS description, d1.name AS doctorA, d2.name AS doctorB
    ORDER BY CASE r.severity
      WHEN 'Critical' THEN 1
      WHEN 'High' THEN 2
      WHEN 'Moderate' THEN 3
      WHEN 'Low' THEN 4
      ELSE 5
    END
  `,

  GET_INDIRECT_RISK_CHAINS: `
    MATCH path = (m1:Medication)-[:INTERACTS_WITH*2..5]->(m2:Medication)
    WHERE m1 <> m2
    RETURN path
    LIMIT 50
  `,

  GET_PATIENT_NETWORK: `
    MATCH (p:Patient {id: $patientId})-[r1]->(n1)
    OPTIONAL MATCH (n1)-[r2]->(n2)
    OPTIONAL MATCH (n2)-[r3:INTERACTS_WITH]->(n3)
    RETURN p, r1, n1, r2, n2, r3, n3
  `,

  GET_PATIENT_NETWORK_1HOP: `
    MATCH (p:Patient {id: $patientId})-[r1]->(n1)
    RETURN p, r1, n1
  `,

  GET_PATIENT_NETWORK_INTERACTION_CHAIN: `
    MATCH (p:Patient {id: $patientId})
    MATCH (p)-[t:TAKES]->(m:Medication)
    OPTIONAL MATCH (m)-[r:INTERACTS_WITH]-(m2:Medication)
    WHERE m2 IS NULL OR m <> m2
    OPTIONAL MATCH (d:Doctor)-[pd:PRESCRIBED]->(m)
    OPTIONAL MATCH (m)-[tr:TREATS]->(c:Condition)
    RETURN p, m, t, r, m2, d, pd, tr, c
  `,

  GET_PATIENT_NETWORK_RISK_PROPAGATION: `
    MATCH (p:Patient {id: $patientId})-[:TAKES]->(m1:Medication)
    MATCH (p)-[:TAKES]->(m2:Medication)
    MATCH (m1)-[r:INTERACTS_WITH]->(m2)
    WHERE id(m1) < id(m2)
    OPTIONAL MATCH (d1:Doctor)-[pd1:PRESCRIBED]->(m1)
    OPTIONAL MATCH (d2:Doctor)-[pd2:PRESCRIBED]->(m2)
    RETURN p, m1, m2, r, d1, d2, pd1, pd2
    ORDER BY CASE r.severity
      WHEN 'Critical' THEN 1
      WHEN 'High' THEN 2
      WHEN 'Moderate' THEN 3
      ELSE 4
    END
    LIMIT 100
  `,

  GET_PATIENT_CONDITIONS: `
    MATCH (p:Patient {id: $patientId})-[:TAKES]->(m:Medication)-[:TREATS]->(c:Condition)
    RETURN DISTINCT c
  `,

  GET_PATIENT_PRESCRIBING_DOCTORS: `
    MATCH (p:Patient {id: $patientId})-[:TAKES]->(m:Medication)
    MATCH (d:Doctor)-[:PRESCRIBED]->(m)
    RETURN DISTINCT d, collect(DISTINCT m.name) AS medications
  `,

  GET_PATIENT_RISK_SCORE: `
    MATCH (p:Patient {id: $patientId})-[:TAKES]->(m1:Medication)
    MATCH (p)-[:TAKES]->(m2:Medication)
    MATCH (m1)-[r:INTERACTS_WITH]->(m2)
    WHERE id(m1) < id(m2)
    RETURN count(r) AS interactionCount,
           sum(CASE r.severity
             WHEN 'Critical' THEN 100
             WHEN 'High' THEN 50
             WHEN 'Moderate' THEN 25
             ELSE 10
           END) AS riskScore,
           collect(DISTINCT {medA: m1.name, medB: m2.name, severity: r.severity}) AS interactions
  `,

  GET_HIGH_RISK_PATIENTS: `
    MATCH (p:Patient)-[:TAKES]->(m1:Medication)
    MATCH (p)-[:TAKES]->(m2:Medication)
    MATCH (m1)-[r:INTERACTS_WITH]->(m2)
    WHERE id(m1) < id(m2)
    WITH p,
         count(r) AS interactionCount,
         sum(CASE r.severity
           WHEN 'Critical' THEN 100
           WHEN 'High' THEN 50
           WHEN 'Moderate' THEN 25
           ELSE 10
         END) AS riskScore
    RETURN p.id AS id, p.name AS name, p.age AS age, p.gender AS gender,
           interactionCount, riskScore
    ORDER BY riskScore DESC
    LIMIT 10
  `,

  GET_ALL_INTERACTIONS: `
    MATCH (p:Patient)-[:TAKES]->(m1:Medication)
    MATCH (p)-[:TAKES]->(m2:Medication)
    MATCH (m1)-[r:INTERACTS_WITH]->(m2)
    WHERE id(m1) < id(m2)
    RETURN m1.name AS medicationA, m2.name AS medicationB, r.severity AS severity, r.description AS description
    ORDER BY CASE r.severity
      WHEN 'Critical' THEN 1
      WHEN 'High' THEN 2
      WHEN 'Moderate' THEN 3
      WHEN 'Low' THEN 4
      ELSE 5
    END
  `,
};

require('dotenv').config();
const { getSession, driver } = require('../db/cognodb');

const faker = require('faker');

const patientsCount = 50;
const doctorsCount = 20;
const medicationsCount = 100;
const conditionsCount = 40;
const interactionsCount = 250;

const generateId = () => Math.random().toString(36).substring(2, 10);

async function clearDatabase(session) {
  await session.run('MATCH (n) DETACH DELETE n');
  console.log('Database cleared');
}

async function createConditions(session) {
  const conditions = [
    { name: 'Hypertension', category: 'Cardiovascular' },
    { name: 'Diabetes Type 2', category: 'Endocrine' },
    { name: 'Atrial Fibrillation', category: 'Cardiovascular' },
    { name: 'Osteoarthritis', category: 'Musculoskeletal' },
    { name: 'Heart Failure', category: 'Cardiovascular' },
    { name: 'Asthma', category: 'Respiratory' },
    { name: 'COPD', category: 'Respiratory' },
    { name: 'Depression', category: 'Mental Health' },
    { name: 'Anxiety', category: 'Mental Health' },
    { name: 'Hyperlipidemia', category: 'Metabolic' },
    { name: 'GERD', category: 'Gastrointestinal' },
    { name: 'Chronic Kidney Disease', category: 'Renal' },
    { name: 'Hypothyroidism', category: 'Endocrine' },
    { name: 'Osteoporosis', category: 'Musculoskeletal' },
    { name: 'Migraine', category: 'Neurological' },
    { name: 'Insomnia', category: 'Sleep' },
    { name: 'Allergic Rhinitis', category: 'Immunological' },
    { name: 'Benign Prostatic Hyperplasia', category: 'Urological' },
    { name: 'Anemia', category: 'Hematological' },
    { name: 'Obesity', category: 'Metabolic' },
    { name: 'Stroke Prevention', category: 'Neurological' },
    { name: 'DVT Prophylaxis', category: 'Vascular' },
    { name: 'Glaucoma', category: 'Ophthalmological' },
    { name: 'Epilepsy', category: 'Neurological' },
    { name: 'Parkinson Disease', category: 'Neurological' },
    { name: 'Rheumatoid Arthritis', category: 'Autoimmune' },
    { name: 'Psoriasis', category: 'Dermatological' },
    { name: 'Peptic Ulcer Disease', category: 'Gastrointestinal' },
    { name: 'Chronic Pain', category: 'Pain Management' },
    { name: 'Neuropathy', category: 'Neurological' },
    { name: 'Heartburn', category: 'Gastrointestinal' },
    { name: 'Constipation', category: 'Gastrointestinal' },
    { name: 'Diarrhea', category: 'Gastrointestinal' },
    { name: 'Nausea', category: 'Gastrointestinal' },
    { name: 'Back Pain', category: 'Musculoskeletal' },
    { name: 'Neck Pain', category: 'Musculoskeletal' },
    { name: 'Shoulder Pain', category: 'Musculoskeletal' },
    { name: 'Knee Pain', category: 'Musculoskeletal' },
    { name: 'Hip Pain', category: 'Musculoskeletal' },
    { name: 'Foot Pain', category: 'Musculoskeletal' },
  ];

  const created = [];
  for (const c of conditions) {
    const id = generateId();
    await session.run(
      'CREATE (n:Condition {id: $id, name: $name, category: $category}) RETURN n',
      { id, ...c }
    );
    created.push({ id, ...c });
  }
  console.log(`Created ${created.length} conditions`);
  return created;
}

async function createMedications(session, conditions) {
  const medications = [
    { name: 'Warfarin', genericName: 'Warfarin Sodium', dosageForm: 'Tablet', manufacturer: 'Bristol Myers Squibb' },
    { name: 'Aspirin', genericName: 'Acetylsalicylic Acid', dosageForm: 'Tablet', manufacturer: 'Bayer' },
    { name: 'Ibuprofen', genericName: 'Ibuprofen', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Metformin', genericName: 'Metformin Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Teva' },
    { name: 'Lisinopril', genericName: 'Lisinopril', dosageForm: 'Tablet', manufacturer: 'AstraZeneca' },
    { name: 'Atorvastatin', genericName: 'Atorvastatin Calcium', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Amlodipine', genericName: 'Amlodipine Besylate', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Omeprazole', genericName: 'Omeprazole', dosageForm: 'Capsule', manufacturer: 'AstraZeneca' },
    { name: 'Simvastatin', genericName: 'Simvastatin', dosageForm: 'Tablet', manufacturer: 'Merck' },
    { name: 'Levothyroxine', genericName: 'Levothyroxine Sodium', dosageForm: 'Tablet', manufacturer: 'AbbVie' },
    { name: 'Gabapentin', genericName: 'Gabapentin', dosageForm: 'Capsule', manufacturer: 'Pfizer' },
    { name: 'Metoprolol', genericName: 'Metoprolol Tartrate', dosageForm: 'Tablet', manufacturer: 'AstraZeneca' },
    { name: 'Losartan', genericName: 'Losartan Potassium', dosageForm: 'Tablet', manufacturer: 'Merck' },
    { name: 'Albuterol', genericName: 'Albuterol Sulfate', dosageForm: 'Inhaler', manufacturer: 'GSK' },
    { name: 'Pantoprazole', genericName: 'Pantoprazole Sodium', dosageForm: 'Tablet', manufacturer: 'Wyeth' },
    { name: 'Prednisone', genericName: 'Prednisone', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Fluoxetine', genericName: 'Fluoxetine Hydrochloride', dosageForm: 'Capsule', manufacturer: 'Eli Lilly' },
    { name: 'Escitalopram', genericName: 'Escitalopram Oxalate', dosageForm: 'Tablet', manufacturer: 'Forest' },
    { name: 'Sertraline', genericName: 'Sertraline Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Tramadol', genericName: 'Tramadol Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Grunenthal' },
    { name: 'Acetaminophen', genericName: 'Acetaminophen', dosageForm: 'Tablet', manufacturer: 'J&J' },
    { name: 'Clopidogrel', genericName: 'Clopidogrel Bisulfate', dosageForm: 'Tablet', manufacturer: 'Sanofi' },
    { name: 'Digoxin', genericName: 'Digoxin', dosageForm: 'Tablet', manufacturer: 'GSK' },
    { name: 'Furosemide', genericName: 'Furosemide', dosageForm: 'Tablet', manufacturer: 'Sanofi' },
    { name: 'Spironolactone', genericName: 'Spironolactone', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Hydrochlorothiazide', genericName: 'Hydrochlorothiazide', dosageForm: 'Tablet', manufacturer: 'Merck' },
    { name: 'Carvedilol', genericName: 'Carvedilol', dosageForm: 'Tablet', manufacturer: 'GSK' },
    { name: 'Diltiazem', genericName: 'Diltiazem Hydrochloride', dosageForm: 'Capsule', manufacturer: 'Bausch' },
    { name: 'Verapamil', genericName: 'Verapamil Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Nifedipine', genericName: 'Nifedipine', dosageForm: 'Capsule', manufacturer: 'Bayer' },
    { name: 'Enalapril', genericName: 'Enalapril Maleate', dosageForm: 'Tablet', manufacturer: 'Merck' },
    { name: 'Ramipril', genericName: 'Ramipril', dosageForm: 'Capsule', manufacturer: 'AstraZeneca' },
    { name: 'Captopril', genericName: 'Captopril', dosageForm: 'Tablet', manufacturer: 'BMS' },
    { name: 'Benazepril', genericName: 'Benazepril Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Novartis' },
    { name: 'Fosinopril', genericName: 'Fosinopril Sodium', dosageForm: 'Tablet', manufacturer: 'BMS' },
    { name: 'Moexipril', genericName: 'Moexipril Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Teva' },
    { name: 'Perindopril', genericName: 'Perindopril Erbumine', dosageForm: 'Tablet', manufacturer: 'Servier' },
    { name: 'Quinapril', genericName: 'Quinapril Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Trandolapril', genericName: 'Trandolapril', dosageForm: 'Tablet', manufacturer: 'Abbott' },
    { name: 'Candesartan', genericName: 'Candesartan Cilexetil', dosageForm: 'Tablet', manufacturer: 'AstraZeneca' },
    { name: 'Irbesartan', genericName: 'Irbesartan', dosageForm: 'Tablet', manufacturer: 'Sanofi' },
    { name: 'Olmesartan', genericName: 'Olmesartan Medoxomil', dosageForm: 'Tablet', manufacturer: 'Daiichi' },
    { name: 'Telmisartan', genericName: 'Telmisartan', dosageForm: 'Tablet', manufacturer: 'Boehringer' },
    { name: 'Valsartan', genericName: 'Valsartan', dosageForm: 'Capsule', manufacturer: 'Novartis' },
    { name: 'Eprosartan', genericName: 'Eprosartan Mesylate', dosageForm: 'Tablet', manufacturer: 'Solvay' },
    { name: 'Azilsartan', genericName: 'Azilsartan Medoxomil', dosageForm: 'Tablet', manufacturer: 'Takeda' },
    { name: 'Aliskiren', genericName: 'Aliskiren Hemifumarate', dosageForm: 'Tablet', manufacturer: 'Novartis' },
    { name: 'Hydralazine', genericName: 'Hydralazine Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Novartis' },
    { name: 'Minoxidil', genericName: 'Minoxidil', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Nitroglycerin', genericName: 'Nitroglycerin', dosageForm: 'Sublingual', manufacturer: 'Pfizer' },
    { name: 'Isosorbide', genericName: 'Isosorbide Mononitrate', dosageForm: 'Tablet', manufacturer: 'Bausch' },
    { name: 'Ranolazine', genericName: 'Ranolazine', dosageForm: 'Tablet', manufacturer: 'Gilead' },
    { name: 'Ivabradine', genericName: 'Ivabradine', dosageForm: 'Tablet', manufacturer: 'Servier' },
    { name: 'Sacubitril', genericName: 'Sacubitril/Valsartan', dosageForm: 'Tablet', manufacturer: 'Novartis' },
    { name: 'Bosentan', genericName: 'Bosentan', dosageForm: 'Tablet', manufacturer: 'Actelion' },
    { name: 'Ambrisentan', genericName: 'Ambrisentan', dosageForm: 'Tablet', manufacturer: 'Gilead' },
    { name: 'Sildenafil', genericName: 'Sildenafil Citrate', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Tadalafil', genericName: 'Tadalafil', dosageForm: 'Tablet', manufacturer: 'Eli Lilly' },
    { name: 'Vardenafil', genericName: 'Vardenafil Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Bayer' },
    { name: 'Doxazosin', genericName: 'Doxazosin Mesylate', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Prazosin', genericName: 'Prazosin Hydrochloride', dosageForm: 'Capsule', manufacturer: 'Pfizer' },
    { name: 'Terazosin', genericName: 'Terazosin Hydrochloride', dosageForm: 'Capsule', manufacturer: 'Abbott' },
    { name: 'Tamsulosin', genericName: 'Tamsulosin Hydrochloride', dosageForm: 'Capsule', manufacturer: 'Boehringer' },
    { name: 'Silodosin', genericName: 'Silodosin', dosageForm: 'Capsule', manufacturer: 'Watson' },
    { name: 'Alfuzosin', genericName: 'Alfuzosin Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Sanofi' },
    { name: 'Finasteride', genericName: 'Finasteride', dosageForm: 'Tablet', manufacturer: 'Merck' },
    { name: 'Dutasteride', genericName: 'Dutasteride', dosageForm: 'Capsule', manufacturer: 'GSK' },
    { name: 'Bicalutamide', genericName: 'Bicalutamide', dosageForm: 'Tablet', manufacturer: 'AstraZeneca' },
    { name: 'Flutamide', genericName: 'Flutamide', dosageForm: 'Capsule', manufacturer: 'Schering' },
    { name: 'Nilutamide', genericName: 'Nilutamide', dosageForm: 'Tablet', manufacturer: 'Aventis' },
    { name: 'Enzalutamide', genericName: 'Enzalutamide', dosageForm: 'Capsule', manufacturer: 'Astellas' },
    { name: 'Abiraterone', genericName: 'Abiraterone Acetate', dosageForm: 'Tablet', manufacturer: 'J&J' },
    { name: 'Apalutamide', genericName: 'Apalutamide', dosageForm: 'Tablet', manufacturer: 'J&J' },
    { name: 'Darolutamide', genericName: 'Darolutamide', dosageForm: 'Tablet', manufacturer: 'Bayer' },
    { name: 'Raloxifene', genericName: 'Raloxifene Hydrochloride', dosageForm: 'Tablet', manufacturer: 'Eli Lilly' },
    { name: 'Tamoxifen', genericName: 'Tamoxifen Citrate', dosageForm: 'Tablet', manufacturer: 'AstraZeneca' },
    { name: 'Toremifene', genericName: 'Toremifene Citrate', dosageForm: 'Tablet', manufacturer: 'Orion' },
    { name: 'Fulvestrant', genericName: 'Fulvestrant', dosageForm: 'Injection', manufacturer: 'AstraZeneca' },
    { name: 'Anastrozole', genericName: 'Anastrozole', dosageForm: 'Tablet', manufacturer: 'AstraZeneca' },
    { name: 'Letrozole', genericName: 'Letrozole', dosageForm: 'Tablet', manufacturer: 'Novartis' },
    { name: 'Exemestane', genericName: 'Exemestane', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Methotrexate', genericName: 'Methotrexate', dosageForm: 'Tablet', manufacturer: 'Teva' },
    { name: 'Hydroxychloroquine', genericName: 'Hydroxychloroquine Sulfate', dosageForm: 'Tablet', manufacturer: 'Sanofi' },
    { name: 'Sulfasalazine', genericName: 'Sulfasalazine', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Leflunomide', genericName: 'Leflunomide', dosageForm: 'Tablet', manufacturer: 'Sanofi' },
    { name: 'Azathioprine', genericName: 'Azathioprine', dosageForm: 'Tablet', manufacturer: 'GSK' },
    { name: 'Mycophenolate', genericName: 'Mycophenolate Mofetil', dosageForm: 'Capsule', manufacturer: 'Roche' },
    { name: 'Cyclosporine', genericName: 'Cyclosporine', dosageForm: 'Capsule', manufacturer: 'Novartis' },
    { name: 'Tacrolimus', genericName: 'Tacrolimus', dosageForm: 'Capsule', manufacturer: 'Astellas' },
    { name: 'Sirolimus', genericName: 'Sirolimus', dosageForm: 'Tablet', manufacturer: 'Pfizer' },
    { name: 'Everolimus', genericName: 'Everolimus', dosageForm: 'Tablet', manufacturer: 'Novartis' },
  ];

  const created = [];
  for (const m of medications) {
    const id = generateId();
    await session.run(
      'CREATE (n:Medication {id: $id, name: $name, genericName: $genericName, dosageForm: $dosageForm, manufacturer: $manufacturer}) RETURN n',
      { id, ...m }
    );
    created.push({ id, ...m });
  }
  console.log(`Created ${created.length} medications`);
  return created;
}

async function createDoctors(session) {
  const specializations = [
    'Cardiology', 'General Medicine', 'Orthopedics', 'Endocrinology', 'Neurology',
    'Pulmonology', 'Nephrology', 'Rheumatology', 'Dermatology', 'Gastroenterology',
    'Hematology', 'Oncology', 'Psychiatry', 'Urology', 'Ophthalmology',
    'ENT', 'Geriatrics', 'Pain Management', 'Nephrology', 'Infectious Disease',
  ];
  const hospitals = [
    'St. Mary Hospital', 'City General Hospital', 'University Medical Center',
    'Northside Hospital', 'Metro Health Clinic', 'Green Valley Hospital',
    'Sunrise Medical Center', 'Royal Care Hospital', 'Peak Health Clinic',
    'Horizon Medical Center',
  ];

  const created = [];
  for (let i = 0; i < doctorsCount; i++) {
    const id = generateId();
    const name = `Dr. ${faker.name.firstName()} ${faker.name.lastName()}`;
    const specialization = specializations[i % specializations.length];
    const hospital = hospitals[i % hospitals.length];
    await session.run(
      'CREATE (n:Doctor {id: $id, name: $name, specialization: $specialization, hospital: $hospital}) RETURN n',
      { id, name, specialization, hospital }
    );
    created.push({ id, name, specialization, hospital });
  }
  console.log(`Created ${created.length} doctors`);
  return created;
}

async function createPatients(session) {
  const created = [];
  for (let i = 0; i < patientsCount; i++) {
    const id = generateId();
    const first = faker.name.firstName();
    const last = faker.name.lastName();
    const name = `${first} ${last}`;
    const age = 65 + Math.floor(Math.random() * 35);
    const gender = Math.random() > 0.5 ? 'Male' : 'Female';
    const email = faker.internet.email(first, last).toLowerCase();
    const phone = faker.phone.phoneNumber('##########');
    await session.run(
      'CREATE (n:Patient {id: $id, name: $name, age: $age, gender: $gender, email: $email, phone: $phone}) RETURN n',
      { id, name, age, gender, email, phone }
    );
    created.push({ id, name, age, gender, email, phone });
  }
  console.log(`Created ${created.length} patients`);
  return created;
}

async function createInteractions(session, medications) {
  const severities = ['Low', 'Moderate', 'High', 'Critical'];
  const descriptions = [
    'May increase bleeding risk.',
    'Can cause elevated potassium levels.',
    'May reduce efficacy of one or both drugs.',
    'Potential for severe hypotension.',
    'Increased risk of kidney damage.',
    'May cause irregular heartbeat.',
    'Can lead to excessive sedation.',
    'Possible serotonin syndrome.',
    'Increased risk of muscle damage.',
    'May cause severe hyperglycemia.',
  ];

  let created = 0;
  const pairs = new Set();
  while (created < interactionsCount) {
    const m1 = medications[Math.floor(Math.random() * medications.length)];
    const m2 = medications[Math.floor(Math.random() * medications.length)];
    if (m1.id === m2.id) continue;
    const key = [m1.id, m2.id].sort().join('-');
    if (pairs.has(key)) continue;
    pairs.add(key);

    const severity = severities[Math.floor(Math.random() * severities.length)];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];
    await session.run(
      'MATCH (a:Medication {id: $id1}), (b:Medication {id: $id2}) CREATE (a)-[:INTERACTS_WITH {severity: $severity, description: $description}]->(b)',
      { id1: m1.id, id2: m2.id, severity, description }
    );
    created++;
  }
  console.log(`Created ${created} interactions`);
}

async function linkMedicationsToConditions(session, medications, conditions) {
  for (const m of medications) {
    const num = 1 + Math.floor(Math.random() * 3);
    const shuffled = [...conditions].sort(() => 0.5 - Math.random());
    for (let i = 0; i < num; i++) {
      await session.run(
        'MATCH (med:Medication {id: $medId}), (cond:Condition {id: $condId}) CREATE (med)-[:TREATS]->(cond)',
        { medId: m.id, condId: shuffled[i].id }
      );
    }
  }
  console.log('Linked medications to conditions');
}

async function linkPatientsToDoctorsAndMedications(session, patients, doctors, medications) {
  for (const p of patients) {
    const numDoctors = 1 + Math.floor(Math.random() * 3);
    const chosenDoctors = [...doctors].sort(() => 0.5 - Math.random()).slice(0, numDoctors);
    for (const d of chosenDoctors) {
      await session.run(
        'MATCH (patient:Patient {id: $pid}), (doctor:Doctor {id: $did}) CREATE (patient)-[:VISITED]->(doctor)',
        { pid: p.id, did: d.id }
      );
    }

    const numMeds = 2 + Math.floor(Math.random() * 6);
    const chosenMeds = [...medications].sort(() => 0.5 - Math.random()).slice(0, numMeds);
    for (const m of chosenMeds) {
      const dosage = `${(5 + Math.floor(Math.random() * 95))} mg`;
      const since = new Date(Date.now() - Math.floor(Math.random() * 2 * 365 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0];
      await session.run(
        'MATCH (patient:Patient {id: $pid}), (med:Medication {id: $mid}) CREATE (patient)-[:TAKES {dosage: $dosage, since: $since}]->(med)',
        { pid: p.id, mid: m.id, dosage, since }
      );

      const prescribingDoctor = chosenDoctors[Math.floor(Math.random() * chosenDoctors.length)];
      await session.run(
        'MATCH (doctor:Doctor {id: $did}), (med:Medication {id: $mid}) CREATE (doctor)-[:PRESCRIBED]->(med)',
        { did: prescribingDoctor.id, mid: m.id }
      );
    }
  }
  console.log('Linked patients to doctors and medications');
}

async function seed() {
  const session = getSession();
  try {
    await clearDatabase(session);
    const conditions = await createConditions(session);
    const medications = await createMedications(session, conditions);
    const doctors = await createDoctors(session);
    const patients = await createPatients(session);
    await createInteractions(session, medications);
    await linkMedicationsToConditions(session, medications, conditions);
    await linkPatientsToDoctorsAndMedications(session, patients, doctors, medications);
    console.log('Seeding complete');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    await session.close();
    await driver.close();
    process.exit(0);
  }
}

seed();

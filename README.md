# MediGraph: Medication Interaction & Care-Coordination Explorer

A full-stack web application that uses a **graph database (CognoDB)** to identify dangerous medication interactions in elderly patients treated by multiple doctors.

---

## Table of Contents

1. [Use Case](#use-case)
2. [Why a Graph Database?](#why-a-graph-database)
3. [Data Model](#data-model)
4. [Architecture](#architecture)
5. [Setup & Run Instructions](#setup--run-instructions)
   - [Prerequisites](#prerequisites)
   - [Create a CognoDB Instance](#create-a-cognodb-instance)
   - [Install Dependencies](#install-dependencies)
   - [Environment Variables](#environment-variables)
   - [Seed the Database](#seed-the-database)
   - [Run the Application](#run-the-application)
6. [Main Queries Explained](#main-queries-explained)
7. [API Endpoints](#api-endpoints)
8. [UI Screenshots](#ui-screenshots)
9. [Project Structure](#project-structure)
10. [Technologies](#technologies)
11. [License](#license)

---

## Use Case

Modern patients—especially older adults with chronic conditions—often receive care from **multiple specialists**. Each doctor may prescribe medications independently, and as the prescription list grows, so does the risk of **dangerous drug-drug interactions**.

**MediGraph helps care teams answer questions like:**

- Which medications does a patient currently take?
- Which of those medications interact with each other?
- How severe is each interaction (Critical / High / Moderate / Low)?
- Which doctor prescribed each conflicting medication?
- Which patients are at the highest overall risk?
- How do interactions propagate through a patient's care network?

By modeling patients, doctors, medications, conditions, and interactions as a **connected graph**, MediGraph makes complex relationship analysis fast, visual, and intuitive.

---

## Why a Graph Database?

Traditional relational databases store entities in separate tables and require **multiple joins** to follow relationships. In healthcare, the most important insights are often **relationships**, not isolated records.

| Relational Approach | Graph Approach |
| --- | --- |
| Patients, doctors, medications, and interactions live in separate tables. | Patients, doctors, medications, and conditions are **nodes**. |
| Finding "which doctor prescribed a conflicting medication" needs several joins. | Relationships like `PRESCRIBED`, `TAKES`, and `INTERACTS_WITH` are stored directly as **edges**. |
| Multi-hop queries (e.g., patient → medication → interaction → medication → doctor) become slow and complex. | Graph traversal is the native operation, so multi-hop queries stay fast and readable. |
| Schema changes for new relationship types are rigid. | New node/relationship types can be added naturally without restructuring tables. |

**CognoDB (Neo4j-compatible)** treats relationships as first-class citizens, which is ideal for:

- Medication interaction detection
- Care-network visualization
- Risk propagation across prescribers
- Indirect, multi-hop conflict discovery

---

## Data Model

The graph contains four node labels and five relationship types.

### Nodes

| Label | Properties | Meaning |
| --- | --- | --- |
| `Patient` | `id`, `name`, `age`, `gender`, `email`, `phone` | A person receiving care |
| `Doctor` | `id`, `name`, `specialization`, `hospital` | A healthcare provider |
| `Medication` | `id`, `name`, `genericName`, `dosageForm`, `manufacturer` | A drug or prescription |
| `Condition` | `id`, `name`, `category` | A diagnosed medical condition |

### Relationships

| Relationship | Direction | Properties | Meaning |
| --- | --- | --- | --- |
| `TAKES` | `Patient` → `Medication` | `dosage`, `since` | Patient is taking a medication |
| `VISITED` | `Patient` → `Doctor` | — | Patient visited a doctor |
| `PRESCRIBED` | `Doctor` → `Medication` | — | Doctor prescribed a medication |
| `TREATS` | `Medication` → `Condition` | — | Medication treats a condition |
| `INTERACTS_WITH` | `Medication` → `Medication` | `severity`, `description` | Two medications interact |

### Visual Data Model

```mermaid
graph LR
    P((:Patient<br/>name, age, gender))
    D((:Doctor<br/>specialization, hospital))
    M1((:Medication<br/>name, dosageForm))
    M2((:Medication<br/>name, dosageForm))
    C((:Condition<br/>name, category))

    P --|TAKES<br/>dosage, since|--> M1
    P --|VISITED|--> D
    D --|PRESCRIBED|--> M1
    M1 --|INTERACTS_WITH<br/>severity, description|--> M2
    M1 --|TREATS|--> C
```

### Example Subgraph

```mermaid
graph LR
    P[Patient: Eleanor Rigby]
    D1[Dr. Smith - Cardiology]
    D2[Dr. Jones - Pain Mgmt]
    M1[Medication: Warfarin]
    M2[Medication: Aspirin]
    M3[Medication: Ibuprofen]
    C1[Condition: Atrial Fibrillation]
    C2[Condition: Osteoarthritis]

    P -- TAKES --> M1
    P -- TAKES --> M2
    P -- TAKES --> M3
    P -- VISITED --> D1
    P -- VISITED --> D2
    D1 -- PRESCRIBED --> M1
    D2 -- PRESCRIBED --> M3
    M1 -- INTERACTS_WITH<br/>Critical: bleeding risk --> M2
    M1 -- INTERACTS_WITH<br/>High: bleeding risk --> M3
    M1 -- TREATS --> C1
    M3 -- TREATS --> C2
```

---

## Architecture

```mermaid
flowchart LR
    subgraph Client
        A[React 18 + Vite]
        B[Tailwind CSS]
        C[Recharts / react-force-graph-2d]
    end
    subgraph Server
        D[Express.js]
        E[Neo4j Driver]
    end
    subgraph Database
        F[(CognoDB / Neo4j)]
    end

    A <-->|HTTP /api| D
    D <-->|Bolt protocol| F
```

- **Frontend**: React 18, Vite, React Router, Tailwind CSS, Recharts, react-force-graph-2d, lucide-react
- **Backend**: Node.js, Express, neo4j-driver, Joi validation, Helmet, CORS, Morgan
- **Database**: CognoDB (Neo4j-compatible graph database)

---

## Setup & Run Instructions

### Prerequisites

- [Node.js](https://akash-sharma-9804.github.io) 18 or later
- npm (comes with Node.js) or yarn
- A free CognoDB account

### Create a CognoDB Instance

1. Go to [https://akash-sharma-9804.github.io](https://akash-sharma-9804.github.io) and create a free account.
2. After logging in, click **"New Instance"** or **"Create Database"**.
3. Choose the **free tier** and a region close to you.
4. Wait for the instance status to become **"Active"**.
5. Open the instance details and copy:
   - **Connection URI** (looks like `bolt+s://xxxxxxxx.databases.cognodb.cloud`)
   - **Username** (usually `cognodb`)
   - **Password**

> Keep these credentials safe. You will paste them into `server/.env`.

### Install Dependencies

Open a terminal in the project root and run:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Environment Variables

Create a `.env` file in the `server` folder:

```bash
cd ../server
```

Then create `server/.env`:

```env
PORT=5000
COGNODB_URI=bolt+s://xxxxxxxx.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your-cognodb-password
```

Create a `.env` file in the `client` folder (`client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

> The Vite dev server is already configured to proxy `/api` to `http://localhost:5000`, so `VITE_API_URL` can also be omitted during local development.

### Seed the Database

The seed script creates:

- 40 conditions
- 100 medications
- 250 medication interactions
- 20 doctors
- 50 patients with random medications and doctor visits

Run:

```bash
cd server
npm run seed
```

You should see output like:

```text
Database cleared
Created 40 conditions
Created 100 medications
Created 20 doctors
Created 50 patients
Created 250 interactions
Linked medications to conditions
Linked patients to doctors and medications
Seeding complete
```

### Run the Application

You need **two terminals**.

**Terminal 1 — Start the server:**

```bash
cd server
npm start
```

The API will run on `http://localhost:5000`.

**Terminal 2 — Start the client:**

```bash
cd client
npm run dev
```

The UI will be available at `http://localhost:5173`.

Open your browser and navigate to `http://localhost:5173`.

---

## Main Queries Explained

All Cypher queries live in [`server/queries/cypherQueries.js`](server/queries/cypherQueries.js).

### 1. Find Direct Medication Interactions for a Patient

```cypher
MATCH (p:Patient {id: $patientId})-[:TAKES]->(m1:Medication)
MATCH (p)-[:TAKES]->(m2:Medication)
MATCH (m1)-[r:INTERACTS_WITH]->(m2)
WHERE id(m1) < id(m2)
MATCH (d1:Doctor)-[:PRESCRIBED]->(m1)
MATCH (d2:Doctor)-[:PRESCRIBED]->(m2)
RETURN m1.name AS medicationA,
       m2.name AS medicationB,
       r.severity AS severity,
       r.description AS description,
       d1.name AS doctorA,
       d2.name AS doctorB
ORDER BY CASE r.severity
  WHEN 'Critical' THEN 1
  WHEN 'High' THEN 2
  WHEN 'Moderate' THEN 3
  WHEN 'Low' THEN 4
  ELSE 5
END
```

**What it does:**

- Starts at a specific patient.
- Finds every pair of medications the patient takes.
- Checks whether those medications interact.
- Uses `id(m1) < id(m2)` to avoid returning the same pair twice.
- Joins the prescribing doctors for each medication.
- Sorts results from most to least severe.

**Used in:** Interaction Explorer, Patient Details risk table.

---

### 2. Compute a Patient's Risk Score

```cypher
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
```

**What it does:**

- Counts how many distinct interactions a patient has.
- Assigns a weighted score: Critical = 100, High = 50, Moderate = 25, Low = 10.
- Returns the total risk score and the list of interactions.

**Used in:** Patient Details risk card.

---

### 3. Find High-Risk Patients Across the Whole Population

```cypher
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
RETURN p.id AS id,
       p.name AS name,
       p.age AS age,
       p.gender AS gender,
       interactionCount,
       riskScore
ORDER BY riskScore DESC
LIMIT 10
```

**What it does:**

- Evaluates every patient in the database.
- Aggregates interaction counts and weighted risk scores per patient.
- Returns the top 10 highest-risk patients.

**Used in:** Dashboard "High-Risk Patients" table.

---

### 4. Build a Patient's Care Network for Visualization

```cypher
MATCH (p:Patient {id: $patientId})-[r1]->(n1)
OPTIONAL MATCH (n1)-[r2]->(n2)
OPTIONAL MATCH (n2)-[r3:INTERACTS_WITH]->(n3)
RETURN p, r1, n1, r2, n2, r3, n3
```

**What it does:**

- Walks outward from a patient up to three hops.
- Captures doctors, medications, conditions, and medication-to-medication interactions.
- Returns nodes and relationships that the frontend renders as a force-directed graph.

**Used in:** Graph Explorer → Care Network view.

---

### 5. Discover Indirect Risk Chains

```cypher
MATCH path = (m1:Medication)-[:INTERACTS_WITH*2..5]->(m2:Medication)
WHERE m1 <> m2
RETURN path
LIMIT 50
```

**What it does:**

- Finds paths of 2 to 5 interaction hops between medications.
- Surfaces indirect conflicts that might not be obvious from direct pairs alone.
- Limits results to keep visualization responsive.

**Used in:** Graph Explorer → Risk Propagation view.

---

### 6. Get Prescribing Doctors for a Patient

```cypher
MATCH (p:Patient {id: $patientId})-[:TAKES]->(m:Medication)
MATCH (d:Doctor)-[:PRESCRIBED]->(m)
RETURN DISTINCT d, collect(DISTINCT m.name) AS medications
```

**What it does:**

- Finds every doctor who prescribed any medication the patient takes.
- Collects the list of medications each doctor prescribed.

**Used in:** Patient Details → Prescribing Doctors section.

---

### 7. Dashboard Summary

The dashboard combines several lightweight count and aggregation queries:

```cypher
MATCH (p:Patient) RETURN count(p) AS count
MATCH (d:Doctor) RETURN count(d) AS count
MATCH (m:Medication) RETURN count(m) AS count
MATCH (m1:Medication)-[r:INTERACTS_WITH]->(m2:Medication)
RETURN r.severity AS severity, count(*) AS count
MATCH (p:Patient)-[:TAKES]->(m:Medication)
RETURN m.name AS name, count(p) AS prescriptions
ORDER BY prescriptions DESC LIMIT $limit
```

**Used in:** Dashboard cards, severity pie chart, top-medications bar chart.

---

## API Endpoints

| Resource | Endpoint | Description |
| --- | --- | --- |
| Health | `GET /api/health` | API status check |
| Dashboard | `GET /api/dashboard/summary` | Counts, severity, top meds, high-risk patients |
| Patients | `GET /api/patients` | List all patients |
| Patients | `POST /api/patients` | Create a patient |
| Patients | `GET /api/patients/:id` | Get a patient |
| Patients | `PUT /api/patients/:id` | Update a patient |
| Patients | `DELETE /api/patients/:id` | Delete a patient |
| Patient meds | `GET /api/patients/:id/medications` | Medications a patient takes |
| Patient meds | `POST /api/patients/:id/medications` | Add a medication to a patient |
| Patient meds | `DELETE /api/patients/:id/medications/:medicationId` | Remove a medication |
| Interactions | `GET /api/patients/:id/interactions` | Direct interactions for a patient |
| Interactions | `GET /api/patients/:id/risk-chains` | Indirect interaction chains |
| Network | `GET /api/patients/:id/network` | Full care network |
| Network | `GET /api/patients/:id/network/1hop` | One-hop network |
| Network | `GET /api/patients/:id/network/chain` | Medication interaction chain |
| Network | `GET /api/patients/:id/network/risk` | Risk propagation network |
| Risk | `GET /api/patients/:id/risk-score` | Patient risk score |
| Conditions | `GET /api/patients/:id/conditions` | Conditions treated by patient's meds |
| Doctors | `GET /api/patients/:id/prescribing-doctors` | Doctors who prescribed patient's meds |
| Doctors | `GET /api/doctors` | List all doctors |
| Doctors | `POST /api/doctors` | Create a doctor |
| Medications | `GET /api/medications` | List all medications |
| Medications | `POST /api/medications` | Create a medication |
| Conditions | `GET /api/conditions` | List all conditions |
| Interactions | `GET /api/interactions` | All interactions across all patients |
| High risk | `GET /api/interactions/high-risk` | Top high-risk patients |

---

## UI Screenshots

The screenshots below show the main views of MediGraph. Placeholder images are included in [`docs/screenshots/`](docs/screenshots/). Replace them with real screenshots after you run the app.

### Dashboard

![Dashboard overview](docs/screenshots/dashboard.png)

The dashboard displays summary cards (patients, medications, doctors, critical interactions), a severity pie chart, a top-medications bar chart, recent patients, and a high-risk patients table.

### Patients List

![Patients list](docs/screenshots/patients.png)

Browse and search patients. Click a patient card to open their detailed record.

### Patient Details

![Patient details](docs/screenshots/patient-details.png)

View patient demographics, current medications, prescribing doctors, treated conditions, risk score, and a table of detected interactions.

### Medications Catalog

![Medications catalog](docs/screenshots/medications.png)

Search and filter the medication catalog by dosage form.

### Doctors Directory

![Doctors directory](docs/screenshots/doctors.png)

Browse doctors and filter by specialization.

### Interaction Explorer

![Interaction explorer](docs/screenshots/interactions.png)

Select a patient and see all their medication interactions, filterable by severity. Each row shows the two medications, severity, description, and prescribing doctors.

### Graph Explorer

![Graph explorer](docs/screenshots/graph-explorer.png)

Visualize a patient's care network. Switch between:

- **Care Network** — patient, doctors, medications, and conditions
- **Medication Conflicts** — direct medication interactions
- **Risk Propagation** — how interactions spread across prescribers

---

## Project Structure

```text
MediGraph/
├── README.md
├── client/                       # React frontend
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── AlertBanner.jsx
│       │   ├── DashboardCards.jsx
│       │   ├── DoctorList.jsx
│       │   ├── GraphViewer.jsx
│       │   ├── InteractionTable.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── MedicationTable.jsx
│       │   ├── Navbar.jsx
│       │   ├── PatientList.jsx
│       │   ├── SearchBar.jsx
│       │   └── Sidebar.jsx
│       ├── hooks/
│       │   └── useApi.js
│       ├── layouts/
│       │   └── MainLayout.jsx
│       ├── pages/
│       │   ├── About.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Doctors.jsx
│       │   ├── GraphExplorer.jsx
│       │   ├── Home.jsx
│       │   ├── InteractionExplorer.jsx
│       │   ├── Medications.jsx
│       │   ├── PatientDetails.jsx
│       │   └── Patients.jsx
│       ├── services/
│       │   └── api.js
│       └── utils/
│           └── formatters.js
├── server/                       # Express backend
│   ├── package.json
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   │   ├── conditionController.js
│   │   ├── dashboardController.js
│   │   ├── doctorController.js
│   │   ├── interactionController.js
│   │   ├── medicationController.js
│   │   └── patientController.js
│   ├── db/
│   │   └── cognodb.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── queries/
│   │   └── cypherQueries.js
│   ├── routes/
│   │   ├── conditionRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── interactionRoutes.js
│   │   ├── medicationRoutes.js
│   │   └── patientRoutes.js
│   ├── seed/
│   │   └── seed.js
│   ├── services/
│   │   ├── conditionService.js
│   │   ├── doctorService.js
│   │   ├── interactionService.js
│   │   ├── medicationService.js
│   │   └── patientService.js
│   ├── utils/
│   │   └── helpers.js
│   └── validators/
│       ├── doctorValidator.js
│       ├── medicationValidator.js
│       └── patientValidator.js
└── docs/
    └── screenshots/                # UI screenshots
        ├── dashboard.png
        ├── doctors.png
        ├── graph-explorer.png
        ├── interactions.png
        ├── medications.png
        ├── patient-details.png
        └── patients.png
```

---

## Technologies

- **Frontend**: React 18, Vite, React Router, Tailwind CSS, Recharts, react-force-graph-2d, lucide-react
- **Backend**: Node.js, Express.js, neo4j-driver, Joi, Helmet, CORS, Morgan, dotenv
- **Database**: CognoDB (Neo4j-compatible graph database)
- **Styling**: Tailwind CSS with a custom medical color palette

---

## License

This project is provided as a demonstration and learning resource. Feel free to adapt it for your own use.

---

## Capturing Real Screenshots

To replace the placeholder images with real screenshots:

1. Start the application (`npm start` in `server`, `npm run dev` in `client`).
2. Open `http://localhost:5173` in a browser.
3. Use your browser's screenshot tool or the **Snipping Tool** (Windows) / **Screenshot** (macOS) to capture each view.
4. Save the images into `docs/screenshots/` with these exact filenames:
   - `dashboard.png`
   - `patients.png`
   - `patient-details.png`
   - `medications.png`
   - `doctors.png`
   - `interactions.png`
   - `graph-explorer.png`
5. The README will automatically display the new images.

> Tip: For consistent screenshots, use the same browser window size and make sure the seed data is loaded.

| Network | `GET /api/patients/:id/network` |

## Key Cypher Queries

### Find Dangerous Interactions
```cypher
MATCH (p:Patient)-[:TAKES]->(m1:Medication)
MATCH (p)-[:TAKES]->(m2:Medication)
MATCH (m1)-[r:INTERACTS_WITH]->(m2)
WHERE id(m1) < id(m2)
RETURN m1, m2, r
```

### Indirect Risk Chain
```cypher
MATCH path = (m1:Medication)-[:INTERACTS_WITH*2..5]->(m2:Medication)
RETURN path
```

## Screenshots

*(Add screenshots after deployment)*

## Demo

- **Hosted Demo**: *(Add link after deployment)*
- **Screen Recording**: *(Add link after deployment)*

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios, React Flow
- **Backend**: Node.js, Express, Neo4j Driver, Joi, CORS, Helmet, Morgan
- **Database**: CognoDB (Neo4j-compatible graph database)

## License

MIT

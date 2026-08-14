require('dotenv').config();
const neo4j = require('neo4j-driver');

const driver = neo4j.driver(
  process.env.COGNODB_URI,
  neo4j.auth.basic(process.env.COGNODB_USERNAME, process.env.COGNODB_PASSWORD)
);

const getSession = () => driver.session();

const testConnection = async () => {
  const session = getSession();
  try {
    const result = await session.run('RETURN 1 AS num');
    console.log('CognoDB connected:', result.records[0].get('num').toNumber() === 1);
  } catch (err) {
    console.error('CognoDB connection failed:', err.message);
  } finally {
    await session.close();
  }
};

module.exports = { driver, getSession, testConnection };

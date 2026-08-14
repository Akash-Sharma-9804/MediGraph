const neo4j = require('neo4j-driver');

const generateId = () => Math.random().toString(36).substring(2, 10);

const isNeo4jInteger = (value) =>
  value && typeof value === 'object' && 'low' in value && 'high' in value;

const serializeNeo4jValue = (value) => {
  if (isNeo4jInteger(value)) {
    return neo4j.integer.toNumber(value);
  }
  if (Array.isArray(value)) {
    return value.map(serializeNeo4jValue);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const serialized = {};
    for (const key of Object.keys(value)) {
      serialized[key] = serializeNeo4jValue(value[key]);
    }
    return serialized;
  }
  return value;
};

module.exports = { generateId, serializeNeo4jValue };

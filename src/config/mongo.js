const { MongoClient } = require('mongodb');

async function createMongoCollection({ uri, dbName }) {
  if (!uri) throw new Error('MONGODB_URI must be configured');

  const client = new MongoClient(uri);
  await client.connect();
  const collection = client.db(dbName).collection('jobs');
  await collection.createIndex({ createdAt: -1 });
  return { client, collection };
}

module.exports = { createMongoCollection };

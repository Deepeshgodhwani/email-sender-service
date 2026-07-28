const { MongoClient } = require('mongodb');

async function createMongoCollection({ uri, dbName }) {
  if (!uri) throw new Error('MONGODB_URI must be configured');

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000 });
  try {
    await client.connect();
    const collection = client.db(dbName).collection('jobs');
    await collection.createIndex({ createdAt: -1 });
    await collection.createIndex({ isActive: 1, createdAt: -1 });
    await collection.createIndex({ isActive: 1, lastEmailSentAt: -1 });
    return { client, collection };
  } catch (error) {
    await client.close();
    throw error;
  }
}

module.exports = { createMongoCollection };

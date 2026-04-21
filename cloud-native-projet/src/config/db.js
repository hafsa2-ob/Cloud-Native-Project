const { MongoClient } = require("mongodb");

const url = process.env.MONGODB_URI || "mongodb://mongo:27017/ecommerce";
const dbName = process.env.MONGODB_DB || "ecommerce";

let db;
let memoryMode = false;

async function connectToMongo() {
  try {
    const client = await MongoClient.connect(url, {
      serverSelectionTimeoutMS: 5000,
    });

    db = client.db(dbName);
    memoryMode = false;
    console.log("Mongo connected");
  } catch (error) {
    db = null;
    memoryMode = true;
    console.warn(
      `Mongo unavailable (${error.message}). Falling back to in-memory storage.`
    );
  }
}

function getDb() {
  return db;
}

function isMemoryMode() {
  return memoryMode;
}

module.exports = {
  connectToMongo,
  getDb,
  isMemoryMode,
};

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { isDeepStrictEqual } = require("node:util");

dotenv.config();

const batchSize = 500;

function atlasDatabaseName(uri) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("ATLAS_MIGRATION_URI is not a valid MongoDB connection string.");
  }

  if (parsed.protocol !== "mongodb+srv:" || !parsed.hostname.endsWith(".mongodb.net")) {
    throw new Error("The destination must be a MongoDB Atlas mongodb+srv connection string.");
  }

  const name = decodeURIComponent(parsed.pathname.replace(/^\//, "").split("/")[0]);
  if (!name) throw new Error("The Atlas connection string must include a database name.");
  return name;
}

function isLocalMongo(uri) {
  try {
    const parsed = new URL(uri);
    return parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname);
  } catch {
    return false;
  }
}

function copyableIndexOptions(index) {
  const options = { ...index };
  for (const key of ["key", "ns", "v", "background"]) delete options[key];
  return options;
}

async function copyCollection(sourceDb, targetDb, name) {
  const source = sourceDb.collection(name);
  const target = targetDb.collection(name);
  const cursor = source.find({});
  let copied = 0;

  while (await cursor.hasNext()) {
    const batch = [];
    while (batch.length < batchSize && await cursor.hasNext()) batch.push(await cursor.next());
    const ids = batch.map((document) => document._id);
    const existing = await target.find({ _id: { $in: ids } }).toArray();
    const existingById = new Map(existing.map((document) => [String(document._id), document]));
    const missing = [];

    for (const document of batch) {
      const previous = existingById.get(String(document._id));
      if (!previous) missing.push(document);
      else if (!isDeepStrictEqual(previous, document)) {
        throw new Error(`Atlas already has a different ${name} document with a matching ID; nothing was overwritten.`);
      }
    }

    if (missing.length) await target.insertMany(missing, { ordered: true });
    copied += batch.length;
  }

  const indexes = await source.indexes();
  const additionalIndexes = indexes.filter((index) => index.name !== "_id_");
  if (additionalIndexes.length) {
    await target.createIndexes(additionalIndexes.map((index) => ({
      key: index.key,
      ...copyableIndexOptions(index),
    })));
  }

  const destinationCount = await target.countDocuments();
  if (destinationCount < copied) {
    throw new Error(`Atlas verification failed for collection ${name}.`);
  }
  console.log(`${name}: copied or verified ${copied} source records.`);
}

async function main() {
  const sourceUri = process.env.MONGO_URI;
  const targetUri = process.env.ATLAS_MIGRATION_URI;
  if (!sourceUri) throw new Error("MONGO_URI is missing from backend/.env.");
  if (!targetUri) throw new Error("Add ATLAS_MIGRATION_URI to the ignored backend/.env file first.");
  if (!isLocalMongo(sourceUri)) {
    throw new Error("MONGO_URI must still point to the existing local database during migration.");
  }

  const sourceConnection = await mongoose.createConnection(sourceUri, {
    serverSelectionTimeoutMS: 10000,
  }).asPromise();
  let targetConnection;

  try {
    const sourceDb = sourceConnection.db;
    const destinationName = atlasDatabaseName(targetUri);
    if (destinationName !== sourceDb.databaseName) {
      throw new Error("Use the same database name as the existing local database.");
    }

    targetConnection = await mongoose.createConnection(targetUri, {
      serverSelectionTimeoutMS: 10000,
    }).asPromise();
    const sourceCollections = (await sourceDb.listCollections().toArray())
      .map((collection) => collection.name)
      .filter((name) => !name.startsWith("system."));

    if (!sourceCollections.length) throw new Error("The local database has no collections to migrate.");

    for (const name of sourceCollections) {
      await copyCollection(sourceDb, targetConnection.db, name);
    }

    console.log("Migration finished. Local MongoDB was not changed or deleted.");
  } finally {
    await sourceConnection.close();
    if (targetConnection) await targetConnection.close();
  }
}

main().catch((error) => {
  console.error(`Migration stopped safely: ${error.message}`);
  process.exitCode = 1;
});

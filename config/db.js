const mongoose = require('mongoose');

let isConnected = false;
let readyPromise = null;

// Never print the database password in logs
const maskUri = (uri) => String(uri).replace(/(:\/\/[^:/@]+:)[^@]*@/, '$1***@');

const connectDB = () => {
  readyPromise = doConnect();
  return readyPromise;
};

const doConnect = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pdf_generator';

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000, // Atlas can take a few seconds to answer
    });
    isConnected = true;
    console.log(`[MongoDB] Connected successfully: host=${conn.connection.host} database=${conn.connection.name}`);
  } catch (error) {
    isConnected = false;
    console.warn(`[MongoDB] Warning: Could not connect to MongoDB at ${maskUri(mongoURI)}`);
    console.warn(`[MongoDB] Reason: ${error.message}`);
    console.warn(`[MongoDB] Running in In-Memory / File-Cache mode. Batch PDF generation and templates will still work seamlessly!`);
  }
};

// Live state: false while connecting or if the connection drops (mongoose reconnects by itself)
const getDBStatus = () => isConnected && mongoose.connection.readyState === 1;

// Resolves once the first connection attempt has finished
const dbReady = () => readyPromise || Promise.resolve();

// True when a real database URL was provided (hosting)
const dbConfigured = () => Boolean(process.env.MONGODB_URI);

module.exports = { connectDB, getDBStatus, dbReady, dbConfigured };


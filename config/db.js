const mongoose = require('mongoose');

let isConnected = false;

// Never print the database password in logs
const maskUri = (uri) => String(uri).replace(/(:\/\/[^:/@]+:)[^@]*@/, '$1***@');

const connectDB = async () => {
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

const getDBStatus = () => isConnected;

module.exports = { connectDB, getDBStatus };


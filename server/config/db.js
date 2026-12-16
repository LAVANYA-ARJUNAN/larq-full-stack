const tls = require('tls');
const mongoose = require('mongoose');

// Improve TLS compatibility with MongoDB Atlas on Node 22 / Windows NAT64 networks
tls.DEFAULT_MAX_VERSION = 'TLSv1.2';

const extractDbNameFromUri = (uri) => {
  const match = String(uri).match(/^mongodb(?:\+srv)?:\/\/[^/]+(?:\/([^?]*))?/i);
  const dbSegment = match && match[1] ? match[1].trim() : '';
  return dbSegment || null;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const uriDbName = extractDbNameFromUri(mongoUri);
  const baseOptions = {
    serverSelectionTimeoutMS: 10000,
    ...(uriDbName ? {} : { dbName: process.env.MONGO_DB_NAME || 'aera_ecommerce' }),
  };

  try {
    const conn = await mongoose.connect(mongoUri, baseOptions);
    console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (primaryErr) {
    // On dual-stack/NAT64 networks, Node's autoSelectFamily race can fail on IPv4; retry IPv6 cleanly.
    const isLocalhost = /127\.0\.0\.1|localhost/i.test(mongoUri);
    if (isLocalhost) {
      throw primaryErr;
    }

    try {
      const conn = await mongoose.connect(mongoUri, { ...baseOptions, family: 6 });
      console.log(`MongoDB connected (IPv6): ${conn.connection.host} (${conn.connection.name})`);
      return conn;
    } catch {
      throw primaryErr;
    }
  }
};

module.exports = connectDB;

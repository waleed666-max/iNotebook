const mongoose = require('mongoose');

const mongoURI = process.env.MONGO_URI;

let cached = global._mongooseConn;
if (!cached) {
  cached = global._mongooseConn = { conn: null, promise: null };
}

const connectToMongo = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!mongoURI) {
    console.error("❌ MONGO_URI is undefined!");
    throw new Error("MONGO_URI not configured");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 30000,
      family: 4,
    }).then((mongooseInstance) => {
      console.log("✅ Connected to MongoDB successfully");
      return mongooseInstance;
    }).catch((err) => {
      cached.promise = null;
      console.error("❌ MongoDB connection error:", err.message);
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectToMongo;

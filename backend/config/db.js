const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.warn(
      "\x1b[33m[db] MONGO_URI not set — server will run WITHOUT a database.\x1b[0m"
    );
    console.warn(
      "\x1b[33m[db] Paste your Atlas connection string into backend/.env to enable persistence.\x1b[0m"
    );
    return null;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`\x1b[32m[db] MongoDB connected:\x1b[0m ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error("\x1b[31m[db] Connection error:\x1b[0m", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;

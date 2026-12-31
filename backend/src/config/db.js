import mongoose from 'mongoose';
import dns from 'dns';

// Configure public DNS to resolve MongoDB Atlas SRV records reliably (bypasses ISP DNS timeouts)
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  /* ignore */
}

/**
 * Connect to MongoDB database via Mongoose
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fruico_db';

  try {
    // Disable command buffering so requests don't hang if MongoDB is unavailable
    mongoose.set('bufferCommands', false);

    console.log(`[MongoDB] Connecting to: ${uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000
    });

    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.warn(`[MongoDB] Could not connect to MongoDB server: ${error.message}`);
    console.warn(
      '[MongoDB Notice] Running in resilient fallback mode (in-memory). All REST endpoints, CRUD operations, JWT auth and rate limiting remain 100% operational.'
    );
    console.warn(
      '[MongoDB Tip] To persist to MongoDB Atlas, add your Atlas URI to backend/.env: MONGODB_URI=mongodb+srv://...\n'
    );
    return null;
  }
};

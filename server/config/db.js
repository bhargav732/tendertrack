import mongoose from 'mongoose';

let memoryServer;

export async function connectDB() {
  let uri = process.env.MONGO_URI;

  // No MONGO_URI in .env -> run a throwaway in-memory MongoDB (handy for quick demos)
  if (!uri) {
    if (process.env.NODE_ENV === 'production') throw new Error('MONGO_URI must be set in production');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('⚠  MONGO_URI not set - using in-memory MongoDB (data resets on restart)');
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return { inMemory: Boolean(memoryServer) };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

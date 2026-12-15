import mongoose from 'mongoose';

const globalCache = globalThis;

if (!globalCache.mongooseCache) {
  globalCache.mongooseCache = { conn: null, promise: null };
}

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }

  if (globalCache.mongooseCache.conn) {
    return globalCache.mongooseCache.conn;
  }

  if (!globalCache.mongooseCache.promise) {
    globalCache.mongooseCache.promise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      bufferCommands: false,
    });
  }

  globalCache.mongooseCache.conn = await globalCache.mongooseCache.promise;
  return globalCache.mongooseCache.conn;
}

export function safeMessage(error) {
  const message = String(error?.message || 'Internal server error');
  if (/mongo|ENOTFOUND|ETIMEOUT|ECONNREFUSED|querySrv|MONGO_URI/i.test(message)) {
    return 'Database is unavailable. Check the MONGO_URI setting.';
  }
  return message;
}

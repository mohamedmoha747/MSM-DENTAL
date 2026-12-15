import dns from 'dns';
import mongoose from 'mongoose';

dns.setDefaultResultOrder('ipv4first');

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
    globalCache.mongooseCache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        family: 4,
        bufferCommands: false,
      })
      .catch((error) => {
        globalCache.mongooseCache.promise = null;
        throw error;
      });
  }

  globalCache.mongooseCache.conn = await globalCache.mongooseCache.promise;
  return globalCache.mongooseCache.conn;
}

export function safeMessage(error) {
  const message = String(error?.message || 'Internal server error');
  if (/authentication failed|bad auth/i.test(message)) {
    return 'Database username or password was rejected. Check the MONGO_URI value.';
  }
  if (/ENOTFOUND|querySrv/i.test(message)) {
    return 'Database host was not found. Check the MONGO_URI host.';
  }
  if (/MONGO_URI is not configured/i.test(message)) {
    return 'MONGO_URI is not set on the server.';
  }
  if (/mongo|ETIMEOUT|ECONNREFUSED|timed out|whitelist|server selection/i.test(message)) {
    return 'Database is unavailable. The server could not reach MongoDB.';
  }
  return message;
}

export function safeDetail(error) {
  const raw = [error?.name, error?.code, error?.message].filter(Boolean).join(' ');
  return raw
    .replace(/\/\/[^/\s:]+:[^@\s]+@/g, '//***:***@')
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, 'mongodb://***')
    .slice(0, 240);
}

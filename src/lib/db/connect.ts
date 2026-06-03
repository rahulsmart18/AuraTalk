import mongoose from "mongoose";
import { getEnv } from "@/lib/env";

/**
 * Serverless-safe Mongoose connection.
 *
 * On platforms like Vercel each invocation may reuse a warm container, so we
 * cache the connection (and the in-flight promise) on the global object to
 * avoid opening a new pool on every request and exhausting Atlas connections.
 */

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as {
  _mongooseCache?: MongooseCache;
};

const cache: MongooseCache =
  globalForMongoose._mongooseCache ?? { conn: null, promise: null };

globalForMongoose._mongooseCache = cache;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    const env = getEnv();

    // Strict query keeps unknown fields out of filters (defense in depth).
    mongoose.set("strictQuery", true);

    cache.promise = mongoose.connect(env.MONGODB_URI, {
      dbName: env.MONGODB_DB_NAME ?? "auratalk",
      // Keep the pool small per serverless instance; Atlas multiplies this by
      // the number of warm instances.
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    // Reset so the next request can retry instead of reusing a failed promise.
    cache.promise = null;
    throw err;
  }

  return cache.conn;
}

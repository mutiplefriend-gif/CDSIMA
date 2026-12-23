import mongoose, { type ClientSession, type Connection } from 'mongoose';

export interface MongoConnectionOptions {
  serverSelectionTimeoutMS?: number;
  connectTimeoutMS?: number;
  maxPoolSize?: number;
  minPoolSize?: number;
  autoIndex?: boolean;
}

let activeConnectionPromise: Promise<Connection> | null = null;

export async function connectMongo(
  uri: string,
  options: MongoConnectionOptions = {},
): Promise<Connection> {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (activeConnectionPromise) {
    return activeConnectionPromise;
  }

  activeConnectionPromise = mongoose
    .connect(uri, {
      maxPoolSize: options.maxPoolSize ?? 15,
      minPoolSize: options.minPoolSize ?? 1,
      serverSelectionTimeoutMS: options.serverSelectionTimeoutMS ?? 5_000,
      connectTimeoutMS: options.connectTimeoutMS ?? 5_000,
      autoIndex: options.autoIndex ?? true,
    })
    .then((m) => m.connection)
    .finally(() => {
      activeConnectionPromise = null;
    });

  return activeConnectionPromise;
}

export async function disconnectMongo(): Promise<void> {
  activeConnectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function checkDbConnection(
  conn: Connection = mongoose.connection,
): Promise<boolean> {
  if (conn.readyState !== 1 || !conn.db) {
    return false;
  }
  try {
    await conn.db.admin().ping();
    return true;
  } catch {
    return false;
  }
}

export function isDuplicateKeyError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const code = (err as { code?: unknown }).code;
  return code === 11000 || code === 11001;
}

export async function withMongoTransaction<T>(
  work: (session: ClientSession) => Promise<T>,
  conn: Connection = mongoose.connection,
): Promise<T> {
  const session = await conn.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export function redactMongoUri(uri: string): string {
  try {
    const parsed = new URL(uri);
    if (parsed.password) {
      parsed.password = '***';
    }
    if (parsed.username) {
      parsed.username = '***';
    }
    return parsed.toString();
  } catch {
    return '[invalid-mongodb-uri]';
  }
}

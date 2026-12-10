import { Collection, MongoClient, ObjectId } from "mongodb";

export interface NoteDocument {
  _id?: ObjectId;
  text: string;
  createdAt: Date;
}

export interface VideoDocument {
  _id?: ObjectId;
  title: string;
  url: string;
  createdAt: Date;
}

export class DatabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new DatabaseConfigError(
      "MONGODB_URI is not set. Add it to .env.local or Vercel Environment Variables."
    );
  }
  if (uri.includes("<db_password>")) {
    throw new DatabaseConfigError(
      "MONGODB_URI still contains <db_password>. Replace it with your MongoDB Atlas password."
    );
  }
  return uri;
}

async function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalThis._mongoClientPromise = client.connect().catch((err) => {
      globalThis._mongoClientPromise = undefined;
      throw err;
    });
  }

  return globalThis._mongoClientPromise;
}

function getDatabaseName(): string {
  return process.env.MONGODB_DB?.trim() || "TradeHub";
}

export async function getNotesCollection(): Promise<Collection<NoteDocument>> {
  const client = await getMongoClient();
  const collectionName =
    process.env.MONGODB_COLLECTION?.trim() || "TradeHubNotes";

  return client.db(getDatabaseName()).collection<NoteDocument>(collectionName);
}

export async function getVideosCollection(): Promise<Collection<VideoDocument>> {
  const client = await getMongoClient();
  const collectionName =
    process.env.MONGODB_VIDEOS_COLLECTION?.trim() || "TradeHubVideos";

  return client.db(getDatabaseName()).collection<VideoDocument>(collectionName);
}

import { MongoClient, Db } from "mongodb";
import { Config } from "./config";

let client: MongoClient | null = null;
let dbInstance: Db | null = null;

export function initDB(config: Config) {
    if (client) return;

    const uri = config.mongo_user && config.mongo_pass
        ? `mongodb://${encodeURIComponent(config.mongo_user)}:${encodeURIComponent(config.mongo_pass)}@${config.mongo_host}:${config.mongo_port}/?authSource=admin`
        : `mongodb://${config.mongo_host}:${config.mongo_port}`;
    client = new MongoClient(uri);
}


export async function connectDB(db: string) {
  if (dbInstance) return dbInstance;
  if (!client) {
    console.error(`DB client is not initialized, call init funciton first.`);
    return;
  }
  await client.connect();
  dbInstance = client.db(db);
  console.log("Connected to MongoDB:", db);
  return dbInstance;
}

export async function closeDB() {
  if (!client) return;
  await client.close();
  dbInstance = null;
}

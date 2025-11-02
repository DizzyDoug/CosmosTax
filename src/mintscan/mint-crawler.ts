import { Collection, Db } from "mongodb";
import { Config } from "../config";
import { connectDB } from "../db";
import { AddressInformation } from "./types/types";
import { getAccountTxs } from "./mintscan-api";
import { GenericBasicTx } from "./types/generic-basic-tx";

export async function collectData(address: AddressInformation, config: Config) {
  console.log(`Starting to collect data from mintscan`);
  try {
    const db = await connectDB(config.mongo_db);
    if (!db) {
      console.log(`Couldn't connect to db ${config.mongo_db}`);
      return;
    }
    const collection = db.collection<GenericBasicTx>(address.addr);

    const latestEntry = await getLatestEntry(collection, address);

    let stopHeight = 0;

    if (latestEntry) {
      stopHeight = Number.parseInt(latestEntry.height);
    }

    await retrieveTxsFromApi(collection, address, config, stopHeight);


  } catch (err: any) {
    console.error(err.messgae)
  }

}

async function getLatestEntry(collection: Collection<GenericBasicTx>, addr: AddressInformation) {
  console.log(`Getting latest existing entry for collection ${collection.dbName}/${addr.addr}`);
  try {

    const count = await collection.estimatedDocumentCount();
    if (count == 0) {
      console.log(`No previous entries found for ${collection.dbName}/${addr.addr}`);
      return;
    }

    const latestEntry = await collection.find({})
      .sort({ height: -1 }) // descending order
      .limit(1)
      .toArray();

    if (latestEntry.length != 1) {
      console.error(`Unexpected size of response array for latest entry. Expected 1 got ${latestEntry.length}`);
      return;
    }
    return latestEntry[0];
  } catch (err: any) {
    console.error(err.message);
  }
}

async function retrieveTxsFromApi(collection: Collection<GenericBasicTx>, address: AddressInformation, config: Config, stopHeight = 0) {
  let stopHeightReached = false;
  let searchAfter: string | undefined = undefined;
  let firstCall = true;
  let totalCount = 0;
  let retrievedCount = 0;
  try {
    while (!stopHeightReached) {
      const resp = await getAccountTxs(address.addr, address.network, config.mint_key!, searchAfter);
      if (firstCall) {
        totalCount = resp.pagination.totalCount;
        firstCall = false;
      }

      for (const tx of resp.transactions) {
        if (Number.parseInt(tx.height) <= stopHeight) {
          console.log(`Reached stop height of ${tx.height}`);
          stopHeightReached = true;
          break;
        }

        await collection.insertOne(tx);
      }
      searchAfter = resp.pagination.searchAfter;
      retrievedCount += resp.transactions.length;
      console.log(`Retrieving txs for ${address.addr}: ${retrievedCount}/${totalCount} (${(retrievedCount / totalCount) * 100}%)`);

      if (retrievedCount == totalCount) {
        stopHeightReached = true;
      }
    }
  } catch (err: any) {
    console.error(`error while retrieving data: ${err.message}`);
  }
}





// function processTx(tx) {


// }


/*
import { connectDB } from "./db";

async function main() {
  const db = await connectDB();
  const users = db.collection("users");

  // Create
  const res = await users.insertOne({ name: "Alice", email: "alice@example.com" });
  console.log("Inserted:", res.insertedId);

  // Read
  const user = await users.findOne({ email: "alice@example.com" });
  console.log("Found user:", user);

  // Update
  await users.updateOne({ email: "alice@example.com" }, { $set: { name: "Alice Smith" } });

  // Delete
  // await users.deleteOne({ email: "alice@example.com" });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
*/
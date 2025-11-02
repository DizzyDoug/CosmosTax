import { initConfig } from "./config";
import { closeDB, connectDB, initDB } from "./db";
import { collectData } from "./mintscan/mint-crawler";
import { processData } from "./mintscan/mint-processor";
import { getAccountTxs, getPrices, Network} from './mintscan/mintscan-api';
import { AddressInformation } from "./mintscan/types/types";

// Handle termination signals
  const shutdown = async (signal: string) => {
    if (signal) console.log(`\nReceived ${signal}, shutting down gracefully...`);
    await closeDB();
    console.log("🗄️ MongoDB connection closed.");
    process.exit(0);
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));


async function bootstrap() {
    try {
        const config = initConfig()
        initDB(config); // init db
        const db = await connectDB(config.mongo_db);


        const cosmosAddr: AddressInformation = {
            addr: "cosmos16qzf44cpkgy86xfs4h3fxhaec693k7lgs59l7a",
            network: Network.CosmosHub,
            pubkey: "AywbbtwlnZnm6tf54y5Y0ZI2IH7te0WcyxM4Ac8F4DRj"
        }

        // await collectData(cosmosAddr, config);
        await processData(cosmosAddr, config);

        // const data = await getAccountTxs(cosmosAddr.addr, cosmosAddr.network, config.mint_key!);
        //const data = await getPrices(new Date(), "uatom", config.mint_key!);
        //console.log(JSON.stringify(data, null, 2));
    } catch (err: any) {
        console.error(err.message);
    }
    shutdown("");

}
bootstrap();


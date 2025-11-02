import * as dotenv from 'dotenv';

export interface Config {
    mongo_host: string,
    mongo_port: string,
    mongo_db: string,
    mongo_user?: string,
    mongo_pass?: string,
    mint_key?: string,
}

let appConfig: Config 


export function initConfig(override?: Partial<Config>): Config {
    dotenv.config();

    const {
        MONGO_HOST = "localhost",
        MONGO_PORT = "27017",
        MONGO_DB = "myappdb",
        MONGO_USER,
        MONGO_PASS,
        MINT_KEY,
    } = process.env;
    const config: Config = {
        mongo_host: MONGO_HOST,
        mongo_port: MONGO_PORT,
        mongo_db: MONGO_DB,
        mongo_user: MONGO_USER,
        mongo_pass: MONGO_PASS,
        mint_key: MINT_KEY
    };
    if (override) {
        appConfig = {...config, ...override};
    } else {
        appConfig = config;
    }

    checkConfig(appConfig);
    return appConfig;
} 

function checkConfig(cfg: Config) {
    if (cfg.mint_key && cfg.mongo_user && cfg.mongo_pass) return;
    throw new Error("Not all required env vars are set");
}

export function getConfig(): Config {
    if (!appConfig) {
        initConfig();
    }
    return appConfig;
}
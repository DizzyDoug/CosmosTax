import axios from 'axios';
import { RespBodyTx } from './types/types';

export enum Network {
    CosmosHub = "cosmos",
    Regen = "regen",
    Osmosis = "osmosis",
    Juno = "juno",
    DYDX = "dydx",
    Chihuahua = "chihuahua",
    Stride = "stride",
    Neutron = "neutron",
    Evmos = "evmos",
    Archway = "archway",
    Stargaze = "stargaze",
    Likecoin = "likecoin",
    Desmos = "desmos",
    Comdex = "comdex",
    AssetManntle = "assetmantle",
    Celestia = "celestia",
    GravityBridge = "gravitybridge",
    Nym = "nym"


    // Agoric
    // Akash
    // Althea
    // Archway
    // ASI Alliance
    // ATOMONE
    // Axelar
    // Babylon
    // Babylon Testnet
    // Band
    // Celestia
    // Chihuahua
    // Coreum
    // Cosmos Hub
    // Cronos Pos
    // dYdX
    // Dymension
    // Evmos
    // Finschia
    // GravityBridge
    // Humans.ai
    // Injective
    // Iris
    // Kava
    // Lombard
    // Mantra
    // Medibloc
    // Milkyway
    // Neutron
    // Nillion
    // Noble
    // Omniflix
    // Osmosis
    // Persistence
    // Regen
    // Saga
    // Secret
    // Sei
    // SelfChain
    // Sentinel
    // Shentu
    // Stargaze
    // Stride
    // Terra
    // Xion
    // Xpla
    // ZetaChain

}

// tx
export async function getAccountTxs(addr: string, network: Network,apiKey: string,  searchAfter?: string) {
    const resp = await axios.get<RespBodyTx>(`https://apis.mintscan.io/v1/${network}/accounts/${addr}/transactions`, {
        params: {
            take: 20,
            fromDateTime: "2019-01-01",
            searchAfter: searchAfter,
        },
        headers: {
            Authorization: `Bearer ${apiKey}`,
        }
    });

    if (resp.status != 200) {
        throw new Error(`Couldn't get transaction for ${network}/${addr}. Status Code: ${resp.status}`);
    }
    return resp.data;
    
}

// prices (symbol is eg uatom), wiil get all hourly prices from that day
export async function getPrices(dateTime: Date, symbol: string, apiKey: string, searchAfter?: string) {
    
    const resp = await axios.get(`https://apis.mintscan.io/v1/prices/symbol/${symbol}`, {
        params: {
            ticks: 24,
            toDateTime: convertDateToString(dateTime),
            searchAfter,
        },
        headers: {
            Authorization: `Bearer ${apiKey}`,
        }
 
    })
     if (resp.status != 200) {
        throw new Error(`Couldn't get price for ${symbol}. Status Code: ${resp.status}`);
    }
    return resp.data;
}

function convertDateToString(dateTime: Date): string {
    const initialString = dateTime.toISOString();
    let updatedString = initialString.replace("T", " ");
    updatedString = updatedString.split(".")[0];

    return updatedString;
}

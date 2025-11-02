import { Network } from "../mintscan-api"
import { GenericBasicTx } from "./generic-basic-tx"

export interface AddressInformation {
    addr: string
    pubkey: string
    network: Network
}

interface TaxItem {
    Date: Date,
    network: string,
    fees: {
        amount: number,
        denom: string,
    }[]
    txHash: string,
    messageType: string,
    autoclaim: {
        amount: number,
        denom: string;
    }[]
    amounts: {
        amount: number,
        denom: string,
    }
}

// Basic Response Body for Tx query

export interface RespBodyTx {
  transactions: GenericBasicTx[],
  pagination: Pagination
}

export interface Pagination {
    totalCount: number,
    searchAfter: string
}

// Object with all necessary onchain data for tax es

export interface TaxableTX {
    chainID: string;
    txHash: string;
    timestamp: Date;
    fees?: {
        denom: string,
        amount: string
    }[];
    autoclaim?: {
        denom: string,
        amount: string
    }[]
    messages: TaxMessage[]
}

export interface TaxMessage {
    type: string;
        tokensReceived?: {
            denom: string,
            amount: string
        }[];
        tokensSold?: {
            denom: string,
            amount: string,
        }[]
}
import { Config } from "../config";
import { connectDB } from "../db";
import { writeExampleMessageType } from "../files";
import { BasicLegacyTx } from "./types/basic-legacy-tx";
import { BasicTx } from "./types/basic-tx";
import { GenericBasicTx } from "./types/generic-basic-tx";
import { getFeesOfTx, getMessageTypesOfTx, getNormalizedMsgsFromTx, getSignerPubKeyFromGenericTx, getStatusCodeOfTx, isTxLegacyTx } from "./types/generic-tx-functions";
import { AddressInformation, TaxableTX, TaxMessage } from "./types/types";

export async function analyzeTxs(address: AddressInformation, config: Config) {
    // get entries from database
    console.log(`Starting to process Txs from DB`);
    try {
        const db = await connectDB(config.mongo_db);
        if (!db) {
            console.log(`Couldn't connect to db ${config.mongo_db}`);
            return;
        }
        console.log(`Connected to DB`);
        const collection = db.collection<GenericBasicTx>(address.addr);

        const cursor = collection.find();

        // make tax entries from db entries
        for await (const doc of cursor) {
            await analyzeEntry(doc);
        }
    } catch (err: any) {
        console.error('Error while iterating over db docs:' + err.message);
    }

}

const writtenTypes: string[] = []
const msgExecTypes: string[] = []

async function analyzeEntry(tx: GenericBasicTx) {
    if (isTxLegacyTx(tx)) {
        try {
            const legacy = tx as BasicLegacyTx;
            const txType = legacy.tx.type;
            for (const msg of tx.tx[txType].value.msg) {
                const type = "legacy-"+ txType + msg.type
                if (writtenTypes.includes(type)) {
                    continue;
                }
                writtenTypes.push(type);
                console.log(`writing example for ${type}`);
                await writeExampleMessageType(tx, type).catch(console.error);
                continue;
            }
        } catch(err) {
            console.error(`Unexpected legacy file structure in ${JSON.stringify(tx, null, 2)}`)
        }
       
    } else {
        try {
            for (const msg of tx.tx["/cosmos-tx-v1beta1-Tx"].body.messages) {
                const type = msg["@type"];
                if (type == "/cosmos.authz.v1beta1.MsgExec") {
                    const msgAttribute = type.replace(/\./g, "-");
                    const internalMsgs = msg[msgAttribute].msgs;
                    for (const internalMsg of internalMsgs) {
                        const internalType = internalMsg["@type"];
                        if (!msgExecTypes.includes(internalType)) {
                            msgExecTypes.push(internalType);
                            console.log(`MsgExec-internal msg: ${internalType}`)
                        }
                    }
                }
                if (writtenTypes.includes(type)) {
                    continue;
                }
                writtenTypes.push(type);

                if (type == "/cosmos.bank.v1beta1.MsgSend") {
                    console.log(JSON.stringify(msg, null, 2))
                }
                console.log(`writing example for ${type}`);
                await writeExampleMessageType(tx, type).catch(console.error);
                continue;
            }
        } catch (err) {
            console.error(`Unexpected file structure in ${JSON.stringify(tx, null, 2)}`)
        }
    }
}


export async function processData(address: AddressInformation, config: Config) {
    // get entries from database
    console.log(`Starting to process Txs from DB`);
    try {
        const db = await connectDB(config.mongo_db);
        if (!db) {
            console.log(`Couldn't connect to db ${config.mongo_db}`);
            return;
        }
        console.log(`Connected to DB`);
        const collection = db.collection<GenericBasicTx>(address.addr);

        const cursor = collection.find();

        // make tax entries from db entries
        for await (const doc of cursor) {
            mapEntryToTaxEntry(doc, address);
        }
        // get prices per entry

        // create excel

        // creat Fifo chart
    } catch (err: any) {
        console.error('Error while iterating over db docs:' + err.message);
    }
}


function mapEntryToTaxEntry(tx: GenericBasicTx, addr: AddressInformation): TaxableTX | undefined {
    
    // if txCode is not 0 we are done, since the tx was not applied
    if (getStatusCodeOfTx(tx) != 0) {
        console.log(`Tx ${tx.txhash} was not executed and will be ignored`);
        return;
    } 

    const taxTx: TaxableTX = {
        chainID: tx.chain_id,
        timestamp: new Date(tx.timestamp),
        txHash: tx.txhash,
        messages: [] as TaxMessage[],
    }

    // First we get fees and potential auto claims before we check the messages themselves.
    // We need to check the signer, because this might be external MsgExec transactions.
    const externalTx = isExternalTx(tx, addr);
    if (!externalTx) {
        taxTx.fees = getFeesOfTx(tx);
        // getAutoClaimAmountOfTx();


    } else {
        console.log(`Tx with following message types is a external tx: ${getMessageTypesOfTx(tx)}`)
    }

   

  
    // autoclaim counts every time, fees only when its for a taxable event or when aquiring tokens

    for (const msg of getNormalizedMsgsFromTx(tx)) { // redo cases
        switch (msg.type) {
            case "/cosmos.distribution.v1beta1.MsgWithdrawDelegatorReward":
                break;
            case "/cosmos.bank.v1beta1.MsgSend":
                break;
            case "/ibc.core.client.v1.MsgUpdateClient":
                break;
            case "/cosmos.authz.v1beta1.MsgGrant":
                break;
            case "/ibc.core.channel.v1.MsgRecvPacket":
                break;
            case "/cosmos.authz.v1beta1.MsgExec":
                break;
            case "/ibc.core.channel.v1.MsgAcknowledgement":
                break;
            case "/cosmos.staking.v1beta1.MsgDelegate":
                break;
            case "/ibc.applications.transfer.v1.MsgTransfer":
                break;
            case "/cosmos.gov.v1beta1.MsgVote":
                break;
            case "/cosmos.bank.v1beta1.MsgMultiSend":
                break;
            case "/ibc.core.channel.v1.MsgTimeout":
                break;
            default:
                console.error(`unrecognized message type: ${msg.type}`);
                //await writeExampleMessageType(msg, msg.type).catch(console.error);

        }
    }

    return taxTx;
}


function isExternalTx(tx: GenericBasicTx, addr: AddressInformation): boolean {
    const signerPK = getSignerPubKeyFromGenericTx(tx);
    return signerPK != addr.pubkey;
}
import { BasicLegacyTx, Msg, Value } from "./basic-legacy-tx";
import { BasicTx } from "./basic-tx";
import { GenericBasicTx, GenericMsg } from "./generic-basic-tx";

export function isTxLegacyTx(genericTx: GenericBasicTx): boolean {
    return genericTx.tx["type"] != undefined
}

export function getSignerPubKeyFromGenericTx(tx: GenericBasicTx): string {
    if (isTxLegacyTx(tx)) {
            const legacyTx = tx as BasicLegacyTx;
            if (legacyTx.tx["auth/StdTx"]) {
                return legacyTx.tx["auth/StdTx"].value.signatures[0].pub_key["tendermint/PubKeySecp256k1"].value;
            }
            if (legacyTx.tx["cosmos-sdk/StdTx"]) {
                return legacyTx.tx["cosmos-sdk/StdTx"].value.signatures[0].pub_key["tendermint/PubKeySecp256k1"].value;
            }
            const err = new Error(`Shouldn't reach this place, something is wrong with the legacy detection for this tx: ${JSON.stringify(tx, null, 2)}`)
            throw err;
        } else {
            const basicTx = tx as BasicTx;
            return basicTx.tx["/cosmos-tx-v1beta1-Tx"].auth_info.signer_infos[0].public_key["/cosmos-crypto-secp256k1-PubKey"].key;
        }
}

export function getMessageTypesOfTx(tx: GenericBasicTx): string[] {
    const types: string[] = [];

    if (isTxLegacyTx(tx)) {
        const legacyTx = tx as BasicLegacyTx;
        let txType = "";
        if (legacyTx.tx["auth/StdTx"]) {
            txType = "auth/StdTx";
        }
        if (legacyTx.tx["cosmos-sdk/StdTx"]) {
            txType = "cosmos-sdk/StdTx";
        }
        // can add more cases here


        if (txType == "") {
            throw new Error(`Error when deterining legacy txType in tx: ${JSON.stringify(tx, null, 2)}`);
        }

        for (const msg of (legacyTx as any).tx[txType].value.msg) {
            if (types.includes(msg.type)) {
                continue;
            }
            types.push(msg.type);
        }
    } else {
        const basicTx = tx as BasicTx;
        for( const msg of basicTx.tx["/cosmos-tx-v1beta1-Tx"].body.messages) {
             if (types.includes(msg["@type"])) {
                continue;
            }
            types.push(msg["@type"]);
        }
    }
    return types;
}

function getTxBodyOfLegacyTx(legacyTx: BasicLegacyTx): Value {
    let txType = "";
    if (legacyTx.tx["auth/StdTx"]) {
        txType = "auth/StdTx";
    }
    if (legacyTx.tx["cosmos-sdk/StdTx"]) {
        txType = "cosmos-sdk/StdTx";
    }
    // can add more cases here


    if (txType == "") {
        throw new Error(`Error when deterining legacy txType in tx: ${JSON.stringify(legacyTx, null, 2)}`);
    }

    return (legacyTx.tx as any)[txType].value
}

export function getFeesOfTx(tx: GenericBasicTx): {denom: string, amount: string}[] {
     if (isTxLegacyTx(tx)) {
        const legacyTx = tx as BasicLegacyTx;
        const value = getTxBodyOfLegacyTx(legacyTx);

        return value.fee.amount;
    } else {
        const basicTx = tx as BasicTx;
        return basicTx.tx["/cosmos-tx-v1beta1-Tx"].auth_info.fee.amount
    }
}

export function getStatusCodeOfTx(tx: GenericBasicTx) {
    if (isTxLegacyTx(tx)) {
        return 0;
    } else {
        return (tx as BasicTx).code
    }
}

export function getNormalizedMsgsFromTx(tx: GenericBasicTx): GenericMsg[] {
    const normalizedMessages : GenericMsg[] = [];
    
    if (isTxLegacyTx(tx)) {
        const value = getTxBodyOfLegacyTx(tx as BasicLegacyTx);
        for (const msg of value.msg) {
            if (!(msg as any)[msg.type]) {
                throw new Error(`Couldn't get any msg content for msg ${msg.type}, looking for attribute ${msg.type}. Msg: ${JSON.stringify(msg, null, 2)}`)
            }
            
            normalizedMessages.push({
                type: msg.type,
                body: (msg as any)[msg.type],
            })
        }
    } else {
        for (const msg of (tx as BasicTx).tx["/cosmos-tx-v1beta1-Tx"].body.messages) {
            const type = msg["@type"];
            const typeAttribute = type.replace(/\./g, "-");
           
            if (!(msg as any)[typeAttribute]) {
                throw new Error(`Couldn't get any msg content for msg ${type}, looking for attribute ${typeAttribute}. Msg: ${JSON.stringify(msg, null, 2)}`);
            }

            normalizedMessages.push({
                type: msg["@type"],
                body: (msg as any)[typeAttribute],
            });
        }
    }

    return normalizedMessages;


}
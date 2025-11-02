

export interface BasicLegacyTx {
    height:     string;
    txhash:     string;
    gas_wanted: string;
    gas_used:   string;
    tx:         Tx;
    timestamp:  string;
    id:         string;
    chain_id:   string;
    logs:       any[];
}

export interface Tx {
    type:               string;
    "cosmos-sdk/StdTx"?: CosmosSDKStdTx;
    "auth/StdTx"?: CosmosSDKStdTx;
}

export interface CosmosSDKStdTx {
    value: Value;
}

export interface Value {
    msg:        Msg[];
    fee:        Fee;
    signatures: Signature[];
    memo:       string;
}

export interface Fee {
    amount: Amount[];
    gas:    string;
}

export interface Amount {
    denom:  string;
    amount: string;
}

export interface Msg {
    type: string;
}

export interface Signature {
    pub_key:   PubKey;
    signature: string;
}

export interface PubKey {
    type:                         string;
    "tendermint/PubKeySecp256k1": TendermintPubKeySecp256K1;
}

export interface TendermintPubKeySecp256K1 {
    value: string;
}

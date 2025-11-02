// Basix Tx regardless of Message Type

export interface BasicTx {
    height:     string;
    txhash:     string;
    codespace:  string;
    code:       number;
    data:       string;
    info:       string;
    gas_wanted: string;
    gas_used:   string;
    tx:         Tx;
    timestamp:  string;
    logs:       any[];
    chain_id:   string;
}

export interface Tx {
    "@type":                 string;
    "/cosmos-tx-v1beta1-Tx": CosmosTxV1Beta1Tx;
}

export interface CosmosTxV1Beta1Tx {
    body:       Body;
    auth_info:  AuthInfo;
    signatures: string[];
}

export interface AuthInfo {
    signer_infos: SignerInfo[];
    fee:          Fee;
    tip:          null;
}

export interface Fee {
    amount:    Amount[];
    gas_limit: string;
    payer:     string;
    granter:   string;
}

export interface Amount {
    denom:  string;
    amount: string;
}

export interface SignerInfo {
    public_key: PublicKey;
    mode_info:  ModeInfo;
    sequence:   string;
}

export interface ModeInfo {
    single: Single;
}

export interface Single {
    mode: string;
}

export interface PublicKey {
    "@type":                           string;
    "/cosmos-crypto-secp256k1-PubKey": CosmosCryptoSecp256K1PubKey;
}

export interface CosmosCryptoSecp256K1PubKey {
    key: string;
}

export interface Body {
    messages:                       Message[];
    memo:                           string;
    timeout_height:                 string;
    extension_options:              any[];
    non_critical_extension_options: any[];
}

export interface Message {
    "@type": string;
}


export interface GenericBasicTx {
    height:     string;
    txhash:     string;
    gas_wanted: string;
    gas_used:   string;
    tx:         any;
    timestamp:  string;
    chain_id:   string;
    logs:       any[];
}

export interface GenericMsg {
    type: string;
    body: any;
}
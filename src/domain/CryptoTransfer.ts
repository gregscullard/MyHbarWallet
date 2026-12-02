// A transaction, as returned by the mirror node
// https://mainnet-public.mirrornode.hedera.com/api/v1/docs/#/transactions

// The hbar change of an account in a transaction, in tinybars
export interface Transfer {
    accountId: string;
    amount: number;
}

export interface CryptoTransfer {
    // transaction ID, 0.0.1234-1700000000-123456789
    id: string;
    // base64
    hash: string;
    operatorAccountId: string;
    nodeAccountId: string;
    // for example CRYPTO_TRANSFER
    type: string;
    // seconds.nanoseconds, as used by the mirror node and HashScan
    consensusTimestamp: string;
    // ISO 8601
    consensusAt: string;
    // tinybars
    fee: number;
    memo: string;
    status: string;
    transfers: Transfer[];
    message?: string;
}

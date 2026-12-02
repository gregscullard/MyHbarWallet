import { CryptoTransfer } from "../../../../domain/CryptoTransfer";

// The part of a transaction of the mirror node that is used
export interface MirrorTransaction {
    transaction_id: string;
    transaction_hash: string;
    node: string | null;
    name: string;
    consensus_timestamp: string;
    charged_tx_fee: number;
    memo_base64: string | null;
    result: string;
    transfers?: { account: string; amount: number }[];
}

// The transaction types of the mirror node, with words separated
const TYPES: Record<string, string> = {
    ATOMICBATCH: "ATOMIC_BATCH",
    CONSENSUSCREATETOPIC: "CONSENSUS_CREATE_TOPIC",
    CONSENSUSDELETETOPIC: "CONSENSUS_DELETE_TOPIC",
    CONSENSUSSUBMITMESSAGE: "CONSENSUS_SUBMIT_MESSAGE",
    CONSENSUSUPDATETOPIC: "CONSENSUS_UPDATE_TOPIC",
    CONTRACTCALL: "CONTRACT_CALL",
    CONTRACTCREATEINSTANCE: "CONTRACT_CREATE",
    CONTRACTDELETEINSTANCE: "CONTRACT_DELETE",
    CONTRACTUPDATEINSTANCE: "CONTRACT_UPDATE",
    CRYPTOAPPROVEALLOWANCE: "CRYPTO_APPROVE_ALLOWANCE",
    CRYPTOCREATEACCOUNT: "CRYPTO_CREATE_ACCOUNT",
    CRYPTODELETE: "CRYPTO_DELETE_ACCOUNT",
    CRYPTODELETEALLOWANCE: "CRYPTO_DELETE_ALLOWANCE",
    CRYPTOTRANSFER: "CRYPTO_TRANSFER",
    CRYPTOUPDATEACCOUNT: "CRYPTO_UPDATE_ACCOUNT",
    ETHEREUMTRANSACTION: "ETHEREUM_TRANSACTION",
    FILEAPPEND: "FILE_APPEND",
    FILECREATE: "FILE_CREATE",
    FILEDELETE: "FILE_DELETE",
    FILEUPDATE: "FILE_UPDATE",
    SCHEDULECREATE: "SCHEDULE_CREATE",
    SCHEDULEDELETE: "SCHEDULE_DELETE",
    SCHEDULESIGN: "SCHEDULE_SIGN",
    TOKENAIRDROP: "TOKEN_AIRDROP",
    TOKENASSOCIATE: "TOKEN_ASSOCIATE",
    TOKENBURN: "TOKEN_BURN",
    TOKENCANCELAIRDROP: "TOKEN_CANCEL_AIRDROP",
    TOKENCLAIMAIRDROP: "TOKEN_CLAIM_AIRDROP",
    TOKENCREATION: "TOKEN_CREATE",
    TOKENDELETION: "TOKEN_DELETE",
    TOKENDISSOCIATE: "TOKEN_DISSOCIATE",
    TOKENFEESCHEDULEUPDATE: "TOKEN_FEE_SCHEDULE_UPDATE",
    TOKENFREEZE: "TOKEN_FREEZE",
    TOKENGRANTKYC: "TOKEN_GRANT_KYC",
    TOKENMINT: "TOKEN_MINT",
    TOKENPAUSE: "TOKEN_PAUSE",
    TOKENREJECT: "TOKEN_REJECT",
    TOKENREVOKEKYC: "TOKEN_REVOKE_KYC",
    TOKENUNFREEZE: "TOKEN_UNFREEZE",
    TOKENUNPAUSE: "TOKEN_UNPAUSE",
    TOKENUPDATE: "TOKEN_UPDATE",
    TOKENUPDATENFTS: "TOKEN_UPDATE_NFTS",
    TOKENWIPE: "TOKEN_WIPE",
    UTILPRNG: "UTIL_PRNG",
};

function decodeMemo(memoBase64: string | null): string {
    if (!memoBase64) return "";

    try {
        const bytes = Uint8Array.from(atob(memoBase64), (c) => c.charCodeAt(0));

        return new TextDecoder().decode(bytes);
    } catch {
        return "";
    }
}

// "1700000000.123456789" to an ISO 8601 date
function toIsoDate(timestamp: string): string {
    return new Date(Number(timestamp.split(".")[0]) * 1000).toISOString();
}

export function toCryptoTransfer(transaction: MirrorTransaction): CryptoTransfer {
    return {
        id: transaction.transaction_id,
        hash: transaction.transaction_hash,
        // 0.0.1234-1700000000-123456789
        operatorAccountId: transaction.transaction_id.split("-")[0],
        nodeAccountId: transaction.node ?? "",
        type: TYPES[transaction.name] ?? transaction.name,
        consensusTimestamp: transaction.consensus_timestamp,
        consensusAt: toIsoDate(transaction.consensus_timestamp),
        fee: transaction.charged_tx_fee,
        memo: decodeMemo(transaction.memo_base64),
        status: transaction.result,
        transfers: (transaction.transfers ?? []).map((transfer) => ({
            accountId: transfer.account,
            amount: transfer.amount,
        })),
    };
}

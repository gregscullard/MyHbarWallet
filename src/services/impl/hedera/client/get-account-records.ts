import { useStore } from "../../../../store";
import { CryptoTransfer } from "../../../../domain/CryptoTransfer";
import { mirrorNodeUrl } from "../../../../utils/mirror-node";

import { MirrorTransaction, toCryptoTransfer } from "./mirror-transaction";

// The latest transactions of the account, from the mirror node
export async function getAccountRecords(): Promise<CryptoTransfer[] | undefined> {
    const store = useStore();

    if (store.accountId == null) return undefined;

    const resp = await fetch(
        `${mirrorNodeUrl(store.network)}/transactions?account.id=${store.accountId}&limit=100&order=desc`
    );

    if (!resp.ok) {
        throw new Error(`Failed to get the transactions: ${resp.status}`);
    }

    const data = (await resp.json()) as { transactions?: MirrorTransaction[] };

    return (data.transactions ?? []).map(toCryptoTransfer);
}

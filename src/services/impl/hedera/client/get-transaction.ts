import { useStore } from "../../../../store";
import { CryptoTransfer } from "../../../../domain/CryptoTransfer";
import { mirrorNodeUrl } from "../../../../utils/mirror-node";

import { MirrorTransaction, toCryptoTransfer } from "./mirror-transaction";

// A transaction from the mirror node, by its transaction ID (0.0.1234-1700000000-123456789)
export async function getTransfer(options: { id: string }): Promise<CryptoTransfer> {
    const store = useStore();

    const resp = await fetch(
        `${mirrorNodeUrl(store.network)}/transactions/${encodeURIComponent(options.id)}`
    );

    if (!resp.ok) {
        throw new Error(`Failed to get the transaction: ${resp.status}`);
    }

    const data = (await resp.json()) as { transactions?: MirrorTransaction[] };
    const transaction = data.transactions?.[0];

    if (transaction == null) throw new Error("Transaction not found");

    return toCryptoTransfer(transaction);
}

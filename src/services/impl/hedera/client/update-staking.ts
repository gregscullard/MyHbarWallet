import type { AccountId, Client } from "@hiero-ledger/sdk";

export async function updateStaking(client: Client, options: { accountId: AccountId, node: number | null, declineRewards: boolean }): Promise<void> {
    const { AccountUpdateTransaction } = await import("@hiero-ledger/sdk");

    const accountUpdateTransaction = new AccountUpdateTransaction()
        .setAccountId(options.accountId)
        .setDeclineStakingReward(options.declineRewards);

    if (options.node != null) {
        accountUpdateTransaction.setStakedNodeId(options.node);
    } else {
        accountUpdateTransaction.clearStakedNodeId();
    }

    try {
        await (
            await accountUpdateTransaction.execute(client)
        ).getReceipt(client);
    } catch (err) {
        throw err;
    }
}

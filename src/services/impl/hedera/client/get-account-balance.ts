import type { Client } from "@hiero-ledger/sdk";
import { BigNumber } from "bignumber.js";

import { useStore } from "../../../../store";
import { AccountBalance, TokenBalance } from "../../../hedera";
import { mirrorNodeUrl } from "../../../../utils/mirror-node";

const TINYBARS_PER_HBAR = 100_000_000;

// AccountBalanceQuery no longer works (the consensus nodes removed the
// endpoint), so the balances are read from the mirror node. The hbar balance
// is in hbar and the token balances are scaled by their decimals, as the
// query used to return them
export async function getAccountBalance(
  client: Client
): Promise<AccountBalance> {
  // :^)
  const store = useStore();

  const mirrorUrl = mirrorNodeUrl(store.network);
  const accountId = client.operatorAccountId ?? store.accountId ?? undefined;

  let hbars = new BigNumber(0);
  const tokens = new Map<string, TokenBalance>();

  if (accountId != null) {
    const resp = await fetch(`${mirrorUrl}/balances?account.id=${accountId}`);

    if (resp.ok) {
      const data = await resp.json();

      // The list is empty for an account the mirror node does not (yet) know
      const balance = data.balances?.[0];

      if (balance != null) {
        hbars = new BigNumber(balance.balance).div(TINYBARS_PER_HBAR);

        await Promise.all(
          (balance.tokens ?? []).map(
            async (token: { token_id: string; balance: number | string }) => {
              const tokenResp = await fetch(
                `${mirrorUrl}/tokens/${token.token_id}`
              );

              if (tokenResp.ok) {
                // The mirror node returns the decimals as a string
                const decimals = Number((await tokenResp.json()).decimals ?? 0);

                tokens.set(token.token_id, {
                  balance: new BigNumber(token.balance).div(
                    new BigNumber(10).pow(decimals)
                  ),
                  decimals,
                });
              }
            }
          )
        );
      }
    }
  }

  return { hbars, tokens };
}

import type { Client } from "@hashgraph/sdk";
import { BigNumber } from "bignumber.js";

import { useStore } from "../../../../store";
import { AccountBalance, TokenBalance } from "../../../hedera";
// import {Hbar} from "@hashgraph/sdk";

export async function getAccountBalance(
  client: Client
): Promise<AccountBalance> {
  // const { HbarUnit, AccountBalanceQuery } = await import("@hashgraph/sdk");

  // :^)
  const store = useStore();
  // Replaced AccountBalanceQuery with mirror node API call
  // const resp = await new AccountBalanceQuery({
  //   /* eslint-disable-next-line @typescript-eslint/no-non-null-assertion */
  //   accountId: client.operatorAccountId ?? store.accountId ?? undefined,
  // }).execute(client);

  // const hbars = resp.hbars.to(HbarUnit.Hbar);
  // const tokens = new Map<string, TokenBalance>();
  //
  // if (resp.tokens != null) {
  //   for (const tokenId of resp.tokens.keys()) {
  //     // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  //     const balance = resp.tokens.get(tokenId)!;
  //
  //     // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  //     const decimals = resp.tokenDecimals?.get(tokenId) ?? 0;
  //
  //     let balanceN = new BigNumber(balance.toString());
  //     balanceN = balanceN.div(new BigNumber(10).pow(decimals));
  //
  //     tokens.set(tokenId.toString(), {
  //       balance: balanceN,
  //       decimals,
  //     });
  //   }
  // }

    let hbars : BigNumber = new BigNumber(0);
    const tokens = new Map();

    let networkUrl = store.network.toString();
    if (networkUrl == "mainnet") {
        networkUrl = "mainnet-public";
    }

    const accountId = client.operatorAccountId ?? store.accountId ?? undefined;
    if (accountId) {
        const resp = await fetch(
            `https://${networkUrl}.mirrornode.hedera.com/api/v1/balances?account.id=${accountId.toString()}`
        );

        if (resp.ok) {
            const data = await resp.json();
            hbars = new BigNumber(data.balances[0].balance);
            if (data.balances) {
                const tokens = data.balances[0].tokens;
                for (const token of tokens) {
                    const resp = await fetch(
                        `https://${networkUrl}.mirrornode.hedera.com/api/v1/tokens/${token.token_id}`
                    );
                    if (resp.ok) {
                        const tokenDetails = await resp.json();
                        const newToken: TokenBalance = {
                            balance: new BigNumber(token.balance),
                            decimals: tokenDetails.decimals
                        }
                        tokens.set(token.token_id, newToken);
                    }
                }
            }
        }
    }

    return { hbars, tokens };
}

import type { AccountId } from "@hiero-ledger/sdk";
import type { BigNumber } from "bignumber.js";

export interface Transfer{
    to?: AccountId | undefined;
    asset: string;
    amount?: BigNumber | undefined;
    usd?: string;
}
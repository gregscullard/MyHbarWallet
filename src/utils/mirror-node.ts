export type Network = "mainnet" | "testnet" | "previewnet";

// The REST API of the Hedera mirror node of the network
export function mirrorNodeUrl(network: Network): string {
  const host = network === "mainnet" ? "mainnet-public" : network;

  return `https://${host}.mirrornode.hedera.com/api/v1`;
}

// A page of the HashScan explorer, for example hashscan.io/testnet/account/0.0.2
export function hashscanUrl(
  network: Network,
  kind: "account" | "transaction" | "token",
  id: string
): string {
  return `https://hashscan.io/${network}/${kind}/${encodeURIComponent(id)}`;
}

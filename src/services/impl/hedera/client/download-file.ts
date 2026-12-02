import type { Client, FileId } from "@hiero-ledger/sdk";

export async function downloadFile(client: Client, options: { fileId: FileId; }): Promise<Uint8Array> {
    const { FileContentsQuery } = await import ("@hiero-ledger/sdk");
    return await new FileContentsQuery().setFileId(options.fileId).execute(client);
}
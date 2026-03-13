export type TransactionTokenType = "ETH" | "BNB" | "POLYGON";

export interface SaveWalletTransactionPayload {
    walletAddress: string;
    tokenType: TransactionTokenType;
    amount: string | number;
    transactionHash: string;
}

interface SaveWalletTransactionResult {
    success: boolean;
    data?: unknown;
    error?: unknown;
}

const parseResponseBody = async (response: Response): Promise<unknown> => {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    return response.text();
};

export const saveWalletTransaction = async ({
    walletAddress,
    tokenType,
    amount,
    transactionHash,
}: SaveWalletTransactionPayload): Promise<SaveWalletTransactionResult> => {
    try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL;

        const response = await fetch(`${backendUrl}/api/wallets/transactions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                walletAddress,
                tokenType,
                amount,
                transactionHash,
            }),
        });

        const result = await parseResponseBody(response);

        if (!response.ok) {
            console.warn("Failed to save transaction to database:", result);
            return { success: false, error: result };
        }

        return { success: true, data: result };
    } catch (error) {
        console.warn("Error saving to backend:", error);
        // Don't throw - transaction on blockchain is complete even if DB save fails
        return { success: false, error };
    }
};
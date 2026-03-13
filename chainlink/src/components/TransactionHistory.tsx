import { useEffect, useState } from "react";

const nltEthContractAddress = import.meta.env
    .VITE_NLT_ETH_TOKEN_CONTRACT_ADDRESS;
const nltPolygonContractAddress = import.meta.env
    .VITE_NLT_POLYGON_TOKEN_CONTRACT_ADDRESS;
const moralisApiKey = import.meta.env.VITE_MORALIS_API_KEY;

type SupportedChain = "sepolia" | "amoy";

const CHAIN_CONFIG: Record<
    SupportedChain,
    { explorerTxBaseUrl: string; label: string }
> = {
    sepolia: {
        explorerTxBaseUrl: "https://sepolia.etherscan.io/tx",
        label: "ETH Sepolia",
    },
    amoy: {
        explorerTxBaseUrl: "https://amoy.polygonscan.com/tx",
        label: "Polygon Amoy",
    },
};

const fetchContractUserTransactions = async (
    contractAddress: string,
    userWallet: string,
    chain: SupportedChain,
) => {
    if (!contractAddress || !userWallet) {
        return [];
    }

    if (!moralisApiKey) {
        throw new Error(
            "Missing VITE_MORALIS_API_KEY in environment variables.",
        );
    }

    const response = await fetch(
        `https://deep-index.moralis.io/api/v2.2/${userWallet}?chain=${chain}`,
        {
            headers: {
                "X-API-Key": moralisApiKey,
                accept: "application/json",
            },
        },
    );

    if (!response.ok) {
        throw new Error(
            `Failed to load ${chain} transfers (${response.status})`,
        );
    }

    const data = await response.json();
    const wallet = userWallet.toLowerCase();

    return (data.result ?? [])
        .filter((tx) => {
            const from = tx.from_address?.toLowerCase();
            const to = tx.to_address?.toLowerCase();
            return from === wallet || to === wallet;
        })
        .map((tx) => {
            const txHash = tx.hash ?? "";
            const timestampMs = tx.block_timestamp
                ? new Date(tx.block_timestamp).getTime()
                : 0;

            const receiveType = chain === "sepolia" ? "ETH" : "POL";

            const tokenType =
                tx.from_address === userWallet &&
                (tx.to_address === nltPolygonContractAddress ||
                    tx.to_address === nltEthContractAddress)
                    ? "NLT"
                    : receiveType;

            return {
                key: `${chain}-${txHash}-${tx.log_index ?? "0"}`,
                chain,
                blockNumber: tx.block_number ?? "-",
                txHash,
                txLink: `${CHAIN_CONFIG[chain].explorerTxBaseUrl}/${txHash}`,
                tokenType,
                timestampMs,
            };
        })
        .filter((tx) => tx.txHash.length > 0);
};

const TransactionHistory = ({ address }: { address: string }) => {
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const getTransactionHistory = async () => {
        try {
            setIsLoading(true);
            setErrorMessage(null);

            if (!address) {
                setTransactions([]);
                return;
            }

            const [ethTransactions, polygonTransactions] = await Promise.all([
                fetchContractUserTransactions(
                    nltEthContractAddress,
                    address,
                    "sepolia",
                ),
                fetchContractUserTransactions(
                    nltPolygonContractAddress,
                    address,
                    "amoy",
                ),
            ]);

            const merged = [...ethTransactions, ...polygonTransactions].sort(
                (a, b) => b.timestampMs - a.timestampMs,
            );

            setTransactions(merged);
        } catch (error) {
            console.error("Error fetching transaction history:", error);
            setTransactions([]);
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to fetch transaction history.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        getTransactionHistory();
    }, [address]);

    return (
        <div className="bg-card border border-border rounded-2xl glow-card">
            <div className="rounded-xl border border-border overflow-hidden bg-input/50">
                <div className="overflow-x-auto overflow-y-auto simple-scrollbar max-h-[500px]">
                    <table className="min-w-full divide-y divide-border">
                        {/* Header */}
                        <thead className="bg-input/70">
                            <tr>
                                {["Chain", "Token Type", "Hash"].map(
                                    (heading) => (
                                        <th
                                            key={heading}
                                            className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            {heading}
                                        </th>
                                    ),
                                )}
                            </tr>
                        </thead>

                        {/* Body */}
                        <tbody className="divide-y divide-border">
                            {isLoading ? (
                                <tr>
                                    <td
                                        colSpan={2}
                                        className="px-6 py-10 text-sm text-gray-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
                                            <span>
                                                Loading transaction history...
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr
                                        key={tx.key}
                                        className="hover:bg-white/5 transition-colors duration-200">
                                        {/* Chain */}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-xs text-slate-300">
                                                {CHAIN_CONFIG[tx.chain].label}
                                            </span>
                                        </td>

                                        {/* Token Type */}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-xs text-slate-300">
                                                {tx.tokenType}
                                            </span>
                                        </td>

                                        {/* Hash */}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <a
                                                href={tx.txLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-emerald-400 hover:text-emerald-300 font-mono text-xs flex items-center gap-1 transition-colors">
                                                {`${tx.txHash}`}
                                                <svg
                                                    className="w-3 h-3"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M14 4h6m0 0v6m0-6L10 14M5 10v10a2 2 0 002 2h10"
                                                    />
                                                </svg>
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Empty State */}
                {!isLoading && transactions.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 mx-auto mb-4 bg-emerald-500/10 rounded-full flex items-center justify-center">
                            <svg
                                className="w-8 h-8 text-emerald-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-1">
                            No transactions found
                        </h3>
                        <p className="text-sm text-gray-500">
                            Try adjusting your filters
                        </p>
                    </div>
                )}

                {errorMessage && (
                    <div className="px-6 py-4 border-t border-border text-sm text-red-400">
                        {errorMessage}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TransactionHistory;

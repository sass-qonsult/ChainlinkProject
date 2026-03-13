import { useCallback, useEffect, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { getNLTBalance } from "@/lib/utils/balanceUtils";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";

interface TokenHolder {
    address: string;
    balanceETH: string;
    balancePolygon: string;
    totalBalance: string;
}

interface TokenHoldersTableProps {
    contractType?: "POLYGON" | "ETH" | "BOTH";
    contractLabel: string;
}

export const TokenHoldersTable = ({
    contractType = "BOTH",
    contractLabel,
}: TokenHoldersTableProps) => {
    const [holders, setHolders] = useState<TokenHolder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchHolders = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/wallets/transactions`,
            );

            if (!response.ok)
                throw new Error("Failed to fetch wallet addresses");

            const transactions: { walletAddresses: string[] } =
                await response.json();

            // Extract unique addresses from transactions
            const addressesToFetch = [...new Set(transactions.walletAddresses)];

            // Fetch NLT balances for all addresses
            const holdersData: TokenHolder[] = [];

            for (const address of addressesToFetch) {
                try {
                    let balanceETH = "0";
                    let balancePolygon = "0";

                    if (contractType === "ETH" || contractType === "BOTH") {
                        const ethBalance = await getNLTBalance(address, "ETH");
                        balanceETH = ethBalance.formattedBalance;
                    }

                    if (contractType === "POLYGON" || contractType === "BOTH") {
                        const polygonBalance = await getNLTBalance(
                            address,
                            "POLYGON",
                        );
                        balancePolygon = polygonBalance.formattedBalance;
                    }

                    const totalBalance = (
                        Number.parseFloat(balanceETH) +
                        Number.parseFloat(balancePolygon)
                    ).toFixed(4);

                    holdersData.push({
                        address,
                        balanceETH,
                        balancePolygon,
                        totalBalance,
                    });
                } catch (err) {
                    console.error(
                        `Failed to fetch balance for ${address}:`,
                        err,
                    );
                    holdersData.push({
                        address,
                        balanceETH: "0",
                        balancePolygon: "0",
                        totalBalance: "0",
                    });
                }
            }

            setHolders(holdersData);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            setHolders([]);
        } finally {
            setLoading(false);
        }
    }, [contractType]);

    useEffect(() => {
        fetchHolders();
    }, [fetchHolders]);

    const formatAddress = (address: string) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const formatBalance = (balance: string) => {
        try {
            const num = Number.parseFloat(balance);
            return num.toFixed(4);
        } catch {
            return balance;
        }
    };

    const handleCopyAddress = async (address: string) => {
        try {
            await navigator.clipboard.writeText(address);
            toast({
                title: "Address copied",
                description: `${address} copied to clipboard.`,
            });
        } catch {
            toast({
                variant: "destructive",
                title: "Copy failed",
                description: "Could not copy address to clipboard.",
            });
        }
    };

    const renderContent = () => {
        if (loading) {
            return (
                <div className="py-8 text-center text-muted-foreground">
                    Loading NLT token holders...
                </div>
            );
        }

        if (error) {
            return <p className="text-sm text-red-500">Error: {error}</p>;
        }

        if (holders.length === 0) {
            return (
                <div className="py-8 text-center text-muted-foreground">
                    No token holders found
                </div>
            );
        }

        return (
            <div className="overflow-x-auto overflow-y-auto simple-scrollbar max-h-[200px]">
                <Table>
                    <TableHeader>
                        <TableRow className="border-border hover:bg-transparent">
                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                Address
                            </TableHead>
                            {(contractType === "ETH" ||
                                contractType === "BOTH") && (
                                <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                                    ETH Balance
                                </TableHead>
                            )}
                            {(contractType === "POLYGON" ||
                                contractType === "BOTH") && (
                                <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                                    Polygon Balance
                                </TableHead>
                            )}
                            {contractType === "BOTH" && (
                                <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                                    Total Balance
                                </TableHead>
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {holders.map((holder) => (
                            <TableRow
                                key={holder.address}
                                className="border-border hover:bg-white/5">
                                <TableCell className="text-sm font-mono text-foreground">
                                    <div className="flex items-center gap-2">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <span className="cursor-help">
                                                    {formatAddress(
                                                        holder.address,
                                                    )}
                                                </span>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p className="font-mono text-xs">
                                                    {holder.address}
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>

                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 hover:bg-primary/30"
                                                    onClick={() =>
                                                        handleCopyAddress(
                                                            holder.address,
                                                        )
                                                    }
                                                    aria-label={`Copy address ${holder.address}`}>
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="14"
                                                        height="14"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round">
                                                        <rect
                                                            width="14"
                                                            height="14"
                                                            x="8"
                                                            y="8"
                                                            rx="2"
                                                            ry="2"
                                                        />
                                                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                                    </svg>
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Copy address</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                </TableCell>
                                {(contractType === "ETH" ||
                                    contractType === "BOTH") && (
                                    <TableCell className="text-sm font-semibold text-right text-foreground">
                                        {formatBalance(holder.balanceETH)} NLT
                                    </TableCell>
                                )}
                                {(contractType === "POLYGON" ||
                                    contractType === "BOTH") && (
                                    <TableCell className="text-sm font-semibold text-right text-foreground">
                                        {formatBalance(holder.balancePolygon)}{" "}
                                        NLT
                                    </TableCell>
                                )}
                                {contractType === "BOTH" && (
                                    <TableCell className="text-sm font-semibold text-right text-foreground">
                                        {formatBalance(holder.totalBalance)} NLT
                                    </TableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    };

    return (
        <Card className="border border-border rounded-2xl p-6 glow-card">
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-foreground">
                        {contractLabel} Token Holders
                    </h3>
                    <span className="text-xs text-muted-foreground">
                        {loading ? "Loading..." : `${holders.length} holders`}
                    </span>
                </div>

                {renderContent()}
            </div>
        </Card>
    );
};

export default TokenHoldersTable;

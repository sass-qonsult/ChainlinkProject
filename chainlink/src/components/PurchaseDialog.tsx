import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getEthPriceFromChainlink, transferEth } from "@/lib/utils/eth";
import { exchangeAdminToken } from "@/lib/utils/exchange";
import { useToast } from "@/hooks/use-toast";
import { connectWallet } from "@/lib/utils/metamask";
import {
    getPolygonPriceFromChainlink,
    transferPolygon,
} from "@/lib/utils/polygon";

const nltTokenPrice = import.meta.env.VITE_NLT_TOKEN_PRICE;

interface PurchaseDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    purchaseToken: "ETH" | "POLYGON";
}

const PurchaseDialog = ({
    open,
    onOpenChange,
    purchaseToken,
}: PurchaseDialogProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [tokenError, setTokenError] = useState<string | null>(null);
    const [tokens, setTokens] = useState(0);
    const [price, setPrice] = useState(0);
    const { toast } = useToast();

    const handlePurchase = async () => {
        if (!tokens || Number(tokens) <= 0) {
            setTokenError("Please enter a valid number of tokens.");
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: "Please enter a valid number of tokens.",
            });
            return;
        } else {
            setTokenError(null);
        }

        setIsLoading(true);
        try {
            if (purchaseToken === "POLYGON") {
                const amount = ((tokens * nltTokenPrice) / price).toFixed(2);
                const txHash = await transferPolygon(
                    String(amount),
                    tokens.toString(),
                );
                console.log("Transaction Hash:", txHash);
            } else if (purchaseToken === "ETH") {
                // Destination wallet (admin)
                const wallet = await connectWallet();
                const amount = ((tokens * nltTokenPrice) / price).toFixed(2);
                const txHash = await transferEth(String(amount));
                if (txHash) {
                    await exchangeAdminToken(
                        "POLYGON_TO_ETH",
                        String(tokens),
                        wallet.address,
                    );
                }
                console.log("Transaction Hash:", txHash);
            }
            toast({
                title: "Purchase Successful!",
                description: `Successfully purchased ${tokens} NLT tokens for $${(tokens * nltTokenPrice).toFixed(2)}. Your balance will update shortly.`,
            });
            setTokens(0);
            onOpenChange(false);
        } catch (error) {
            console.error("Error during purchase:", error);
            toast({
                variant: "destructive",
                title: "Purchase Failed",
                description: "An error occurred during the purchase.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const onClose = () => {
        setTokens(0);
        setTokenError(null);
        onOpenChange(false);
        setIsLoading(false);
    };

    useEffect(() => {
        // Fetch live prices
        const loadPrices = async () => {
            if (purchaseToken === "ETH") {
                const ethPrice = await getEthPriceFromChainlink();
                setPrice(ethPrice);
            } else if (purchaseToken === "POLYGON") {
                const polygonPrice = await getPolygonPriceFromChainlink();
                setPrice(polygonPrice);
            }
        };

        loadPrices();
    }, [tokens, purchaseToken]);

    const tokenSymbol = purchaseToken === "ETH" ? "ETH" : "MATIC";

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="bg-card border-accent/40 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-foreground">
                        Purchase NLT ({purchaseToken})
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                        <Label
                            htmlFor="tokens"
                            className="text-muted-foreground text-xs uppercase tracking-wider">
                            Number of Tokens
                        </Label>
                        <Input
                            id="tokens"
                            type="number"
                            placeholder="Enter amount"
                            value={tokens}
                            onChange={(e) =>
                                setTokens(
                                    e.target.value === ""
                                        ? 0
                                        : Number(e.target.value),
                                )
                            }
                            min="1"
                            className="bg-input/50 border-border"
                        />
                        {tokenError && (
                            <p className="text-red-500 text-sm">{tokenError}</p>
                        )}
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <div className="text-sm text-muted-foreground">
                            Price:{" "}
                            {price > 0
                                ? `$${(tokens * nltTokenPrice).toFixed(2)}`
                                : "Loading price..."}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {price > 0
                                ? `${((tokens * nltTokenPrice) / price).toFixed(2)} ${tokenSymbol}`
                                : "Loading ..."}
                        </div>
                    </div>
                    <button
                        onClick={handlePurchase}
                        disabled={isLoading || !tokens || Number(tokens) <= 0}
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-4 py-2.5 text-sm font-semibold transition-all glow-primary">
                        {isLoading ? "Processing..." : "Purchase"}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default PurchaseDialog;

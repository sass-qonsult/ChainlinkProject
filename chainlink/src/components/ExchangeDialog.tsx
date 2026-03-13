import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { exchange } from "@/lib/utils/exchange";
import { getCurrentWallet } from "@/lib/utils/metamask";
import { getETHNltBalance, getPolygonNltBalance } from "@/lib/utils/nlt";
import { useToast } from "@/hooks/use-toast";

interface ExchangeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    exchangeType: "POLYGON_TO_ETH" | "ETH_TO_POLYGON";
}

const ExchangeDialog = ({
    open,
    onOpenChange,
    exchangeType,
}: ExchangeDialogProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [tokenError, setTokenError] = useState<string | null>(null);
    const [tokens, setTokens] = useState(0);
    const [balance, setBalance] = useState<number>(0);
    const [isLoadingBalance, setIsLoadingBalance] = useState(false);
    const price = 1;
    const { toast } = useToast();

    // Load balance when dialog opens
    useEffect(() => {
        if (open) {
            const loadBalance = async () => {
                try {
                    setIsLoadingBalance(true);
                    const address = await getCurrentWallet();
                    let userBalance: number;

                    if (exchangeType === "ETH_TO_POLYGON") {
                        userBalance = await getETHNltBalance(address);
                    } else {
                        userBalance = await getPolygonNltBalance(address);
                    }

                    setBalance(userBalance);
                } catch (error) {
                    console.error("Error loading balance:", error);
                    toast({
                        variant: "destructive",
                        title: "Failed to Load Balance",
                        description: "Could not load your NLT balance.",
                    });
                } finally {
                    setIsLoadingBalance(false);
                }
            };
            loadBalance();
        }
    }, [open, exchangeType, toast]);

    const handleExchange = async () => {
        if (!tokens || Number(tokens) <= 0) {
            setTokenError("Please enter a valid number of tokens.");
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: "Please enter a valid number of tokens.",
            });
            return;
        }

        if (Number(tokens) > balance) {
            setTokenError(
                `Insufficient balance. Available: ${balance.toFixed(4)} NLT`,
            );
            toast({
                variant: "destructive",
                title: "Insufficient Balance",
                description: `You don't have enough tokens. Available: ${balance.toFixed(4)} NLT`,
            });
            return;
        }

        setTokenError(null);

        setIsLoading(true);
        try {
            console.log("Initiating token exchange...");
            const address = await getCurrentWallet();
            await exchange(exchangeType, String(tokens), address);
            console.log("Transaction successful! Tokens updating shortly.");
            toast({
                title: "Exchange Successful!",
                description: `Successfully exchanged ${tokens} NLT tokens. Your balance will update shortly.`,
            });
            setTokens(0);
            onOpenChange(false);
        } catch (error) {
            console.error("Error during exchange:", error);
            toast({
                variant: "destructive",
                title: "Exchange Failed",
                description: "An error occurred during the exchange.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const onClose = () => {
        setTokens(0);
        setTokenError(null);
        setBalance(0);
        onOpenChange(false);
        setIsLoading(false);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="bg-card border-accent/40 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-foreground">
                        Exchange NLT (
                        {exchangeType === "POLYGON_TO_ETH" ? "POLYGON" : "ETH"})
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label
                                htmlFor="tokens"
                                className="text-muted-foreground text-xs uppercase tracking-wider">
                                Number of Tokens
                            </Label>
                            <span className="text-xs text-muted-foreground">
                                {isLoadingBalance
                                    ? "Loading balance..."
                                    : `Available: ${balance.toFixed(4)}`}
                            </span>
                        </div>
                        <Input
                            id="tokens"
                            type="number"
                            placeholder="Enter amount"
                            value={tokens}
                            onChange={(e) => {
                                const value =
                                    e.target.value === ""
                                        ? 0
                                        : Number(e.target.value);
                                setTokens(value);

                                // Real-time validation
                                if (value > balance) {
                                    setTokenError(
                                        `Amount exceeds available balance of ${balance.toFixed(4)} NLT`,
                                    );
                                } else if (value <= 0 && value !== 0) {
                                    setTokenError(
                                        "Please enter a valid amount",
                                    );
                                } else {
                                    setTokenError(null);
                                }
                            }}
                            min="1"
                            max={balance}
                            className={`bg-input/50 border-border ${tokenError ? "border-red-500" : ""}`}
                            disabled={isLoadingBalance}
                        />
                        {tokenError && (
                            <p className="text-red-500 text-sm">{tokenError}</p>
                        )}
                    </div>

                    {/* <div className="text-sm text-muted-foreground">
                        Price:{" "}
                        {price > 0
                            ? `$${(price * tokens).toFixed(2)}`
                            : "Loading price..."}
                    </div> */}
                    <button
                        onClick={handleExchange}
                        disabled={
                            isLoading ||
                            isLoadingBalance ||
                            !tokens ||
                            Number(tokens) <= 0 ||
                            Number(tokens) > balance ||
                            !!tokenError
                        }
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-4 py-2.5 text-sm font-semibold transition-all glow-primary">
                        {isLoading ? "Processing..." : "Exchange"}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ExchangeDialog;

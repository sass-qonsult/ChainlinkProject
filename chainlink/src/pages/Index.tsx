import { useEffect, useState } from "react";
import InfoField from "@/components/InfoField";
import BalanceRow from "@/components/BalanceRow";
import AddressActionRow from "@/components/AddressActionRow";
import PurchaseDialog from "@/components/PurchaseDialog";
import {
    connectWallet,
    getBalance,
    getCurrentWallet,
} from "@/lib/utils/metamask";
import { getEthPriceFromChainlink } from "@/lib/utils/eth";
import { getNltBalance } from "@/lib/utils/nlt";
import ExchangeDialog from "@/components/ExchangeDialog";
import TransactionHistory from "@/components/TransactionHistory";
import TokenHoldersTable from "@/components/TokenHoldersTable";
import { getPolygonPriceFromChainlink } from "@/lib/utils/polygon";
import { Wallet } from "ethers";

const adminPrivateKey = import.meta.env.VITE_ADMIN_PRIVATE_KEY;
const nltTokenPrice = import.meta.env.VITE_NLT_TOKEN_PRICE;

const Index = () => {
    const [purchaseOpen, setPurchaseOpen] = useState(false);
    const [purchaseToken, setPurchaseToken] = useState<"ETH" | "POLYGON">(
        "ETH",
    );
    const [exchangeOpen, setExchangeOpen] = useState(false);
    const [exchangeType, setExchangeType] = useState<
        "POLYGON_TO_ETH" | "ETH_TO_POLYGON"
    >("POLYGON_TO_ETH");
    const [walletAddress, setWalletAddress] = useState<string>("");
    const [isAdmin, setIsAdmin] = useState(false);
    const [balance, setBalance] = useState({
        polygon: "0",
        nltPolygon: "0",
        eth: "0",
        nltEth: "0",
    });

    const [prices, setPrices] = useState({
        eth: 0,
        polygon: 0,
    });
    const adminWallet = new Wallet(adminPrivateKey);

    const handleConnect = async (): Promise<void> => {
        const wallet = await connectWallet();
        if (wallet) {
            if (
                adminWallet.address.toLowerCase() ===
                wallet.address.toLowerCase()
            ) {
                setIsAdmin(true);
            }

            setWalletAddress(wallet.address);
        }
    };

    // Fetch wallet balance
    const fetchBalances = async (wallet: string) => {
        const balance = await getBalance(wallet);
        const nltBalance = await getNltBalance(wallet);
        setBalance({ ...balance, ...nltBalance });
        await loadPrices();
    };

    // Fetch live prices
    const loadPrices = async () => {
        const [ethPrice, polygonPrice] = await Promise.all([
            getEthPriceFromChainlink(),
            getPolygonPriceFromChainlink(),
        ]);

        setPrices({ eth: ethPrice, polygon: polygonPrice });
    };

    useEffect(() => {
        const checkWallet = async () => {
            const address = await getCurrentWallet();
            if (address) {
                if (
                    adminWallet.address.toLowerCase() === address.toLowerCase()
                ) {
                    setIsAdmin(true);
                } else {
                    setIsAdmin(false);
                }

                setWalletAddress(address);
                await fetchBalances(address);
            }
        };

        checkWallet();
    }, []);

    useEffect(() => {
        if (!window.ethereum) return;

        const handleAccountsChanged = (accounts: string[]) => {
            if (accounts.length > 0) {
                setWalletAddress(accounts[0]);
                fetchBalances(accounts[0]);
            } else {
                setWalletAddress("");
                setIsAdmin(false);
                setBalance({
                    polygon: "0",
                    nltPolygon: "0",
                    eth: "0",
                    nltEth: "0",
                });
            }
        };

        window.ethereum.on?.("accountsChanged", handleAccountsChanged);

        return () => {
            window.ethereum?.removeListener?.(
                "accountsChanged",
                handleAccountsChanged,
            );
        };
    }, []);

    useEffect(() => {
        loadPrices();

        // Optional: refresh prices every minute
        const priceInterval = setInterval(loadPrices, 60000);

        return () => clearInterval(priceInterval);
    }, []);

    useEffect(() => {
        if (walletAddress) {
            fetchBalances(walletAddress);
        }
    }, [walletAddress, purchaseOpen, exchangeOpen]);

    return (
        <div className="min-h-screen bg-background noise-bg flex items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-7xl space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
                            <span className="text-primary font-bold text-sm">
                                N
                            </span>
                        </div>
                        <h1 className="text-xl font-display font-bold text-foreground tracking-tight">
                            NLT Dashboard
                        </h1>
                    </div>
                    {walletAddress ? (
                        <div className="bg-green-500 text-white rounded-xl px-4 py-2 text-sm font-medium">
                            Connected: {walletAddress.slice(0, 6)}...
                            {walletAddress.slice(-4)}
                        </div>
                    ) : (
                        <button
                            onClick={handleConnect}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all glow-primary">
                            Connect Wallet
                        </button>
                    )}
                </div>

                {/* User Address Card */}
                <div className="bg-card border border-border rounded-2xl p-6 glow-card">
                    <InfoField
                        label="Connected Wallet"
                        value={
                            walletAddress ? `${walletAddress}` : "Not connected"
                        }
                        copyable
                    />
                </div>

                {/* Balances */}
                <div>
                    <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3 px-1">
                        Balances
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <BalanceRow
                            label="Polygon"
                            amount={`${balance.polygon} MATIC`}
                            valuation={`$ ${(Number.parseFloat(balance.polygon) * prices.polygon).toFixed(2)}`}
                            icon="⬡"
                        />
                        <BalanceRow
                            label="Ethereum"
                            amount={`${balance.eth} ETH`}
                            valuation={`$ ${(Number.parseFloat(balance.eth) * prices.eth).toFixed(2)}`}
                            icon="◇"
                        />
                        <BalanceRow
                            label="NLT (Polygon)"
                            amount={`${balance.nltPolygon} NLT`}
                            valuation={`$ ${(Number.parseFloat(balance.nltPolygon) * Number.parseFloat(nltTokenPrice)).toFixed(2)}`}
                            icon="●"
                        />
                        <BalanceRow
                            label="NLT (ETH)"
                            amount={`${balance.nltEth} NLT`}
                             valuation={`$ ${(Number.parseFloat(balance.nltEth) * Number.parseFloat(nltTokenPrice)).toFixed(2)}`}
                            icon="●"
                        />
                    </div>
                </div>

                {/* Contract Actions */}
                {!isAdmin && (
                    <div>
                        <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3 px-1">
                            Contracts
                        </h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <AddressActionRow
                                label="NLT Address (Polygon)"
                                address={
                                    import.meta.env
                                        .VITE_POLYGON_CONTRACT_ADDRESS
                                }
                                onPurchase={() => {
                                    setPurchaseOpen(true);
                                    setPurchaseToken("POLYGON");
                                }}
                                onExchange={() => {
                                    setExchangeOpen(true);
                                    setExchangeType("POLYGON_TO_ETH");
                                }}
                                exchangeLabel={"Exchange NLT (ETH)"}
                            />
                            <AddressActionRow
                                label="NLT Address (ETH)"
                                address={
                                    import.meta.env.VITE_ETH_CONTRACT_ADDRESS
                                }
                                onPurchase={() => {
                                    setPurchaseOpen(true);
                                    setPurchaseToken("ETH");
                                }}
                                onExchange={() => {
                                    setExchangeOpen(true);
                                    setExchangeType("ETH_TO_POLYGON");
                                }}
                                exchangeLabel={"Exchange NLT (Polygon)"}
                            />
                        </div>
                    </div>
                )}

                {isAdmin && (
                    <div>
                        <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3 px-1">
                            Token Holders
                        </h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <TokenHoldersTable
                                contractType="POLYGON"
                                contractLabel="Polygon NLT"
                            />
                            <TokenHoldersTable
                                contractType="ETH"
                                contractLabel="Ethereum NLT"
                            />
                        </div>
                    </div>
                )}

                <div>
                    <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3 px-1">
                        Transactions
                    </h2>
                    <TransactionHistory address={walletAddress} />
                </div>
                <p className="text-center text-muted-foreground/50 text-xs pt-2">
                    NLT Token Dashboard • All values are for display purposes
                </p>
            </div>

            <PurchaseDialog
                open={purchaseOpen}
                onOpenChange={setPurchaseOpen}
                purchaseToken={purchaseToken}
            />
            <ExchangeDialog
                open={exchangeOpen}
                onOpenChange={setExchangeOpen}
                exchangeType={exchangeType}
            />
        </div>
    );
};

export default Index;

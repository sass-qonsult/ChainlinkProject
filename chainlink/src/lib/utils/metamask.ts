import { BrowserProvider, formatEther, JsonRpcProvider, JsonRpcSigner } from "ethers";

export interface WalletConnection {
    address: string;
    signer: JsonRpcSigner;
    provider: BrowserProvider;
}

export const connectWallet = async (): Promise<WalletConnection | null> => {
    try {
        if (!window.ethereum) {
            alert("MetaMask is not installed");
            return null;
        }

        const provider = new BrowserProvider(window.ethereum);

        const accounts = await provider.send("eth_requestAccounts", []);

        if (!accounts || accounts.length === 0) return null;

        // Connect to Polygon network
        await switchToPolygonNetwork();

        const signer = await provider.getSigner();

        return {
            address: accounts[0],
            signer,
            provider,
        };
    } catch (error) {
        console.error("Wallet connection failed:", error);
        return null;
    }
};

export const getCurrentWallet = async (): Promise<string | null> => {
    try {
        if (!window.ethereum) return null;

        const provider = new BrowserProvider(window.ethereum);
        const accounts: string[] = await provider.send("eth_accounts", []);

        if (accounts.length === 0) return null;

        return accounts[0];
    } catch (error) {
        console.error("Error fetching wallet:", error);
        return null;
    }
};

/**
 * Get both ETH and MATIC balances
 */
export const getBalance = async (address: string): Promise<{ eth: string; polygon: string }> => {
    const ethProvider = new JsonRpcProvider(import.meta.env.VITE_ETH_TESTNET_RPC_URL);
    const polygonProvider = new JsonRpcProvider(import.meta.env.VITE_POLYGON_TESTNET_RPC_URL);

    const [ethBalance, polygonBalance] = await Promise.all([
        ethProvider.getBalance(address),
        polygonProvider.getBalance(address),
    ]);

    return {
        eth: Number.parseFloat(formatEther(ethBalance)).toFixed(4),
        polygon: Number.parseFloat(formatEther(polygonBalance)).toFixed(4),
    };

};

/**
 * Switch to BNB Smart Chain network
 */
export const switchToBnbNetwork = async (): Promise<void> => {
    if (!window.ethereum) throw new Error("MetaMask is not installed");

    try {
        // BNB Smart Chain Testnet
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x61" }], // 97 in decimal for BSC Testnet
        });
    } catch (switchError: unknown) {
        // This error code indicates that the chain has not been added to MetaMask
        if ((switchError as { code: number; message?: string }).code === 4902) {
            try {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [
                        {
                            chainId: "0x61",
                            chainName: "BNB Smart Chain Testnet",
                            nativeCurrency: {
                                name: "BNB",
                                symbol: "BNB",
                                decimals: 18,
                            },
                            rpcUrls: ["https://data-seed-prebsc-1-s1.binance.org:8545/"],
                            blockExplorerUrls: ["https://testnet.bscscan.com"],
                        },
                    ],
                });
            } catch (addError) {
                throw new Error("Failed to add BNB Smart Chain network");
            }
        } else {
            throw new Error(switchError instanceof Error ? switchError.message : "Failed to switch network");
        }
    }
};

/**
 * Switch to Ethereum network
 */
export const switchToEthereumNetwork = async (): Promise<void> => {
    if (!window.ethereum) throw new Error("MetaMask is not installed");

    try {
        // Ethereum Sepolia Testnet
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0xaa36a7" }], // 11155111 in decimal for Sepolia
        });
    } catch (switchError: unknown) {
        if ((switchError as { code: number; message?: string }).code === 4902) {
            try {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [
                        {
                            chainId: "0xaa36a7",
                            chainName: "Sepolia Testnet",
                            nativeCurrency: {
                                name: "ETH",
                                symbol: "ETH",
                                decimals: 18,
                            },
                            rpcUrls: ["https://sepolia.infura.io/v3/"],
                            blockExplorerUrls: ["https://sepolia.etherscan.io"],
                        },
                    ],
                });
            } catch (addError) {
                throw new Error("Failed to add Ethereum network");
            }
        } else {
            throw switchError;
        }
    }
};

/**
 * Switch to Polygon network
 */
export const switchToPolygonNetwork = async (): Promise<void> => {
    if (!window.ethereum) throw new Error("MetaMask is not installed");

    try {
        // Switch to Polygon Amoy Testnet
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x13882" }], // 80002 in decimal
        });
    } catch (switchError: unknown) {

        // Network not added to MetaMask
        if ((switchError as { code: number }).code === 4902) {
            try {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [
                        {
                            chainId: "0x13882",
                            chainName: "Polygon Amoy Testnet",
                            nativeCurrency: {
                                name: "POL",
                                symbol: "POL",
                                decimals: 18,
                            },
                            rpcUrls: [
                                import.meta.env.VITE_POLYGON_TESTNET_RPC_URL || "https://polygon-amoy.g.alchemy.com/v2/YeGGmstRxNqPlb6via3NfL1nFPbT_IQY",
                            ],
                            blockExplorerUrls: [
                                "https://amoy.polygonscan.com"
                            ],
                        },
                    ],
                });
            } catch (addError) {
                throw new Error("Failed to add Polygon Amoy network");
            }
        } else {
            throw switchError;
        }
    }
};
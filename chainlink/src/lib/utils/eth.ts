import { JsonRpcProvider, formatUnits, ethers, parseEther, Wallet, parseUnits } from "ethers";
import ETHPriceABI from "../abi/priceABI.json";
import { switchToEthereumNetwork } from "./metamask";
const eth_rpc_url = import.meta.env.VITE_ETH_TESTNET_RPC_URL;
const contractAddress = import.meta.env.VITE_ETH_CONTRACT_ADDRESS;
const adminPrivateKey = import.meta.env.VITE_ADMIN_PRIVATE_KEY;

// Connect to Ethereum provider
const provider = new JsonRpcProvider(eth_rpc_url);

// Create a contract instance
const contract = new ethers.Contract(contractAddress, ETHPriceABI, provider);

// Get ETH price from Chainlink
export const getEthPriceFromChainlink = async (): Promise<number> => {
    if (!eth_rpc_url || !contractAddress) {
        console.error("Missing RPC URL or contract address environment variables.");
        return 0;
    }

    if (!ethers.isAddress(contractAddress)) {
        console.error("Invalid contract address:", contractAddress);
        return 0;
    }

    try {
        // getLatestPrice in this ABI returns int256 directly (not a struct)
        const rawPrice = await contract.getLatestPrice();
        const decimals = await contract.getDecimals();

        // Convert price to human-readable format
        const formattedPrice = formatUnits(rawPrice, decimals);
        const roundedPrice = parseFloat(formattedPrice).toFixed(2);

        return parseFloat(roundedPrice);
    } catch (error) {
        console.error("Error fetching price from Chainlink:", error);
        return 0; // Return 0 or handle as needed
    }
};

// Transfer ETH from user to admin wallet on Ethereum network, then transfer tokens from admin to user
export const transferEth = async (amount: string): Promise<string | null> => {
    try {
        if (!window.ethereum) throw new Error("Install MetaMask");
        if (!adminPrivateKey) throw new Error("Missing admin private key");

        // Switch to Ethereum network
        await switchToEthereumNetwork();

        // Destination wallet (admin)
        const wallet = new Wallet(adminPrivateKey);

        // Use MetaMask/browser provider for requesting accounts + signing
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        await browserProvider.send("eth_requestAccounts", []);
        const signer = await browserProvider.getSigner();

        const tx = await signer.sendTransaction({
            to: wallet.address,
            value: parseEther(amount),
            gasLimit: 21000,
            maxPriorityFeePerGas: parseUnits("30", "gwei"), // >= 25
            maxFeePerGas: parseUnits("60", "gwei"),
        });
        await tx.wait();

        return tx.hash;
    } catch (error) {
        console.error("Error transferring ETH:", error);
        throw error;
    }
};



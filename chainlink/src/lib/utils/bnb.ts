import { JsonRpcProvider, formatUnits, ethers, Wallet, parseEther } from "ethers";
import ETHPriceABI from "../abi/priceABI.json";
import { switchToBnbNetwork } from "./metamask";

const bnb_rpc_url = import.meta.env.VITE_BNB_TESTNET_RPC_URL;
const contractAddress = import.meta.env.VITE_BNB_CONTRACT_ADDRESS;
const adminPrivateKey = import.meta.env.VITE_ADMIN_PRIVATE_KEY;
// Connect to Ethereum provider
const provider = new JsonRpcProvider(bnb_rpc_url);
// Create a contract instance
const contract = new ethers.Contract(contractAddress, ETHPriceABI, provider);

// Get BNB price from Chainlink
export const getBnbPriceFromChainlink = async (): Promise<number> => {

    if (!bnb_rpc_url || !contractAddress) {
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
}

// Transfer BNB from user to admin wallet, then transfer tokens from admin to user
export const transferBNB = async (amount: string): Promise<string | null> => {
    try {
        if (!window.ethereum) throw new Error("Install MetaMask");
        if (!adminPrivateKey) throw new Error("Missing admin private key");

        // Switch to BNB Smart Chain network
        await switchToBnbNetwork();

        // Destination wallet (admin)
        const wallet = new Wallet(adminPrivateKey);

        // Use MetaMask/browser provider for requesting accounts + signing
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        await browserProvider.send("eth_requestAccounts", []);
        const signer = await browserProvider.getSigner();

        // Send transaction on BNB Smart Chain
        const tx = await signer.sendTransaction({
            to: wallet.address,
            value: parseEther(amount),
        });
        await tx.wait();

        return tx.hash;
    } catch (error) {
        console.error("Error transferring BNB:", error);
        throw error;
    }
};


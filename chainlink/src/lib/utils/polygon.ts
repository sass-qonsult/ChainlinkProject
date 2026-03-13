import { JsonRpcProvider, ethers, parseEther, Wallet, parseUnits } from "ethers";
import ETHPriceABI from "../abi/priceABI.json";
import { getCurrentWallet, switchToPolygonNetwork } from "./metamask";
import { transferTokenFromAdminToUser } from "./token";

const polygon_rpc_url = import.meta.env.VITE_POLYGON_TESTNET_RPC_URL;
const contractAddress = import.meta.env.VITE_POLYGON_CONTRACT_ADDRESS;
const adminPrivateKey = import.meta.env.VITE_ADMIN_PRIVATE_KEY;

// Connect to Polygon provider
const provider = new JsonRpcProvider(polygon_rpc_url);

// Create a contract instance
const contract = new ethers.Contract(contractAddress, ETHPriceABI, provider);

// Get Polygon price from Chainlink
export const getPolygonPriceFromChainlink = async (): Promise<number> => {
    if (!polygon_rpc_url || !contractAddress) {
        console.error("Missing RPC URL or contract address environment variables.");
        return 0;
    }

    if (!ethers.isAddress(contractAddress)) {
        console.error("Invalid contract address:", contractAddress);
        return 0;
    }

    try {
        // getLatestPrice in this ABI returns int256 directly (not a struct)
        // const rawPrice = await contract.getLatestPrice();
        // const decimals = await contract.getDecimals();

        // Convert price to human-readable format
        // const formattedPrice = formatUnits(rawPrice, decimals);
        // const roundedPrice = parseFloat(formattedPrice).toFixed(2);

        // return parseFloat(roundedPrice);

        const price = await getPolygonPrice(); // Fallback to CoinGecko price for demonstration

        return price;
    } catch (error) {
        console.error("Error fetching price from Chainlink:", error);
        return 0; // Return 0 or handle as needed
    }
};

// Optional: Get Polygon price from CoinGecko as a fallback or for comparison
async function getPolygonPrice() {
    const url =
        "https://deep-index.moralis.io/api/v2.2/erc20/0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270/price?chain=polygon";

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "X-API-Key": import.meta.env.VITE_MORALIS_API_KEY || "",
        },
    });

    const data = await response.json();
    return data.usdPrice || 0.103954; // Fallback price if API fails (example price, replace with actual)
}

// Transfer ETH from user to admin wallet on Polygon network, then transfer tokens from admin to user
export const transferPolygon = async (amount: string, nltToken: string): Promise<string | null> => {
    try {
        if (!window.ethereum) throw new Error("Install MetaMask");
        if (!adminPrivateKey) throw new Error("Missing admin private key");

        console.log("Initiating Polygon transfer. Amount:", amount, "NLT Token:", nltToken);

        // Switch to Polygon network
        await switchToPolygonNetwork();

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

        console.log("Transaction sent. Hash:", tx.hash);

        await tx.wait();
        console.log("Transaction confirmed. Hash:", tx.hash);

        const address = await getCurrentWallet();
        if (address) {
            await transferTokenFromAdminToUser("POLYGON", address, nltToken);
        }

        return tx.hash;
    } catch (error) {
        console.error("Error transferring POLYGON:", error);
        throw error;
    }
};



import { JsonRpcProvider, formatUnits, ethers, parseEther } from "ethers";
import ERC20ABI from "../abi/erc20ABI.json";


// Get ETH NLT balance 
export const getETHNltBalance = async (address: string): Promise<number> => {
    const eth_rpc_url = import.meta.env.VITE_ETH_TESTNET_RPC_URL;
    const contractAddress = import.meta.env.VITE_NLT_ETH_TOKEN_CONTRACT_ADDRESS;

    // Connect to Ethereum provider
    const provider = new JsonRpcProvider(eth_rpc_url);
    // Create a contract instance
    const contract = new ethers.Contract(contractAddress, ERC20ABI, provider);

    if (!eth_rpc_url || !contractAddress) {
        console.error("Missing RPC URL or contract address environment variables.");
        return 0;
    }

    if (!ethers.isAddress(contractAddress)) {
        console.error("Invalid contract address:", contractAddress);
        return 0;
    }

    // Validate the user address parameter
    if (!address || address.trim() === "") {
        console.error("Address parameter is empty");
        return 0;
    }

    if (!ethers.isAddress(address)) {
        console.error("Invalid user address:", address);
        return 0;
    }

    try {
        // get balance in this ABI returns int256 directly (not a struct)
        const rawBalance = await contract.balanceOf(address);

        // Use formatUnits to convert from Wei to human-readable (assumes 18 decimals)
        const formattedBalance = formatUnits(rawBalance, 18);

        return parseFloat(formattedBalance);
    } catch (error) {
        console.error("Error fetching NLT balance:", error);
        return 0; // Return 0 or handle as needed
    }
}

export const getBNBNltBalance = async (address: string): Promise<number> => {
    const bnb_rpc_url = import.meta.env.VITE_BNB_TESTNET_RPC_URL;
    const contractAddress = import.meta.env.VITE_NLT_BNB_TOKEN_CONTRACT_ADDRESS;

    // Connect to Ethereum provider
    const provider = new JsonRpcProvider(bnb_rpc_url);
    // Create a contract instance
    const contract = new ethers.Contract(contractAddress, ERC20ABI, provider);

    if (!bnb_rpc_url || !contractAddress) {
        console.error("Missing RPC URL or contract address environment variables.");
        return 0;
    }

    if (!ethers.isAddress(contractAddress)) {
        console.error("Invalid contract address:", contractAddress);
        return 0;
    }

    // Validate the user address parameter
    if (!address || address.trim() === "") {
        console.error("Address parameter is empty");
        return 0;
    }

    if (!ethers.isAddress(address)) {
        console.error("Invalid user address:", address);
        return 0;
    }

    try {
        // get balance in this ABI returns int256 directly (not a struct)
        const rawBalance = await contract.balanceOf(address);

        // Use formatUnits to convert from Wei to human-readable (assumes 18 decimals)
        const formattedBalance = formatUnits(rawBalance, 18);

        return parseFloat(formattedBalance);
    } catch (error) {
        console.error("Error fetching NLT balance:", error);
        return 0; // Return 0 or handle as needed
    }
}

export const getPolygonNltBalance = async (address: string): Promise<number> => {
    const polygon_rpc_url = import.meta.env.VITE_POLYGON_TESTNET_RPC_URL;
    const contractAddress = import.meta.env.VITE_NLT_POLYGON_TOKEN_CONTRACT_ADDRESS;

    // Connect to Ethereum provider
    const provider = new JsonRpcProvider(polygon_rpc_url);
    // Create a contract instance
    const contract = new ethers.Contract(contractAddress, ERC20ABI, provider);

    if (!polygon_rpc_url || !contractAddress) {
        console.error("Missing RPC URL or contract address environment variables.");
        return 0;
    }

    if (!ethers.isAddress(contractAddress)) {
        console.error("Invalid contract address:", contractAddress);
        return 0;
    }

    // Validate the user address parameter
    if (!address || address.trim() === "") {
        console.error("Address parameter is empty");
        return 0;
    }

    if (!ethers.isAddress(address)) {
        console.error("Invalid user address:", address);
        return 0;
    }

    try {
        // get balance in this ABI returns int256 directly (not a struct)
        const rawBalance = await contract.balanceOf(address);

        // Use formatUnits to convert from Wei to human-readable (assumes 18 decimals)
        const formattedBalance = formatUnits(rawBalance, 18);

        return parseFloat(formattedBalance);
    } catch (error) {
        console.error("Error fetching NLT balance:", error);
        return 0; // Return 0 or handle as needed
    }
}

export const getNltBalance = async (address: string): Promise<{ nltEth: string; nltPolygon: string }> => {
    const [nltEth, nltPolygon] = await Promise.all([
        getETHNltBalance(address),
        getPolygonNltBalance(address),
    ]);

    return {
        nltEth: nltEth.toFixed(4),
        nltPolygon: nltPolygon.toFixed(4),
    };
}
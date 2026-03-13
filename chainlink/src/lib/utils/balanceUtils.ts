import { ethers } from "ethers";
import ERC20ABI from "../abi/erc20ABI.json";

interface BalanceData {
    address: string;
    balance: string;
    formattedBalance: string;
}

const RPC_URLS = {
    ETH: import.meta.env.VITE_ETH_TESTNET_RPC_URL,
    POLYGON: import.meta.env.VITE_POLYGON_TESTNET_RPC_URL,
};

const NLT_CONTRACT_ADDRESSES = {
    ETH: import.meta.env.VITE_NLT_ETH_TOKEN_CONTRACT_ADDRESS,
    POLYGON: import.meta.env.VITE_NLT_POLYGON_TOKEN_CONTRACT_ADDRESS,
};

/**
 * Get provider for the specified network
 */
export const getProvider = (network: "ETH" | "POLYGON") => {
    const rpcUrl = RPC_URLS[network];
    if (!rpcUrl) {
        throw new Error(`RPC URL not configured for network: ${network}`);
    }
    return new ethers.JsonRpcProvider(rpcUrl);
};

/**
 * Fetch NLT balance for a single address
 */
export const getNLTBalance = async (
    address: string,
    network: "ETH" | "POLYGON"
): Promise<BalanceData> => {
    try {
        console.log(`Fetching NLT balance for ${address} on ${network}...`);
        const provider = getProvider(network);
        const contractAddress = NLT_CONTRACT_ADDRESSES[network];

        if (!contractAddress) {
            throw new Error(`NLT contract address not configured for network: ${network}`);
        }

        // Create contract instance
        const contract = new ethers.Contract(
            contractAddress,
            ERC20ABI,
            provider
        );

        // Get balance
        const balance = await contract.balanceOf(address);

        // Format balance (assuming 18 decimals)
        const formattedBalance = ethers.formatUnits(balance, 18);

        return {
            address,
            balance: balance.toString(),
            formattedBalance,
        };
    } catch (error) {
        console.error(`Error fetching NLT balance for ${address} on ${network}:`, error);
        throw error;
    }
};

/**
 * Fetch NLT balances for multiple addresses on both networks
 */
export const getNLTBalancesMultiple = async (
    addresses: string[],
    networks: ("ETH" | "POLYGON")[] = ["ETH", "POLYGON"]
): Promise<Record<string, Record<string, BalanceData>>> => {
    const results: Record<string, Record<string, BalanceData>> = {};

    for (const address of addresses) {
        results[address] = {};

        for (const network of networks) {
            try {
                const balance = await getNLTBalance(address, network);
                results[address][network] = balance;
            } catch (error) {
                console.error(
                    `Failed to fetch balance for ${address} on ${network}:`,
                    error
                );
                results[address][network] = {
                    address,
                    balance: "0",
                    formattedBalance: "0",
                };
            }
        }
    }

    return results;
};

/**
 * Fetch NLT balance for a single address on both networks
 */
export const getNLTBalanceBothNetworks = async (
    address: string
): Promise<Record<string, BalanceData>> => {
    const results: Record<string, BalanceData> = {};

    try {
        const ethBalance = await getNLTBalance(address, "ETH");
        results.ETH = ethBalance;
    } catch (error) {
        console.error("Error fetching ETH balance:", error);
        results.ETH = { address, balance: "0", formattedBalance: "0" };
    }

    try {
        const polygonBalance = await getNLTBalance(address, "POLYGON");
        results.POLYGON = polygonBalance;
    } catch (error) {
        console.error("Error fetching Polygon balance:", error);
        results.POLYGON = { address, balance: "0", formattedBalance: "0" };
    }

    return results;
};

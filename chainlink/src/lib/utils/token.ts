import { JsonRpcProvider, formatUnits, ethers, parseEther, Wallet } from "ethers";
import erc20ABI from "../abi/erc20ABI.json";
import { saveWalletTransaction } from "./transaction";

const eth_rpc_url = import.meta.env.VITE_ETH_TESTNET_RPC_URL;
const bnb_rpc_url = import.meta.env.VITE_BNB_TESTNET_RPC_URL;
const polygon_rpc_url = import.meta.env.VITE_POLYGON_TESTNET_RPC_URL;
const ethTokenContractAddress = import.meta.env.VITE_NLT_ETH_TOKEN_CONTRACT_ADDRESS;
const bnbTokenContractAddress = import.meta.env.VITE_NLT_BNB_TOKEN_CONTRACT_ADDRESS;
const polygonTokenContractAddress = import.meta.env.VITE_NLT_POLYGON_TOKEN_CONTRACT_ADDRESS;
const adminPrivateKey = import.meta.env.VITE_ADMIN_PRIVATE_KEY;


// Helper function to transfer tokens from admin to user after receiving ETH
export const transferTokenFromAdminToUser = async (tokenType: "ETH" | "BNB" | "POLYGON", userAddress: string, amount: string): Promise<string> => {

    console.log(`Preparing to transfer ${amount} ${tokenType} tokens to user: ${userAddress}`);
    const data = [
        { name: "ETH", rpcUrl: eth_rpc_url, tokenContractAddress: ethTokenContractAddress },
        { name: "BNB", rpcUrl: bnb_rpc_url, tokenContractAddress: bnbTokenContractAddress },
        { name: "POLYGON", rpcUrl: polygon_rpc_url, tokenContractAddress: polygonTokenContractAddress }
    ];

    const tokenData = data.find(d => d.name === tokenType);
    if (!tokenData) {
        throw new Error(`Unsupported token type: ${tokenType}`);
    }

    const { rpcUrl, tokenContractAddress } = tokenData;

    if (!rpcUrl || !adminPrivateKey) {
        throw new Error("Missing RPC URL or admin private key.");
    }

    if (!tokenContractAddress) {
        throw new Error("Missing token contract address.");
    }

    if (!ethers.isAddress(userAddress)) {
        throw new Error("Invalid user wallet address.");
    }

    if (!ethers.isAddress(tokenContractAddress)) {
        throw new Error("Invalid token contract address.");
    }

    const provider = new JsonRpcProvider(rpcUrl);

    const contractCode = await provider.getCode(tokenContractAddress);
    if (contractCode === "0x") {
        throw new Error(
            `No contract deployed at ${tokenContractAddress} on ${tokenType} RPC. Check RPC URL and token contract address env values.`,
        );
    }

    const adminSigner = new Wallet(adminPrivateKey, provider);
    const token = new ethers.Contract(tokenContractAddress, erc20ABI, adminSigner); // Use tokenContractAddress

    // Check admin's token balance before transfer
    const balance = await token.balanceOf(adminSigner.address);
    console.log(`Admin's ${tokenType} token balance: ${formatUnits(balance, 18)}`);

    const amountInWei = parseEther(amount);
    if (balance < amountInWei) {
        throw new Error(`Insufficient token balance. Required: ${amount}, Available: ${formatUnits(balance, 18)}`);
    }

    const tx = await token.transfer(userAddress, amountInWei);
    console.log(`Transaction sent. Hash: ${tx.hash}`);
    await tx.wait();
    console.log(`Transaction confirmed. Hash: ${tx.hash}`);

    await saveWalletTransaction({
        walletAddress: userAddress,
        tokenType,
        amount,
        transactionHash: tx.hash,
    });


    return tx.hash;

};
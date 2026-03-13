import { JsonRpcProvider, ethers, parseEther, Contract, Wallet } from "ethers";
import CCIPTTokenTransferABI from "../abi/CCIPTokenTransferABI.json";
import ERC20ABI from "../abi/erc20ABI.json";
import { saveWalletTransaction } from "./transaction";

const eth_rpc_url = import.meta.env.VITE_ETH_TESTNET_RPC_URL;
const bnb_rpc_url = import.meta.env.VITE_BNB_TESTNET_RPC_URL;
const polygon_rpc_url = import.meta.env.VITE_POLYGON_TESTNET_RPC_URL;
const ethContractAddress = import.meta.env.VITE_ETH_CCIP_CONTRACT_ADDRESS;
const polygonContractAddress = import.meta.env.VITE_POLYGON_CCIP_CONTRACT_ADDRESS;
const nltEthTokenAddress = import.meta.env.VITE_NLT_ETH_TOKEN_CONTRACT_ADDRESS;
const nltPolygonTokenAddress = import.meta.env.VITE_NLT_POLYGON_TOKEN_CONTRACT_ADDRESS;
const adminPrivateKey = import.meta.env.VITE_ADMIN_PRIVATE_KEY;

// Exchange tokens between ETH and POLYGON using CCIP
export const exchange = async (exchangeType: "POLYGON_TO_ETH" | "ETH_TO_POLYGON", amount: string, receiver: string): Promise<void> => {
    try {
        const data = [
            { type: "POLYGON_TO_ETH", contractAddress: polygonContractAddress, rpcUrl: polygon_rpc_url },
            { type: "ETH_TO_POLYGON", contractAddress: ethContractAddress, rpcUrl: eth_rpc_url }
        ]

        const tokenData = data.find(d => d.type === exchangeType);
        if (!tokenData) {
            throw new Error(`Unsupported token type: ${exchangeType}`);
        }

        const { contractAddress, rpcUrl } = tokenData;

        if (!window.ethereum) throw new Error("Install MetaMask");

        // Connect to Ethereum provider
        const provider = new JsonRpcProvider(rpcUrl);

        // Use the correct token address based on exchange type
        const nltTokenAddress = exchangeType === "POLYGON_TO_ETH" ? nltPolygonTokenAddress : nltEthTokenAddress;
        const contract = new ethers.Contract(nltTokenAddress, ERC20ABI, provider);

        // Use MetaMask/browser provider for requesting accounts + signing
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        await browserProvider.send("eth_requestAccounts", []);
        const signer = await browserProvider.getSigner();
        const nltTokenWithSigner = contract.connect(signer) as Contract;
        const parsedAmount = parseEther(amount);

        // Step 1: Approve token transfer to the contract
        // const approvalTx = await nltTokenWithSigner.approve(contractAddress, parsedAmount);
        // await approvalTx.wait();
        // console.log("Token approval successful:", approvalTx.hash);

        // Step 2: Transfer tokens to the contract
        const transferTx = await nltTokenWithSigner.transfer(contractAddress, parsedAmount);
        await transferTx.wait();
        console.log("Token transfer successful:", transferTx.hash);

        return await transferToken(exchangeType, parsedAmount.toString(), receiver);

    } catch (error) {
        console.error("Exchange failed:", error);
        return null;
    }
}

// Exchange tokens between ETH and BNB using CCIP
export const exchangeAdminToken = async (exchangeType: "POLYGON_TO_ETH" | "ETH_TO_POLYGON", amount: string, receiver: string): Promise<void> => {
    try {
        const data = [
            { type: "POLYGON_TO_ETH", contractAddress: polygonContractAddress, rpcUrl: polygon_rpc_url },
            { type: "ETH_TO_POLYGON", contractAddress: ethContractAddress, rpcUrl: eth_rpc_url }
        ]

        const tokenData = data.find(d => d.type === exchangeType);
        if (!tokenData) {
            throw new Error(`Unsupported token type: ${exchangeType}`);
        }

        const { contractAddress, rpcUrl } = tokenData;

        if (!window.ethereum) throw new Error("Install MetaMask");

        // Connect to Ethereum provider
        const provider = new JsonRpcProvider(rpcUrl);

        // Use the correct token address based on exchange type
        const nltTokenAddress = exchangeType === "POLYGON_TO_ETH" ? nltPolygonTokenAddress : nltEthTokenAddress;
        const contract = new ethers.Contract(nltTokenAddress, ERC20ABI, provider);

        // Create admin signer from private key
        const adminSigner = new Wallet(adminPrivateKey, provider);
        const nltTokenWithSigner = contract.connect(adminSigner) as Contract;

        const parsedAmount = parseEther(amount);

        // Step 1: Approve token transfer to the contract
        // const approvalTx = await nltTokenWithSigner.approve(contractAddress, parsedAmount);
        // await approvalTx.wait();
        // console.log("Token approval successful:", approvalTx.hash);

        // Step 2: Transfer tokens to the contract
        const transferTx = await nltTokenWithSigner.transfer(contractAddress, parsedAmount);
        await transferTx.wait();
        console.log("Token transfer successful:", transferTx.hash);

        return await transferToken(exchangeType, parsedAmount.toString(), receiver);

    } catch (error) {
        console.error("Exchange failed:", error);
        return null;
    }
}


// Helper function to call the contract's token transfer function after receiving tokens from user
const transferToken = async (exchangeType: "POLYGON_TO_ETH" | "ETH_TO_POLYGON", amount: string, receiver: string): Promise<void> => {
    const data = [
        { type: "POLYGON_TO_ETH", contractAddress: polygonContractAddress, rpcUrl: polygon_rpc_url, sourceTokenAddress: nltPolygonTokenAddress },
        { type: "ETH_TO_POLYGON", contractAddress: ethContractAddress, rpcUrl: eth_rpc_url, sourceTokenAddress: nltEthTokenAddress }
    ]

    const tokenData = data.find(d => d.type === exchangeType);
    if (!tokenData) {
        throw new Error(`Unsupported token type: ${exchangeType}`);
    }

    const { contractAddress, rpcUrl, sourceTokenAddress } = tokenData;
    // Connect to Ethereum provider
    const provider = new JsonRpcProvider(rpcUrl);
    // Create a contract instance
    const contract = new ethers.Contract(contractAddress, CCIPTTokenTransferABI, provider);

    try {
        const chainId = {
            "POLYGON_TO_ETH": "16015286601757825753", // Ethereum Sepolia Testnet Chain ID
            "ETH_TO_POLYGON": "16281711391670634445", // Polygon Mumbai Testnet Chain ID
        }

        const adminSigner = new Wallet(adminPrivateKey, provider);

        // Create contract instance with signer for write operations
        const contractWithSigner = contract.connect(adminSigner) as Contract;

        //  Call transferTokensPayNative
        const tx = await contractWithSigner.transferTokensPayNative(
            chainId[exchangeType],
            receiver,
            sourceTokenAddress,
            amount
        );
        await tx.wait();

        const tokenType = exchangeType === "POLYGON_TO_ETH" ? "ETH" : "POLYGON";
        await saveWalletTransaction({
            walletAddress: receiver,
            tokenType,
            amount,
            transactionHash: tx.hash,
        });
        console.log("Exchange successful:", tx.hash);

        return tx.hash;
    } catch (error) {
        console.error("Exchange failed:", error);
        return null;
    }
}

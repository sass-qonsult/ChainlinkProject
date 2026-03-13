import { Request, Response } from "express";
import { WalletTransaction } from "../models/WalletTransaction.js";
import { ethers } from "ethers";

export const saveWalletTransaction = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      walletAddress,
      tokenType,
      amount,
      transactionHash,
    }: {
      walletAddress: string;
      tokenType: "ETH" | "BNB" | "POLYGON";
      amount: string;
      transactionHash: string;
    } = req.body;

    // Validate wallet address
    if (!ethers.isAddress(walletAddress)) {
      res.status(400).json({
        error: "Invalid wallet address",
      });
      return;
    }

    // Validate transaction hash
    if (!transactionHash.startsWith("0x") || transactionHash.length !== 66) {
      res.status(400).json({
        error: "Invalid transaction hash",
      });
      return;
    }

    // Validate token type
    if (!["ETH", "BNB", "POLYGON"].includes(tokenType)) {
      res.status(400).json({
        error: "Invalid token type",
      });
      return;
    }

    // Check if transaction already exists
    const existingTransaction = await WalletTransaction.findOne({
      transactionHash,
    });

    if (existingTransaction) {
      res.status(409).json({
        error: "Transaction already recorded",
        data: existingTransaction,
      });
      return;
    }

    // Create new transaction record
    const transaction = new WalletTransaction({
      walletAddress: walletAddress.toLowerCase(),
      tokenType,
      amount,
      transactionHash,
      status: "completed",
    });

    await transaction.save();

    res.status(201).json({
      message: "Wallet transaction recorded successfully",
      data: transaction,
    });
  } catch (error) {
    console.error("Error saving wallet transaction:", error);
    res.status(500).json({
      error: "Failed to save wallet transaction",
    });
  }
};

export const getWalletTransactions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { walletAddress } = req.params;

    if (!ethers.isAddress(walletAddress)) {
      res.status(400).json({
        error: "Invalid wallet address",
      });
      return;
    }

    const transactions = await WalletTransaction.find({
      walletAddress: walletAddress.toLowerCase(),
    }).sort({ createdAt: -1 });

    res.status(200).json({
      walletAddress,
      transactions,
    });
  } catch (error) {
    console.error("Error fetching wallet transactions:", error);
    res.status(500).json({
      error: "Failed to fetch wallet transactions",
    });
  }
};

export const getAllTransactions = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const uniqueWalletAddresses = await WalletTransaction.distinct(
      "walletAddress"
    );

    res.status(200).json({
      totalUniqueWallets: uniqueWalletAddresses.length,
      walletAddresses: uniqueWalletAddresses,
    });
  } catch (error) {
    console.error("Error fetching all transactions:", error);
    res.status(500).json({
      error: "Failed to fetch transactions",
    });
  }
};


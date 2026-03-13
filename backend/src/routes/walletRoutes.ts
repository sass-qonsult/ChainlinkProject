import { Router } from "express";
import {
  saveWalletTransaction,
  getWalletTransactions,
  getAllTransactions,
} from "../controllers/walletController.js";

const router = Router();

// Save a wallet transaction
router.post("/transactions", saveWalletTransaction);

// Get transactions for a specific wallet
router.get("/transactions/:walletAddress", getWalletTransactions);

// Get all transactions
router.get("/transactions", getAllTransactions);

export default router;

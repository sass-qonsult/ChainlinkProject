import mongoose, { Schema, Document } from "mongoose";

export interface IWalletTransaction extends Document {
  walletAddress: string;
  tokenType: "ETH" | "BNB" | "POLYGON";
  amount: string;
  transactionHash: string;
  timestamp: Date;
  status: "pending" | "completed" | "failed";
}

const walletTransactionSchema = new Schema<IWalletTransaction>(
  {
    walletAddress: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
    },
    tokenType: {
      type: String,
      enum: ["ETH", "BNB", "POLYGON"],
      required: true,
    },
    amount: {
      type: String,
      required: true,
    },
    transactionHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "completed",
    },
  },
  {
    timestamps: true,
  }
);

export const WalletTransaction = mongoose.model<IWalletTransaction>(
  "WalletTransaction",
  walletTransactionSchema
);

# Backend API Setup Guide

## Overview
This is a Node.js + Express backend with MongoDB that handles wallet transaction recording for Chainlink token transfers.

## Prerequisites
- Node.js >= 16
- MongoDB >= 4.0 (local or cloud)
- npm

## Installation

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Setup environment variables:**
Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=
NODE_ENV=development
```

**For MongoDB Atlas (Cloud):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chainlink?retryWrites=true&w=majority
```

## Running the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production build:**
```bash
npm run build
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### 1. Save Wallet Transaction
**POST** `/api/wallets/transactions`

Request body:
```json
{
  "walletAddress": "0x1234567890123456789012345678901234567890",
  "tokenType": "ETH",
  "amount": "100",
  "transactionHash": "0x1234567890123456789012345678901234567890123456789012345678901234"
}
```

Response (201 Created):
```json
{
  "message": "Wallet transaction recorded successfully",
  "data": {
    "_id": "...",
    "walletAddress": "0x...",
    "tokenType": "ETH",
    "amount": "100",
    "transactionHash": "0x...",
    "status": "completed",
    "createdAt": "2026-03-05T...",
    "updatedAt": "2026-03-05T..."
  }
}
```

### 2. Get Transactions for a Wallet
**GET** `/api/wallets/transactions/:walletAddress`

Response (200 OK):
```json
{
  "walletAddress": "0x...",
  "transactions": [...]
}
```

### 3. Get All Transactions
**GET** `/api/wallets/transactions`

Response (200 OK):
```json
{
  "total": 42,
  "transactions": [...]
}
```

### 4. Health Check
**GET** `/health`

Response (200 OK):
```json
{
  "status": "OK",
  "timestamp": "2026-03-05T..."
}
```

## Frontend Integration

### 1. Update Frontend `.env`
Add to `chainlink/.env`:
```env
VITE_BACKEND_URL=http://localhost:5000
```

### 2. How it Works
When a user receives tokens via `transferTokenFromAdminToUser()`:
1. Transaction is processed on-chain
2. Automatically sends wallet address to backend
3. Backend stores it in MongoDB
4. If backend fails, token transfer still completes (non-blocking)

## Database Schema

**WalletTransaction Collection:**
```javascript
{
  walletAddress: String (indexed, lowercased),
  tokenType: String ("ETH", "BNB", or "POLYGON"),
  amount: String,
  transactionHash: String (unique, indexed),
  status: String ("pending", "completed", "failed"),
  createdAt: Date,
  updatedAt: Date
}
```

## MongoDB Setup (Local)

### Windows
1. Download: https://www.mongodb.com/try/download/community
2. Run installer
3. Start MongoDB service:
```bash
net start MongoDB
```

4. Verify connection:
```bash
mongosh
```

## MongoDB Setup (Atlas Cloud)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Use in `.env`:
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/chainlink
```

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running locally or check atlas connection string
- Check `MONGODB_URI` in `.env`

**CORS Error:**
- Backend has CORS enabled by default
- If still issues, check frontend `.env` has correct `VITE_BACKEND_URL`

**Transaction Not Saving:**
- Check backend console logs
- Verify wallet address is valid (starts with 0x)
- Verify transaction hash format (0x + 64 hex chars)

## Development Notes

- All wallet addresses are stored in lowercase for consistency
- Transaction hashes are unique (prevents duplicates)
- Failed blockchain transactions won't save to DB
- Backend failures don't block token transfers


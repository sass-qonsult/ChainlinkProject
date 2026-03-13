# Welcome to your Chainlink project

## Project info
This project demonstrates the integration of two powerful features provided by **Chainlink** within a web application. The goal of the platform is to showcase how decentralized oracle services and cross-chain interoperability can be implemented in real-world decentralized applications.

The application connects blockchain smart contracts with external data sources and enables secure token transfers across different blockchain networks.

## Flowchart

https://app.diagrams.net/#G1AaHVc3SJu3VrI5M3lXE9DIqbl7tSQMd0#%7B%22pageId%22%3A%22IB6-KNrgou8wNPNp7VZp%22%7D

## Features

### 1. Token Price Retrieval Using Chainlink Price Feeds

The platform integrates **Chainlink Price Feeds** to retrieve real-time token prices directly from a smart contract.

- The smart contract consumes price data provided by Chainlink oracles.
- The website interacts with the deployed contract to fetch the latest token price.
- This ensures the price data is decentralized, tamper-resistant, and reliable.

**Workflow:**

1. Chainlink oracle aggregates price data from multiple off-chain sources.
2. The data is delivered to the deployed smart contract via Chainlink Price Feed.
3. The website reads the price from the smart contract and displays it to users.

---

### 2. Cross-Chain ERC20 Token Transfer Using Chainlink

The project also demonstrates **cross-chain token transfers** using Chainlink interoperability solutions.

- ERC20 tokens can be transferred from **Polygon** to **Ethereum**.
- Chainlink infrastructure enables secure messaging and token movement between the two networks.

**Workflow:**

1. A user initiates a token transfer on the website.
2. The transaction interacts with a smart contract deployed on Polygon.
3. Chainlink handles the cross-chain communication.
4. The tokens are minted/unlocked on the Ethereum network for the recipient.

This approach allows decentralized applications to operate seamlessly across multiple blockchains.

---

## Technologies Used

- Solidity Smart Contracts  
- Chainlink Oracle Network  
- ERC20 Token Standard  
- Polygon Network  
- Ethereum Network  
- Web3 Integration for frontend interaction


**Use Chainlink**

Simply visit the [Chainlink Project](https://Chainlink.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Chainlink will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Chainlink.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone git@github.com:sass-qonsult/ChainlinkProject.git

# Step 2: Navigate to the project directory.
cd ChainlinkProject

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Environment setup for transfer logging

To store user wallet addresses in your database after token transfers, add this variable to your `.env` file:

- `VITE_TRANSFER_LOG_API_URL` — backend API endpoint that accepts a `POST` request with transfer data (`tokenType`, `walletAddress`, `amount`, `txHash`, `createdAt`).

## How can I deploy this project?

Simply open [Chainlink](https://Chainlink.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Chainlink project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.Chainlink.dev/features/custom-domain#custom-domain)

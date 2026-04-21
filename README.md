# StellarStaking Protocol 🚀

[![CI/CD Status](https://img.shields.io/badge/CI%2FCD-passing-brightgreen)](https://github.com/JerryIdoko/stellar-green-challenge/actions)
[![Live Demo](https://img.shields.io/badge/Demo-Vercel-blue)](https://stellar-green-staking.vercel.app)

A high-performance, mobile-responsive Soroban dApp built for the Level 4 Stellar Green Challenge. This protocol allows users to stake XLM or testnet USDC and earn pro-rata rewards in a custom **STR** Reward Token via automated inter-contract calls.

## 📱 Mobile-Responsive View
![Mobile Responsive View](https://via.placeholder.com/800x400?text=Mobile+Dashboard+View)
*Glassmorphism UI designed for visual excellence.*

## 🏗 Architecture & Inter-Contract Flow

The protocol leverages Soroban's inter-contract invocation capabilities to decouple staking logic from token minting.

```mermaid
sequenceDiagram
    participant User
    participant SC as Staking Contract
    participant RT as Reward Token
    participant SDK as Stellar SDK

    Note over User, SDK: Staking Phase
    User->>SDK: call deposit(amount)
    SDK->>SC: Invoke deposit
    SC->>SC: Transfer XLM to Escrow
    SC->>SC: Record Deposit

    Note over User, SDK: Rewards Phase
    User->>SDK: call unstake()
    SDK->>SC: Invoke unstake
    SC->>SC: Calculate 10% Reward
    SC->>RT: Cross-Contract Call: mint(user, reward)
    RT->>RT: Update PTR Balance
    SC->>SC: Transfer XLM back to User
```

## 🔗 Deployment Details

| Component | Testnet Address |
|-----------|-----------------|
| **Staking Contract** | `CC...PLACEHOLDER_STAKING_ID` |
| **Reward Token** | `CC...PLACEHOLDER_REWARD_ID` |

**Verification Transaction Hash:**  
`0x...PLACEHOLDER_TRANSACTION_HASH_SHOWING_INTER_CONTRACT_CALL`

## 🛠 Features
- **Smart Staking**: Automated collateral handling and reward calculation.
- **Inter-Contract Minting**: Secure cross-contract calls using Soroban's host functions.
- **Real-Time Activity Feed**: Live event streaming via Soroban RPC `getEvents`.
- **Mobile-First UI**: Responsive design with Tailwind CSS and Glassmorphism.
- **StellarWalletsKit**: Seamless multi-wallet support (Freighter, xBull, Albedo).

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- Rust & Soroban CLI
- Stellar Quest / Testnet Account

### 1. Setup Smart Contracts
```bash
# Install dependencies
cargo fetch

# Build contracts
stellar contract build

# Run tests
cargo test
```

### 2. Setup Frontend
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

### 3. CI/CD Local Execution
The project uses GitHub Actions for continuous integration. You can simulate this locally using [act](https://github.com/nektos/act):
```bash
act push
```

## 📄 License
MIT License - Created for the Stellar Advanced Agentic Coding Challenge.

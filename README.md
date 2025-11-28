# README.md

## 1. Project Title

**CharityDonor – Decentralized Donation Pool on Flare**

---

## 2. Contract Address

- **Network:** Flare Coston2 Testnet  
- **Contract Address:** `0xFD7389bEcb75911603E8249649c5C876900d4dEa`  
- **Block Explorer:** https://coston2-explorer.flare.network/address/0xFD7389bEcb75911603E8249649c5C876900d4dEa

---

## 3. Description

CharityDonor is a simple, beginner-friendly decentralized donation contract deployed on the Flare Coston2 testnet. It allows anyone to donate FLR (or the native token on Coston2) into a shared on-chain charity pool, while the contract owner is responsible for distributing the collected funds to one or more charity addresses.

The core design goals of CharityDonor are:

- **Simplicity:** The contract does not require any parameters during deployment. The deployer becomes the owner automatically.
- **Transparency:** All donations and withdrawals are recorded on-chain and can be inspected via events and public view functions.
- **Beginner-Friendly Integration:** A minimal React + wagmi + viem integration demonstrates how to read contract state and perform write transactions (donations and withdrawals) from a wallet-connected UI.

This repository includes:

- The **contract ABI and address configuration** (`lib/contract.ts`)
- A **React hook** to interact with the contract (`hooks/useContract.ts`)
- A **sample UI component** that shows balance, personal donation stats, and allows donations and owner withdrawals (`components/sample.tsx`)
- This **README** documenting the purpose, behavior, and integration details of the project

---

## 4. Features

### 4.1 Smart Contract Features

- **Owner-based Access Control**
  - The account that deploys the contract becomes the owner.
  - Only the owner can perform withdrawals to charity addresses.

- **Donations**
  - Anyone can call `donate()` and send FLR to the contract.
  - The contract ensures that a non-zero amount of value is sent when donating.
  - Each donation emits a `Donated(address donor, uint256 amount)` event.

- **Per-User Donation Tracking**
  - The contract maintains a `mapping(address => uint256)` of total donations per address.
  - Users can query their cumulative donations via `getMyDonations()`.

- **Global Donation State**
  - `totalDonations` tracks the total donated amount across all donors.
  - `getContractBalance()` exposes how much FLR is currently held by the contract.

- **Charity Withdrawals**
  - The owner can call `withdrawToCharity(address payable _charity, uint256 _amount)` to send funds from the contract to any charity address.
  - Each withdrawal emits a `Withdrawn(address to, uint256 amount)` event.
  - On-chain checks ensure the contract has enough balance for the requested withdrawal.

### 4.2 Frontend / Integration Features

- **Wallet Gating**
  - The UI requires the user to connect a wallet before interacting with the contract.
  - If the wallet is not connected, the interface shows a dedicated message instead of the interaction controls.

- **React Hook (`useWillContract`)**
  - Provides a single, high-level interface for the dApp to interact with the CharityDonor contract:
    - Reads:
      - `contractBalance` – current contract balance in FLR (formatted)
      - `myDonations` – total donations from the connected address (formatted)
      - `totalDonations` – global total donations (formatted)
      - `isOwner` – whether the connected wallet is the contract owner
    - Actions:
      - `donate(amount: string)` – send a specified amount of FLR to the contract
      - `withdrawToCharity(charity: string, amount: string)` – owner-only withdrawal
    - State:
      - `isLoading`, `isPending`, `isConfirming`, `isConfirmed`, `hash`, and `error` for transaction lifecycle management

- **Sample UI (`SampleIntregation` component)**
  - Shows:
    - Contract balance
    - Total donations
    - Amount donated by the connected user
  - Provides:
    - Donation form (amount input and donate button)
    - Conditional “Withdraw to Charity” section that only appears for the owner
  - Handles:
    - Input validation (e.g., valid Ethereum-style addresses for charity withdrawals)
    - Disabled buttons during pending or confirming transactions
    - Transaction hash display and confirmation status
    - Error display when something goes wrong with a transaction

---

## 5. How It Solves

### 5.1 Problem Statement

Traditional donation systems often rely on centralized platforms or intermediaries to collect and distribute funds. This can introduce several issues:

- **Lack of Transparency:** Donors may not be able to verify how much was collected or where the funds went.
- **Trust Requirements:** Donors must trust the platform or organization handling the funds.
- **Limited Programmability:** Automating contributions, tracking, and reporting typically requires custom backend infrastructure.

For developers and learners, building a fully-fledged on-chain donation system can feel complex, given the many moving parts: smart contracts, wallets, RPCs, and UI integration.

### 5.2 How CharityDonor Provides a Solution

CharityDonor focuses on a minimal yet complete flow that addresses these issues in a simple, educational way:

1. **On-Chain, Verifiable Donations**
   - All donations are executed via a smart contract on the Flare Coston2 testnet.
   - The contract’s state (balances, total donations, owner) and events (`Donated`, `Withdrawn`) are fully transparent and verifiable via the block explorer.
   - Donors can see exactly how much has been collected and how much they personally contributed.

2. **Simple Ownership and Distribution Model**
   - The deployer is automatically the owner, eliminating the need for complex role setup.
   - The owner is responsible for manually choosing the charity addresses and withdrawal amounts.
   - This reflects many real-world charity operations where a responsible party manages disbursements.

3. **Beginner-Friendly Architecture**
   - No constructor parameters are required during deployment, keeping deployment trivial.
   - Only a handful of functions are exposed:
     - `donate()`
     - `getMyDonations()`
     - `getContractBalance()`
     - `totalDonations()`
     - `withdrawToCharity(...)`
   - This low surface area makes it ideal for learners to understand read/write interactions without being overwhelmed.

4. **Clear Developer Integration Pattern**
   - The `useWillContract` hook abstracts away the details of viem/wagmi calls.
   - React developers can focus on building UX with a simple data/actions/state interface.
   - Patterns demonstrated:
     - Reading contract data with `useReadContract`
     - Writing transactions with `useWriteContract`
     - Handling transaction receipts with `useWaitForTransactionReceipt`
     - Managing UI states and error handling around blockchain operations

5. **Use Cases and Benefits**

   - **For Donors**
     - Contribute FLR on-chain in a few clicks.
     - Track how much they have donated over time.
     - See total impact via the global donation counter and contract balance.

   - **For Charity Organizers / Owners**
     - Use a transparent, auditable on-chain contract as a donation pool.
     - Manually withdraw funds to official charity addresses when appropriate.
     - Provide a public link (block explorer + frontend) to showcase transparency.

   - **For Learners and Developers**
     - Study and extend a minimal Solidity contract in a real deployment environment.
     - Learn how to wire up wagmi/viem with a concrete, practical use case.
     - Use this project as a starting point to add:
       - Multiple predefined charities
       - Donation goals and milestones
       - Per-charity donation tracking
       - Governance or community voting on where to send funds

---

By combining a simple on-chain donation contract with a clean frontend integration, CharityDonor demonstrates how decentralized applications can make financial flows more transparent and auditable, while still being approachable for beginners who are just starting with Solidity, wagmi, and Web3 UI development.



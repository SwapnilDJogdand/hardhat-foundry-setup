# ⚒️ Hardhat + Foundry Mix

One repo, best of both worlds —
**Hardhat** handles deployment (local + Sepolia), **Foundry** handles testing (unit + fuzz + invariant).

---

## 📁 Structure

```
hardhat-foundry-mix/
├── src/
│   └── MyToken.sol              # ERC20 — mint, burn, OZ Ownable
├── test/
│   ├── hardhat/
│   │   └── MyToken.test.js      # Mocha/Chai — integration + event tests
│   └── foundry/
│       └── MyToken.t.sol        # Forge — unit + fuzz + invariant tests
├── script/
│   └── deploy.js                # Deploy local or Sepolia + auto-verify
├── lib/                         # Forge dependencies (git submodules)
│   ├── forge-std/
│   └── openzeppelin-contracts/
├── hardhat.config.js            # Networks, gas reporter, paths
├── foundry.toml                 # Solc version, fuzz runs, rpc endpoints
├── Makefile                     # Shortcut commands (Linux/Mac)
├── .env.example                 # Env var template — copy to .env
└── .gitignore
```

---

## ⚡ Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Foundry](https://getfoundry.sh/) — `curl -L https://foundry.paradigm.xyz | bash && foundryup`

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/hardhat-foundry-mix.git
cd hardhat-foundry-mix

# Node deps
npm install

# Forge libs
forge install OpenZeppelin/openzeppelin-contracts
forge install foundry-rs/forge-std
```

> **Linux/Mac only:** `make install` does all three steps at once

### 2. Set up environment

```bash
cp .env.example .env
```

For **local testing only** — leave `.env` empty, no keys needed.
For **Sepolia deploy** — fill in `PRIVATE_KEY` and `SEPOLIA_RPC_URL`.

---

## 🧪 Testing

### Foundry — fast, fuzz + invariant

```bash
forge test -vv                 # run all tests with pass/fail + logs
forge test -vvv                # + full stack traces on failure
forge test --gas-report        # per-function gas breakdown
forge test --watch             # re-run on every file save
```

### Hardhat — integration, event + revert assertions

```bash
npx hardhat test
```

### Both at once

```bash
# Linux/Mac
make test-all

# Windows
npx hardhat test && forge test -vv
```

---

## 🚀 Deployment

### Local Hardhat node

**Terminal 1** — start the node:
```bash
npx hardhat node
```

**Terminal 2** — deploy:
```bash
npx hardhat run script/deploy.js --network localhost
```

The deploy script prints the contract address, initial supply, and owner. ✅

### Sepolia testnet

Make sure `.env` has `PRIVATE_KEY` and `SEPOLIA_RPC_URL`, then:

```bash
npx hardhat run script/deploy.js --network sepolia
```

If `ETHERSCAN_API_KEY` is set, the script auto-verifies after 5 block confirmations.

---

## 📊 Coverage & Gas

| What | Command |
|------|---------|
| Hardhat coverage | `npx hardhat coverage` |
| Foundry coverage (LCOV) | `forge coverage --report lcov` |
| Hardhat gas report | `npx hardhat test` → `hardhat-gas-report.txt` |
| Foundry gas report | `forge test --gas-report` → `foundry-gas-report.txt` |

> Linux/Mac shortcuts: `make coverage-hardhat`, `make coverage-foundry`, `make gas-foundry`

---

## 🔑 Environment Variables

| Variable | Required for | Description |
|----------|-------------|-------------|
| `PRIVATE_KEY` | Sepolia deploy | Deployer wallet private key (with `0x`) |
| `SEPOLIA_RPC_URL` | Sepolia deploy | Alchemy / Infura RPC endpoint |
| `ETHERSCAN_API_KEY` | Auto-verify | Etherscan API key |

> **Local node needs none of these** — Hardhat uses its own pre-funded accounts automatically.

---

## 🛠️ Windows note

`make` commands require [GnuWin32](https://gnuwin32.sourceforge.net/packages/make.htm) or WSL.
All equivalent raw commands are listed above — the Makefile is just a shortcut layer.
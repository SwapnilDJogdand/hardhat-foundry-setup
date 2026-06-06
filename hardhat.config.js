require("@nomicfoundation/hardhat-toolbox");
require("hardhat-gas-reporter");
require("solidity-coverage");
require("dotenv").config();

// Hardhat's default Account #0 — pre-funded on local node, safe to hardcode
const HARDHAT_DEFAULT_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

function normalizePrivateKey(key) {
  if (!key) return HARDHAT_DEFAULT_KEY;
  // allow bare 64-hex or 0x-prefixed 64-hex
  const bare = key.startsWith("0x") ? key.slice(2) : key;
  if (/^[0-9a-fA-F]{64}$/.test(bare)) {
    return '0x' + bare;
  }
  console.warn("WARNING: Invalid PRIVATE_KEY in .env; using Hardhat default key instead.\nPlease set PRIVATE_KEY to a 32-byte hex key (0x + 64 hex chars) in your .env file.");
  return HARDHAT_DEFAULT_KEY;
}

const PRIVATE_KEY = normalizePrivateKey(process.env.PRIVATE_KEY);
const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || "";

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },

  paths: {
    sources:   "./src",
    tests:     "./test/hardhat",
    scripts:   "./script",
    cache:     "./cache",
    artifacts: "./artifacts",
  },

  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      accounts: [HARDHAT_DEFAULT_KEY],
    },
    sepolia: {
      url: SEPOLIA_RPC_URL,
      accounts: [PRIVATE_KEY],
      chainId: 11155111,
    },
  },

  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
  },

  gasReporter: {
    enabled: true,
    currency: "USD",
    gasPrice: 20,
    outputFile: "hardhat-gas-report.txt",
    noColors: true,
  },
};
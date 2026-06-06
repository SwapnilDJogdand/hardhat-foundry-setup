# ─────────────────────────────────────────────────────────────────────────────
# Hardhat + Foundry Mix — Makefile
# Usage: make <target>
# ─────────────────────────────────────────────────────────────────────────────

-include .env
export

# ── Setup ─────────────────────────────────────────────────────────────────────

install:
	npm install
	forge install OpenZeppelin/openzeppelin-contracts --no-commit
	forge install foundry-rs/forge-std --no-commit

# ── Compile ───────────────────────────────────────────────────────────────────

compile:
	npx hardhat compile

build:
	forge build

# ── Test ──────────────────────────────────────────────────────────────────────

test-hardhat:
	npx hardhat test

test-foundry:
	forge test -vv

test-all: test-hardhat test-foundry

# ── Coverage ──────────────────────────────────────────────────────────────────

coverage-hardhat:
	npx hardhat coverage

coverage-foundry:
	forge coverage --report lcov
	genhtml lcov.info -o coverage

# ── Gas ───────────────────────────────────────────────────────────────────────

gas-hardhat:
	npx hardhat test

gas-foundry:
	forge test --gas-report > foundry-gas-report.txt
	@echo "Report saved to foundry-gas-report.txt"

# ── Local node ────────────────────────────────────────────────────────────────

node:
	npx hardhat node

# ── Deploy ────────────────────────────────────────────────────────────────────

deploy-local:
	npx hardhat run script/deploy.js --network localhost

deploy-sepolia:
	npx hardhat run script/deploy.js --network sepolia

# ── Clean ─────────────────────────────────────────────────────────────────────

clean:
	npx hardhat clean
	forge clean
	rm -rf coverage lcov.info

.PHONY: install compile build test-hardhat test-foundry test-all \
        coverage-hardhat coverage-foundry gas-hardhat gas-foundry \
        node deploy-local deploy-sepolia clean

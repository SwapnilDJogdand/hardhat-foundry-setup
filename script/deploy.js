const { ethers, network } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("=".repeat(50));
  console.log(`Network   : ${network.name}`);
  console.log(`Deployer  : ${deployer.address}`);
  console.log(
    `Balance   : ${ethers.formatEther(
      await ethers.provider.getBalance(deployer.address)
    )} ETH`
  );
  console.log("=".repeat(50));

  // ── Deploy MyToken ──────────────────────────────────────────────────────
  const MyToken = await ethers.getContractFactory("MyToken");
  const token = await MyToken.deploy();
  await token.waitForDeployment();

  const address = await token.getAddress();
  console.log("\n✅  MyToken deployed to:", address);
  console.log(
    "    Initial supply    :",
    ethers.formatEther(await token.totalSupply()),
    "MTK"
  );
  console.log("    Owner             :", await token.owner());

  // ── Verify on Etherscan (only on real networks) ─────────────────────────
  if (network.name !== "hardhat" && network.name !== "localhost") {
    console.log("\n⏳  Waiting for block confirmations before verifying...");
    // wait a few blocks so Etherscan indexes the contract
    const deployTx = token.deploymentTransaction();
    await deployTx.wait(5);

    try {
      const { run } = require("hardhat");
      await run("verify:verify", {
        address,
        constructorArguments: [],
      });
      console.log("✅  Verified on Etherscan!");
    } catch (e) {
      // Already verified or API key missing — not fatal
      console.log("⚠️  Etherscan verify skipped:", e.message);
    }
  }

  console.log("\n🎉  Done!\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

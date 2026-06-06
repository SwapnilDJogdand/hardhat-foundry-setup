const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("MyToken (Hardhat)", function () {
  async function deployFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    const MyToken = await ethers.getContractFactory("MyToken");
    const token = await MyToken.deploy();
    await token.waitForDeployment();
    return { token, owner, alice, bob };
  }

  // ── Deployment ────────────────────────────────────────────────────────────

  describe("Deployment", function () {
    it("sets the correct owner", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      expect(await token.owner()).to.equal(owner.address);
    });

    it("mints 100k tokens to deployer", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      const expected = ethers.parseEther("100000");
      expect(await token.balanceOf(owner.address)).to.equal(expected);
    });

    it("has correct name and symbol", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.name()).to.equal("MyToken");
      expect(await token.symbol()).to.equal("MTK");
    });
  });

  // ── mint() ────────────────────────────────────────────────────────────────

  describe("mint()", function () {
    it("owner can mint to any address", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      await token.mint(alice.address, ethers.parseEther("500"));
      expect(await token.balanceOf(alice.address)).to.equal(
        ethers.parseEther("500")
      );
    });

    it("reverts if non-owner tries to mint", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      await expect(
        token.connect(alice).mint(alice.address, ethers.parseEther("1"))
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });

    it("reverts when exceeding MAX_SUPPLY", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      const overLimit = ethers.parseEther("1000001");
      await expect(
        token.mint(alice.address, overLimit)
      ).to.be.revertedWithCustomError(token, "ExceedsMaxSupply");
    });

    it("emits TokensMinted event", async function () {
      const { token, alice } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("100");
      await expect(token.mint(alice.address, amount))
        .to.emit(token, "TokensMinted")
        .withArgs(alice.address, amount);
    });
  });

  // ── burn() ────────────────────────────────────────────────────────────────

  describe("burn()", function () {
    it("reduces caller balance", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      const before = await token.balanceOf(owner.address);
      const burnAmt = ethers.parseEther("1000");
      await token.burn(burnAmt);
      expect(await token.balanceOf(owner.address)).to.equal(before - burnAmt);
    });

    it("emits TokensBurned event", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("500");
      await expect(token.burn(amount))
        .to.emit(token, "TokensBurned")
        .withArgs(owner.address, amount);
    });
  });
});

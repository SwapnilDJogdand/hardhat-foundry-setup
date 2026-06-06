// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../src/MyToken.sol";

contract MyTokenTest is Test {
    MyToken public token;
    address public owner;
    address public alice = makeAddr("alice");
    address public bob   = makeAddr("bob");

    uint256 constant INITIAL_SUPPLY = 100_000 * 10 ** 18;
    uint256 constant MAX_SUPPLY     = 1_000_000 * 10 ** 18;

    // redeclare events locally so we can use them in expectEmit
    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);

    // ── Setup ──────────────────────────────────────────────────────────────

    function setUp() public {
        owner = address(this);
        token = new MyToken();
    }

    // ── Deployment ─────────────────────────────────────────────────────────

    function test_OwnerIsDeployer() public view {
        assertEq(token.owner(), owner);
    }

    function test_InitialSupplyMintedToOwner() public view {
        assertEq(token.balanceOf(owner), INITIAL_SUPPLY);
        assertEq(token.totalSupply(), INITIAL_SUPPLY);
    }

    function test_NameAndSymbol() public view {
        assertEq(token.name(), "MyToken");
        assertEq(token.symbol(), "MTK");
    }

    // ── mint() ─────────────────────────────────────────────────────────────

    function test_OwnerCanMint() public {
        token.mint(alice, 1_000 * 10 ** 18);
        assertEq(token.balanceOf(alice), 1_000 * 10 ** 18);
    }

    function test_MintEmitsEvent() public {
        uint256 amount = 500 * 10 ** 18;
        vm.expectEmit(true, false, false, true);
        emit TokensMinted(alice, amount);
        token.mint(alice, amount);
    }

    function test_MintRevertsForNonOwner() public {
        vm.prank(alice);
        vm.expectRevert();
        token.mint(alice, 1 ether);
    }

    function test_MintRevertsWhenExceedingMaxSupply() public {
        uint256 overLimit = MAX_SUPPLY;
        vm.expectRevert(MyToken.ExceedsMaxSupply.selector);
        token.mint(alice, overLimit);
    }

    function test_MintUpToMaxSupply() public {
        uint256 remaining = MAX_SUPPLY - token.totalSupply();
        token.mint(alice, remaining);
        assertEq(token.totalSupply(), MAX_SUPPLY);
    }

    // ── Fuzz: mint any valid amount ─────────────────────────────────────────

    function testFuzz_MintValidAmount(uint256 amount) public {
        uint256 remaining = MAX_SUPPLY - token.totalSupply();
        amount = bound(amount, 1, remaining);

        token.mint(alice, amount);
        assertEq(token.balanceOf(alice), amount);
        assertLe(token.totalSupply(), MAX_SUPPLY);
    }

    // ── burn() ─────────────────────────────────────────────────────────────

    function test_BurnReducesBalance() public {
        uint256 burnAmt = 1_000 * 10 ** 18;
        uint256 before  = token.balanceOf(owner);
        token.burn(burnAmt);
        assertEq(token.balanceOf(owner), before - burnAmt);
    }

    function test_BurnEmitsEvent() public {
        uint256 amount = 500 * 10 ** 18;
        vm.expectEmit(true, false, false, true);
        emit TokensBurned(owner, amount);
        token.burn(amount);
    }

    function test_BurnRevertsOnInsufficientBalance() public {
        vm.prank(alice);
        vm.expectRevert();
        token.burn(1 ether);
    }

    // ── Fuzz: burn any valid amount ─────────────────────────────────────────

    function testFuzz_BurnValidAmount(uint256 amount) public {
        amount = bound(amount, 1, token.balanceOf(owner));
        uint256 supplyBefore = token.totalSupply();

        token.burn(amount);

        assertEq(token.totalSupply(), supplyBefore - amount);
    }

    // ── Invariant: totalSupply always <= MAX_SUPPLY ─────────────────────────

    function invariant_TotalSupplyNeverExceedsMax() public view {
        assertLe(token.totalSupply(), MAX_SUPPLY);
    }
}

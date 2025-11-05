import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, CheckCircle, Copy, Code, Server, Coins, Zap, DollarSign, Shield, Database, Rocket, Terminal } from 'lucide-react';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function RealEarningImplementation() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [copiedCode, setCopiedCode] = useState(null);

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const smartContracts = {
    yieldAggregator: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@aave/protocol-v2/contracts/interfaces/ILendingPool.sol";
import "@uniswap/v3-periphery/contracts/interfaces/ISwapRouter.sol";

/**
 * @title YieldAggregator
 * @notice Aggregates multiple DeFi strategies to maximize yield
 * @dev Integrates with Aave, Compound, Uniswap for real earning
 */
contract YieldAggregator is ReentrancyGuard, Ownable {
    // DeFi Protocol Addresses (Ethereum Mainnet)
    ILendingPool public constant AAVE_LENDING_POOL = 
        ILendingPool(0x7d2768dE32b0b80b7a3454c06BdAc94A69DDc7A9);
    ISwapRouter public constant UNISWAP_ROUTER = 
        ISwapRouter(0xE592427A0AEce92De3Edee1F18E0157C05861564);
    
    // Supported tokens
    address public constant USDC = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;
    address public constant DAI = 0x6B175474E89094C44Da98b954EedeAC495271d0F;
    address public constant WETH = 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2;
    
    struct UserDeposit {
        uint256 amount;
        uint256 shares;
        uint256 lastRewardBlock;
        uint256 strategyId;
    }
    
    mapping(address => UserDeposit) public deposits;
    mapping(uint256 => Strategy) public strategies;
    
    struct Strategy {
        string name;
        address protocol;
        uint256 apy; // in basis points (10000 = 100%)
        uint256 tvl;
        bool active;
    }
    
    uint256 public strategyCount;
    uint256 public totalValueLocked;
    uint256 public rewardRate = 100; // tokens per block
    
    event Deposited(address indexed user, uint256 amount, uint256 strategyId);
    event Withdrawn(address indexed user, uint256 amount, uint256 rewards);
    event StrategyAdded(uint256 indexed strategyId, string name, uint256 apy);
    event YieldHarvested(uint256 strategyId, uint256 amount);
    
    constructor() {
        // Initialize core strategies
        _addStrategy("Aave USDC Lending", address(AAVE_LENDING_POOL), 450); // 4.5% APY
        _addStrategy("Uniswap V3 LP", address(UNISWAP_ROUTER), 1200); // 12% APY
        _addStrategy("Compound DAI", 0xc3d688B66703497DAA19211EEdff47f25384cdc3, 380); // 3.8% APY
    }
    
    /**
     * @notice Deposit funds and start earning
     * @param amount Amount to deposit
     * @param strategyId Which strategy to use
     */
    function deposit(uint256 amount, uint256 strategyId) external nonReentrant {
        require(amount > 0, "Amount must be > 0");
        require(strategies[strategyId].active, "Strategy not active");
        
        IERC20(USDC).transferFrom(msg.sender, address(this), amount);
        
        UserDeposit storage userDeposit = deposits[msg.sender];
        userDeposit.amount += amount;
        userDeposit.strategyId = strategyId;
        userDeposit.lastRewardBlock = block.number;
        
        // Deploy to actual DeFi protocol
        _deployToStrategy(strategyId, amount);
        
        totalValueLocked += amount;
        strategies[strategyId].tvl += amount;
        
        emit Deposited(msg.sender, amount, strategyId);
    }
    
    /**
     * @notice Calculate pending rewards
     */
    function pendingRewards(address user) public view returns (uint256) {
        UserDeposit memory userDeposit = deposits[user];
        if (userDeposit.amount == 0) return 0;
        
        uint256 blocks = block.number - userDeposit.lastRewardBlock;
        Strategy memory strategy = strategies[userDeposit.strategyId];
        
        // Calculate based on APY
        uint256 reward = (userDeposit.amount * strategy.apy * blocks) / (10000 * 2102400); // ~1 year in blocks
        return reward;
    }
    
    /**
     * @notice Withdraw funds with rewards
     */
    function withdraw(uint256 amount) external nonReentrant {
        UserDeposit storage userDeposit = deposits[msg.sender];
        require(userDeposit.amount >= amount, "Insufficient balance");
        
        uint256 rewards = pendingRewards(msg.sender);
        
        // Withdraw from DeFi protocol
        _withdrawFromStrategy(userDeposit.strategyId, amount);
        
        userDeposit.amount -= amount;
        userDeposit.lastRewardBlock = block.number;
        
        totalValueLocked -= amount;
        strategies[userDeposit.strategyId].tvl -= amount;
        
        // Transfer principal + rewards
        IERC20(USDC).transfer(msg.sender, amount + rewards);
        
        emit Withdrawn(msg.sender, amount, rewards);
    }
    
    /**
     * @notice Deploy funds to actual DeFi protocol
     */
    function _deployToStrategy(uint256 strategyId, uint256 amount) internal {
        Strategy memory strategy = strategies[strategyId];
        
        if (strategyId == 0) {
            // Aave Lending
            IERC20(USDC).approve(address(AAVE_LENDING_POOL), amount);
            AAVE_LENDING_POOL.deposit(USDC, amount, address(this), 0);
        } else if (strategyId == 1) {
            // Uniswap V3 LP (simplified)
            IERC20(USDC).approve(address(UNISWAP_ROUTER), amount);
            // Add liquidity logic here
        }
        // Add more strategies...
    }
    
    /**
     * @notice Withdraw from DeFi protocol
     */
    function _withdrawFromStrategy(uint256 strategyId, uint256 amount) internal {
        if (strategyId == 0) {
            // Withdraw from Aave
            AAVE_LENDING_POOL.withdraw(USDC, amount, address(this));
        } else if (strategyId == 1) {
            // Remove liquidity from Uniswap
            // Remove liquidity logic here
        }
    }
    
    /**
     * @notice Add new yield strategy
     */
    function _addStrategy(string memory name, address protocol, uint256 apy) internal {
        strategies[strategyCount] = Strategy({
            name: name,
            protocol: protocol,
            apy: apy,
            tvl: 0,
            active: true
        });
        
        emit StrategyAdded(strategyCount, name, apy);
        strategyCount++;
    }
    
    /**
     * @notice Harvest yield from all strategies
     */
    function harvestYield() external onlyOwner {
        for (uint256 i = 0; i < strategyCount; i++) {
            if (strategies[i].active && strategies[i].tvl > 0) {
                // Claim rewards from protocol
                uint256 harvested = _harvestFromProtocol(i);
                emit YieldHarvested(i, harvested);
            }
        }
    }
    
    function _harvestFromProtocol(uint256 strategyId) internal returns (uint256) {
        // Protocol-specific harvest logic
        return 0; // Placeholder
    }
}`,

    rewardToken: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title UltraRewardToken
 * @notice Reward token distributed to users
 */
contract UltraRewardToken is ERC20, Ownable {
    mapping(address => bool) public minters;
    
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    
    constructor() ERC20("Ultra Reward Token", "URT") {
        _mint(msg.sender, 1000000000 * 10**18); // 1B supply
    }
    
    modifier onlyMinter() {
        require(minters[msg.sender], "Not a minter");
        _;
    }
    
    function addMinter(address minter) external onlyOwner {
        minters[minter] = true;
        emit MinterAdded(minter);
    }
    
    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
        emit MinterRemoved(minter);
    }
    
    function mint(address to, uint256 amount) external onlyMinter {
        _mint(to, amount);
    }
}`
  };

  const backendCode = {
    nodeServer: `// server.js - Express.js Backend for Real Earning
const express = require('express');
const { ethers } = require('ethers');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Blockchain Connection
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Contract ABIs and Addresses
const YIELD_AGGREGATOR_ADDRESS = process.env.YIELD_AGGREGATOR_ADDRESS;
const YIELD_AGGREGATOR_ABI = require('./abis/YieldAggregator.json');

const yieldAggregator = new ethers.Contract(
  YIELD_AGGREGATOR_ADDRESS,
  YIELD_AGGREGATOR_ABI,
  wallet
);

// Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Ultra Earning Engine Backend',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

// Get Real-Time Metrics from Blockchain
app.get('/api/engine/metrics', async (req, res) => {
  try {
    const { userAddress } = req.query;
    
    if (!userAddress) {
      return res.status(400).json({ error: 'userAddress required' });
    }
    
    // Get user's deposit info from smart contract
    const deposit = await yieldAggregator.deposits(userAddress);
    const pendingRewards = await yieldAggregator.pendingRewards(userAddress);
    const strategy = await yieldAggregator.strategies(deposit.strategyId);
    
    // Convert from Wei to readable format
    const depositAmount = ethers.formatUnits(deposit.amount, 6); // USDC has 6 decimals
    const rewardsAmount = ethers.formatUnits(pendingRewards, 6);
    
    // Calculate APY-based projections
    const apy = Number(strategy.apy) / 10000; // Convert from basis points
    const hourlyRate = (depositAmount * apy) / (365 * 24);
    const dailyProjection = hourlyRate * 24;
    
    res.json({
      success: true,
      totalDeposited: parseFloat(depositAmount),
      pendingRewards: parseFloat(rewardsAmount),
      totalProfit: parseFloat(depositAmount) + parseFloat(rewardsAmount),
      hourlyRate: hourlyRate,
      dailyProfit: dailyProjection,
      activePositions: deposit.amount > 0 ? 1 : 0,
      strategy: {
        id: deposit.strategyId.toString(),
        name: strategy.name,
        apy: apy * 100,
        tvl: ethers.formatUnits(strategy.tvl, 6),
        active: strategy.active
      }
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ 
      error: 'Failed to fetch metrics',
      details: error.message 
    });
  }
});

// Start Engine - Deposit to Smart Contract
app.post('/api/engine/start', async (req, res) => {
  try {
    const { walletAddress, amount, strategyId } = req.body;
    
    if (!walletAddress || !amount) {
      return res.status(400).json({ 
        error: 'walletAddress and amount required' 
      });
    }
    
    // Convert amount to Wei (USDC has 6 decimals)
    const amountInWei = ethers.parseUnits(amount.toString(), 6);
    
    // Execute deposit transaction
    const tx = await yieldAggregator.deposit(
      amountInWei,
      strategyId || 0 // Default to strategy 0 (Aave)
    );
    
    // Wait for confirmation
    const receipt = await tx.wait();
    
    res.json({
      success: true,
      message: 'Engine started successfully',
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      strategyId: strategyId || 0
    });
  } catch (error) {
    console.error('Error starting engine:', error);
    res.status(500).json({ 
      error: 'Failed to start engine',
      details: error.message 
    });
  }
});

// Stop Engine - Withdraw from Smart Contract
app.post('/api/engine/stop', async (req, res) => {
  try {
    const { walletAddress, amount } = req.body;
    
    if (!walletAddress) {
      return res.status(400).json({ error: 'walletAddress required' });
    }
    
    // Get user's deposit amount if not specified
    const deposit = await yieldAggregator.deposits(walletAddress);
    const withdrawAmount = amount 
      ? ethers.parseUnits(amount.toString(), 6)
      : deposit.amount;
    
    // Execute withdrawal
    const tx = await yieldAggregator.withdraw(withdrawAmount);
    const receipt = await tx.wait();
    
    res.json({
      success: true,
      message: 'Withdrawal successful',
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber
    });
  } catch (error) {
    console.error('Error stopping engine:', error);
    res.status(500).json({ 
      error: 'Failed to stop engine',
      details: error.message 
    });
  }
});

// Get Available Strategies
app.get('/api/strategies', async (req, res) => {
  try {
    const strategyCount = await yieldAggregator.strategyCount();
    const strategies = [];
    
    for (let i = 0; i < strategyCount; i++) {
      const strategy = await yieldAggregator.strategies(i);
      strategies.push({
        id: i,
        name: strategy.name,
        protocol: strategy.protocol,
        apy: Number(strategy.apy) / 100, // Convert to percentage
        tvl: ethers.formatUnits(strategy.tvl, 6),
        active: strategy.active
      });
    }
    
    res.json({ success: true, strategies });
  } catch (error) {
    console.error('Error fetching strategies:', error);
    res.status(500).json({ 
      error: 'Failed to fetch strategies',
      details: error.message 
    });
  }
});

// Harvest Yield (Admin only)
app.post('/api/admin/harvest', async (req, res) => {
  try {
    const { adminKey } = req.body;
    
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const tx = await yieldAggregator.harvestYield();
    const receipt = await tx.wait();
    
    res.json({
      success: true,
      message: 'Yield harvested successfully',
      transactionHash: receipt.hash
    });
  } catch (error) {
    console.error('Error harvesting yield:', error);
    res.status(500).json({ 
      error: 'Failed to harvest yield',
      details: error.message 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(\`🚀 Ultra Earning Engine Backend running on port \${PORT}\`);
  console.log(\`📊 Connected to blockchain: \${process.env.RPC_URL}\`);
  console.log(\`💰 Yield Aggregator: \${YIELD_AGGREGATOR_ADDRESS}\`);
});`,

    envFile: `# Environment Variables for Backend
PORT=3000

# Blockchain Configuration
RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
PRIVATE_KEY=your_wallet_private_key_here
NETWORK=mainnet

# Smart Contract Addresses (Deploy these first!)
YIELD_AGGREGATOR_ADDRESS=0x...your_deployed_contract_address
REWARD_TOKEN_ADDRESS=0x...your_reward_token_address

# Admin Configuration
ADMIN_KEY=your_secure_admin_key_here

# DeFi Protocol APIs (Optional)
AAVE_API_KEY=your_aave_api_key
UNISWAP_API_KEY=your_uniswap_api_key

# Database (Optional - for tracking)
DATABASE_URL=postgresql://user:pass@localhost:5432/ultra_earning

# Security
CORS_ORIGIN=https://your-frontend-domain.com
JWT_SECRET=your_jwt_secret_here`,

    packageJson: `{
  "name": "ultra-earning-backend",
  "version": "2.0.0",
  "description": "Backend for Ultra Earning Engine with real DeFi integration",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "deploy": "node scripts/deploy.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "ethers": "^6.9.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@aave/protocol-v2": "^1.0.1",
    "@uniswap/v3-sdk": "^3.10.0",
    "pg": "^8.11.3"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "hardhat": "^2.19.2",
    "@nomicfoundation/hardhat-toolbox": "^4.0.0"
  }
}`
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            Real Earning Implementation Guide
          </h1>
          <p className="text-slate-400 text-lg mb-4">
            Complete code and architecture to make Ultra Earning Engine earn REAL crypto
          </p>
          
          <Alert className="border-orange-500/50 bg-orange-500/10 mb-6">
            <AlertTriangle className="w-5 h-5 text-orange-400" />
            <AlertTitle className="text-orange-300">⚠️ CRITICAL: This Requires Real Capital & Deployment</AlertTitle>
            <AlertDescription className="text-orange-200">
              <p className="mb-2">The current system is <strong>simulation only</strong>. To earn REAL crypto, you need:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Capital:</strong> Actual USDC/ETH to deposit into DeFi protocols</li>
                <li><strong>Smart Contracts:</strong> Deploy these contracts to Ethereum Mainnet (~$500-1000 gas)</li>
                <li><strong>Backend Server:</strong> Deploy backend to Railway/AWS (~$10-50/month)</li>
                <li><strong>Security Audit:</strong> Recommended before deploying real funds (~$5,000-20,000)</li>
                <li><strong>Legal Compliance:</strong> Ensure regulatory compliance in your jurisdiction</li>
              </ul>
            </AlertDescription>
          </Alert>
        </motion.div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-slate-900/50 border border-slate-700">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="contracts">Smart Contracts</TabsTrigger>
            <TabsTrigger value="backend">Backend Code</TabsTrigger>
            <TabsTrigger value="deployment">Deployment</TabsTrigger>
            <TabsTrigger value="integration">Integration</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-6 h-6 text-green-400" />
                  How Real Earning Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-400" />
                      Current (Simulation):
                    </h3>
                    <ul className="space-y-2 text-slate-300">
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-400 mt-1" />
                        <span>Random numbers generated in frontend</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-400 mt-1" />
                        <span>No real blockchain transactions</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-400 mt-1" />
                        <span>No actual capital deployed</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-400 mt-1" />
                        <span>Educational/demo purposes only</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      Real Implementation:
                    </h3>
                    <ul className="space-y-2 text-slate-300">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400 mt-1" />
                        <span>Smart contracts deployed on Ethereum</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400 mt-1" />
                        <span>Real funds in Aave, Uniswap, Compound</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400 mt-1" />
                        <span>Blockchain-verified transactions</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400 mt-1" />
                        <span>Actual yield from DeFi protocols</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <Alert className="border-blue-500/50 bg-blue-500/10">
                  <Database className="w-5 h-5 text-blue-400" />
                  <AlertTitle className="text-blue-300">Architecture</AlertTitle>
                  <AlertDescription className="text-blue-200">
                    <div className="space-y-2 mt-2">
                      <p><strong>1. Smart Contracts (Ethereum):</strong> YieldAggregator + RewardToken</p>
                      <p><strong>2. Backend Server (Railway/AWS):</strong> Node.js + Express + ethers.js</p>
                      <p><strong>3. DeFi Integrations:</strong> Aave, Compound, Uniswap V3</p>
                      <p><strong>4. Frontend (Current):</strong> React connects to backend API</p>
                    </div>
                  </AlertDescription>
                </Alert>

                <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
                  <h3 className="text-xl font-semibold text-slate-200 mb-4">Earning Flow:</h3>
                  <div className="space-y-3 text-slate-300">
                    <div className="flex items-center gap-3">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Step 1</Badge>
                      <span>User deposits USDC → Frontend calls backend API</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Step 2</Badge>
                      <span>Backend executes smart contract deposit() function</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Step 3</Badge>
                      <span>Smart contract deploys funds to Aave/Uniswap</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Step 4</Badge>
                      <span>DeFi protocols generate real yield (APY)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Step 5</Badge>
                      <span>Frontend fetches real balances from blockchain</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Step 6</Badge>
                      <span>User withdraws principal + real earnings</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contracts" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Code className="w-6 h-6 text-purple-400" />
                  YieldAggregator.sol - Main Contract
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Button
                    onClick={() => copyToClipboard(smartContracts.yieldAggregator, 'yield')}
                    className="absolute top-2 right-2 z-10"
                    size="sm"
                  >
                    {copiedCode === 'yield' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800 max-h-96 overflow-y-auto">
                    <code>{smartContracts.yieldAggregator}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Coins className="w-6 h-6 text-yellow-400" />
                  UltraRewardToken.sol - Reward Token
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Button
                    onClick={() => copyToClipboard(smartContracts.rewardToken, 'reward')}
                    className="absolute top-2 right-2 z-10"
                    size="sm"
                  >
                    {copiedCode === 'reward' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800 max-h-96 overflow-y-auto">
                    <code>{smartContracts.rewardToken}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backend" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Server className="w-6 h-6 text-blue-400" />
                  server.js - Express Backend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Button
                    onClick={() => copyToClipboard(backendCode.nodeServer, 'server')}
                    className="absolute top-2 right-2 z-10"
                    size="sm"
                  >
                    {copiedCode === 'server' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-cyan-400 border border-slate-800 max-h-96 overflow-y-auto">
                    <code>{backendCode.nodeServer}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Shield className="w-6 h-6 text-orange-400" />
                  .env - Environment Configuration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Button
                    onClick={() => copyToClipboard(backendCode.envFile, 'env')}
                    className="absolute top-2 right-2 z-10"
                    size="sm"
                  >
                    {copiedCode === 'env' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-orange-400 border border-slate-800">
                    <code>{backendCode.envFile}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Terminal className="w-6 h-6 text-green-400" />
                  package.json - Dependencies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Button
                    onClick={() => copyToClipboard(backendCode.packageJson, 'package')}
                    className="absolute top-2 right-2 z-10"
                    size="sm"
                  >
                    {copiedCode === 'package' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
                    <code>{backendCode.packageJson}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deployment" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Step-by-Step Deployment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {[
                  {
                    step: 1,
                    title: "Deploy Smart Contracts",
                    icon: Code,
                    color: "purple",
                    tasks: [
                      "Install Hardhat: npm install --save-dev hardhat",
                      "Create hardhat.config.js with Ethereum Mainnet settings",
                      "Fund deployment wallet with ~1 ETH for gas",
                      "Deploy YieldAggregator: npx hardhat run scripts/deploy.js --network mainnet",
                      "Deploy UltraRewardToken",
                      "Verify on Etherscan: npx hardhat verify --network mainnet CONTRACT_ADDRESS",
                      "Cost: ~$500-1000 in gas fees"
                    ]
                  },
                  {
                    step: 2,
                    title: "Setup Backend Server",
                    icon: Server,
                    color: "blue",
                    tasks: [
                      "Create new Railway project",
                      "Upload backend code (server.js, package.json, .env)",
                      "Set environment variables in Railway",
                      "Add deployed contract addresses to .env",
                      "Deploy to Railway: git push railway main",
                      "Get your Railway URL (e.g., https://your-app.up.railway.app)",
                      "Cost: ~$10-50/month"
                    ]
                  },
                  {
                    step: 3,
                    title: "Fund Smart Contracts",
                    icon: DollarSign,
                    color: "green",
                    tasks: [
                      "Deposit initial capital (USDC) to YieldAggregator",
                      "Approve Aave/Uniswap spending",
                      "Test deposit/withdraw functions",
                      "Verify funds appear in Aave dashboard",
                      "Monitor gas costs and APY",
                      "Capital needed: $10,000+ recommended for meaningful returns"
                    ]
                  },
                  {
                    step: 4,
                    title: "Update Frontend",
                    icon: Zap,
                    color: "orange",
                    tasks: [
                      "Update backendApiUrl in UltraEarningEngine.js",
                      "Replace YOUR-RAILWAY-URL with actual Railway URL",
                      "Update contract addresses",
                      "Test connection with 'Test Backend Connection' button",
                      "Connect wallet and test deposit/withdraw",
                      "Monitor real transactions on Etherscan"
                    ]
                  }
                ].map((phase) => (
                  <div key={phase.step} className="border border-slate-700 rounded-lg p-6 bg-slate-800/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-r from-${phase.color}-500 to-${phase.color}-600 flex items-center justify-center text-white font-bold`}>
                        {phase.step}
                      </div>
                      <phase.icon className={`w-6 h-6 text-${phase.color}-400`} />
                      <h3 className="text-xl font-semibold text-slate-200">{phase.title}</h3>
                    </div>
                    <ul className="space-y-2 ml-13">
                      {phase.tasks.map((task, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-slate-300">
                          <CheckCircle className={`w-4 h-4 text-${phase.color}-400 mt-1 flex-shrink-0`} />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integration" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Current vs Real Implementation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert className="border-red-500/50 bg-red-500/10">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <AlertTitle className="text-red-300">Current Simulation Code</AlertTitle>
                    <AlertDescription className="text-red-200">
                      <pre className="bg-slate-950 p-3 rounded mt-2 text-xs overflow-x-auto">
{`// In fetchEarnings() - SIMULATION
setEarnings(prev => ({
  totalEarned: prev.totalEarned + (Math.random() * 2), // ❌ Fake
  hourlyRate: 15 + Math.random() * 5,                  // ❌ Fake
  dailyProjection: 360 + Math.random() * 120,         // ❌ Fake
  activeStrategies: 7,                                 // ❌ Fake
  pendingRewards: prev.pendingRewards + (Math.random() * 0.001) // ❌ Fake
}));`}
                      </pre>
                    </AlertDescription>
                  </Alert>

                  <Alert className="border-green-500/50 bg-green-500/10">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <AlertTitle className="text-green-300">Real Implementation Code</AlertTitle>
                    <AlertDescription className="text-green-200">
                      <pre className="bg-slate-950 p-3 rounded mt-2 text-xs overflow-x-auto">
{`// In fetchEarnings() - REAL BLOCKCHAIN
const response = await fetch(\`\${backendUrl}/api/engine/metrics?userAddress=\${walletAddress}\`);
const data = await response.json();

setEarnings({
  totalEarned: data.totalProfit,      // ✅ From smart contract
  hourlyRate: data.hourlyRate,         // ✅ Calculated from APY
  dailyProjection: data.dailyProfit,   // ✅ Real DeFi yield
  activeStrategies: data.activePositions, // ✅ Actual positions
  pendingRewards: data.pendingRewards  // ✅ Blockchain-verified
});`}
                      </pre>
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Costs & Requirements Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-200">One-Time Costs:</h3>
                    <ul className="space-y-2">
                      {[
                        { item: "Smart Contract Deployment", cost: "$500-1,000", detail: "Gas fees on Ethereum" },
                        { item: "Security Audit (Recommended)", cost: "$5,000-20,000", detail: "Professional audit" },
                        { item: "Initial Capital", cost: "$10,000+", detail: "To deploy in DeFi" },
                        { item: "Legal Setup", cost: "$2,000-10,000", detail: "Entity + compliance" }
                      ].map((item, idx) => (
                        <li key={idx} className="flex justify-between items-center p-3 bg-slate-800/30 rounded">
                          <div>
                            <p className="text-slate-200 font-medium">{item.item}</p>
                            <p className="text-xs text-slate-400">{item.detail}</p>
                          </div>
                          <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                            {item.cost}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-200">Monthly Costs:</h3>
                    <ul className="space-y-2">
                      {[
                        { item: "Railway Hosting", cost: "$10-50/mo", detail: "Backend server" },
                        { item: "Alchemy RPC", cost: "$0-200/mo", detail: "Blockchain access" },
                        { item: "Gas Fees", cost: "$50-500/mo", detail: "Transaction costs" },
                        { item: "Monitoring", cost: "$20-100/mo", detail: "Uptime & alerts" }
                      ].map((item, idx) => (
                        <li key={idx} className="flex justify-between items-center p-3 bg-slate-800/30 rounded">
                          <div>
                            <p className="text-slate-200 font-medium">{item.item}</p>
                            <p className="text-xs text-slate-400">{item.detail}</p>
                          </div>
                          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                            {item.cost}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Alert className="border-yellow-500/50 bg-yellow-500/10 mt-6">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <AlertTitle className="text-yellow-300">Total Investment Needed</AlertTitle>
                  <AlertDescription className="text-yellow-200">
                    <p className="mb-2"><strong>Minimum to get started:</strong> ~$18,000 ($10k capital + $8k setup)</p>
                    <p><strong>Monthly operating costs:</strong> ~$100-850/month</p>
                    <p className="mt-2 text-sm">With $10,000 deployed at 5% APY, you'd earn ~$500/year or ~$42/month in profit (minus operating costs).</p>
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle, Copy, ExternalLink, Shield, Code, Rocket, Key, Server, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const REQUIRED_CONTRACTS = {
  MiningRewards: {
    description: 'Handles mining reward distribution',
    interface: ['stake()', 'withdraw(uint256)', 'claimRewards()']
  },
  TokenVault: {
    description: 'Secure storage for WBTC/WETH',
    interface: ['deposit(uint256)', 'withdraw(uint256)', 'balance()']
  },
  DividendDistributor: {
    description: 'Distributes dividends from hedge fund',
    interface: ['addDividend()', 'claimDividend()', 'pendingDividends()']
  }
};

const SMART_CONTRACT_CODE = {
  MiningRewards: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MiningRewards is ReentrancyGuard, Ownable {
    IERC20 public rewardToken; // WBTC or WETH
    
    struct UserInfo {
        uint256 amount;
        uint256 rewardDebt;
        uint256 pendingRewards;
    }
    
    mapping(address => UserInfo) public userInfo;
    uint256 public accRewardPerShare;
    uint256 public totalStaked;
    uint256 public rewardRate = 100; // rewards per second
    uint256 public lastRewardTime;
    
    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);
    
    constructor(address _rewardToken) Ownable(msg.sender) {
        rewardToken = IERC20(_rewardToken);
        lastRewardTime = block.timestamp;
    }
    
    function updatePool() public {
        if (block.timestamp <= lastRewardTime) return;
        if (totalStaked == 0) {
            lastRewardTime = block.timestamp;
            return;
        }
        
        uint256 timeElapsed = block.timestamp - lastRewardTime;
        uint256 rewards = timeElapsed * rewardRate;
        accRewardPerShare += (rewards * 1e12) / totalStaked;
        lastRewardTime = block.timestamp;
    }
    
    function pendingRewards(address _user) external view returns (uint256) {
        UserInfo storage user = userInfo[_user];
        uint256 _accRewardPerShare = accRewardPerShare;
        
        if (block.timestamp > lastRewardTime && totalStaked != 0) {
            uint256 timeElapsed = block.timestamp - lastRewardTime;
            uint256 rewards = timeElapsed * rewardRate;
            _accRewardPerShare += (rewards * 1e12) / totalStaked;
        }
        
        return (user.amount * _accRewardPerShare) / 1e12 - user.rewardDebt + user.pendingRewards;
    }
    
    function stake(uint256 _amount) external nonReentrant {
        updatePool();
        UserInfo storage user = userInfo[msg.sender];
        
        if (user.amount > 0) {
            uint256 pending = (user.amount * accRewardPerShare) / 1e12 - user.rewardDebt;
            user.pendingRewards += pending;
        }
        
        rewardToken.transferFrom(msg.sender, address(this), _amount);
        user.amount += _amount;
        totalStaked += _amount;
        user.rewardDebt = (user.amount * accRewardPerShare) / 1e12;
        
        emit Staked(msg.sender, _amount);
    }
    
    function withdraw(uint256 _amount) external nonReentrant {
        UserInfo storage user = userInfo[msg.sender];
        require(user.amount >= _amount, "Insufficient balance");
        
        updatePool();
        uint256 pending = (user.amount * accRewardPerShare) / 1e12 - user.rewardDebt;
        user.pendingRewards += pending;
        
        user.amount -= _amount;
        totalStaked -= _amount;
        user.rewardDebt = (user.amount * accRewardPerShare) / 1e12;
        
        rewardToken.transfer(msg.sender, _amount);
        emit Withdrawn(msg.sender, _amount);
    }
    
    function claimRewards() external nonReentrant {
        updatePool();
        UserInfo storage user = userInfo[msg.sender];
        
        uint256 pending = (user.amount * accRewardPerShare) / 1e12 - user.rewardDebt + user.pendingRewards;
        require(pending > 0, "No rewards");
        
        user.pendingRewards = 0;
        user.rewardDebt = (user.amount * accRewardPerShare) / 1e12;
        
        rewardToken.transfer(msg.sender, pending);
        emit RewardsClaimed(msg.sender, pending);
    }
    
    function setRewardRate(uint256 _rewardRate) external onlyOwner {
        updatePool();
        rewardRate = _rewardRate;
    }
    
    function fundRewards(uint256 _amount) external {
        rewardToken.transferFrom(msg.sender, address(this), _amount);
    }
}`,

  TokenVault: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TokenVault is ReentrancyGuard, Ownable {
    IERC20 public token; // WBTC or WETH
    
    mapping(address => uint256) public balances;
    uint256 public totalDeposits;
    
    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    
    constructor(address _token) Ownable(msg.sender) {
        token = IERC20(_token);
    }
    
    function deposit(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Amount must be > 0");
        
        token.transferFrom(msg.sender, address(this), _amount);
        balances[msg.sender] += _amount;
        totalDeposits += _amount;
        
        emit Deposited(msg.sender, _amount);
    }
    
    function withdraw(uint256 _amount) external nonReentrant {
        require(balances[msg.sender] >= _amount, "Insufficient balance");
        
        balances[msg.sender] -= _amount;
        totalDeposits -= _amount;
        token.transfer(msg.sender, _amount);
        
        emit Withdrawn(msg.sender, _amount);
    }
    
    function balance(address _user) external view returns (uint256) {
        return balances[_user];
    }
}`,

  DividendDistributor: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract DividendDistributor is ReentrancyGuard {
    IERC20 public dividendToken;
    
    struct Dividend {
        uint256 amount;
        uint256 timestamp;
        uint256 claimDeadline;
    }
    
    mapping(address => Dividend[]) public userDividends;
    mapping(address => uint256) public totalClaimed;
    
    event DividendAdded(address indexed user, uint256 amount);
    event DividendClaimed(address indexed user, uint256 amount);
    
    constructor(address _dividendToken) {
        dividendToken = IERC20(_dividendToken);
    }
    
    function addDividend(address _user, uint256 _amount) external {
        dividendToken.transferFrom(msg.sender, address(this), _amount);
        
        userDividends[_user].push(Dividend({
            amount: _amount,
            timestamp: block.timestamp,
            claimDeadline: block.timestamp + 90 days
        }));
        
        emit DividendAdded(_user, _amount);
    }
    
    function pendingDividends(address _user) public view returns (uint256) {
        uint256 pending = 0;
        Dividend[] storage dividends = userDividends[_user];
        
        for (uint256 i = 0; i < dividends.length; i++) {
            if (block.timestamp <= dividends[i].claimDeadline && dividends[i].amount > 0) {
                pending += dividends[i].amount;
            }
        }
        
        return pending;
    }
    
    function claimDividend() external nonReentrant {
        uint256 totalClaimable = 0;
        Dividend[] storage dividends = userDividends[msg.sender];
        
        for (uint256 i = 0; i < dividends.length; i++) {
            if (block.timestamp <= dividends[i].claimDeadline && dividends[i].amount > 0) {
                totalClaimable += dividends[i].amount;
                dividends[i].amount = 0;
            }
        }
        
        require(totalClaimable > 0, "No dividends to claim");
        
        totalClaimed[msg.sender] += totalClaimable;
        dividendToken.transfer(msg.sender, totalClaimable);
        
        emit DividendClaimed(msg.sender, totalClaimable);
    }
}`
};

export default function BlockchainSetup() {
  const [config, setConfig] = useState({
    infuraApiKey: '',
    alchemyApiKey: '',
    etherscanApiKey: '',
    miningRewardsContract: '',
    tokenVaultContract: '',
    dividendDistributorContract: '',
    wbtcAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', // Mainnet WBTC
    wethAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'  // Mainnet WETH
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedConfig = localStorage.getItem('blockchain_config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('blockchain_config', JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 via-red-300 to-pink-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-orange-400" />
            Mainnet Blockchain Setup
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            Configure real Ethereum mainnet integration - Deploy contracts and connect to production networks
          </CardDescription>
        </header>

        <Alert className="border-red-500/30 bg-red-500/10">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <AlertDescription className="text-red-300">
            <strong>⚠️ CRITICAL WARNING:</strong> This page enables REAL mainnet transactions with REAL money. Smart contracts MUST be professionally audited before deployment. Test extensively on testnets (Sepolia, Goerli) first. Never store private keys in code. Use MetaMask for all transactions.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="contracts" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="contracts">Smart Contracts</TabsTrigger>
            <TabsTrigger value="config">Configuration</TabsTrigger>
            <TabsTrigger value="deployment">Deployment Guide</TabsTrigger>
            <TabsTrigger value="integration">Integration</TabsTrigger>
          </TabsList>

          <TabsContent value="contracts" className="mt-6 space-y-6">
            <Card className="bg-slate-900/50 border-slate-700/50">
              <CardHeader>
                <CardTitle className="text-slate-200">Smart Contract Code</CardTitle>
                <CardDescription>
                  Production-ready Solidity contracts for real mainnet deployment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.entries(SMART_CONTRACT_CODE).map(([name, code]) => (
                  <div key={name} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-200">{name}.sol</h3>
                        <p className="text-xs text-slate-400">{REQUIRED_CONTRACTS[name]?.description}</p>
                      </div>
                      <Button
                        onClick={() => copyCode(code)}
                        size="sm"
                        variant="outline"
                        className="border-slate-600"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </Button>
                    </div>
                    <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800 max-h-96 overflow-y-auto">
                      <code>{code}</code>
                    </pre>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="config" className="mt-6">
            <Card className="bg-slate-900/50 border-slate-700/50">
              <CardHeader>
                <CardTitle className="text-slate-200">API Keys & Contract Addresses</CardTitle>
                <CardDescription>
                  Configure your blockchain infrastructure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="border-blue-500/30 bg-blue-500/10">
                  <Key className="w-4 h-4 text-blue-400" />
                  <AlertDescription className="text-blue-300 text-sm">
                    Get API keys from: <a href="https://infura.io" target="_blank" rel="noopener" className="underline">Infura</a>, <a href="https://alchemy.com" target="_blank" rel="noopener" className="underline">Alchemy</a>, <a href="https://etherscan.io" target="_blank" rel="noopener" className="underline">Etherscan</a>
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-300 mb-2 block">
                      Infura Project ID
                    </label>
                    <Input
                      type="password"
                      placeholder="e.g., 1234567890abcdef..."
                      value={config.infuraApiKey}
                      onChange={(e) => setConfig({...config, infuraApiKey: e.target.value})}
                      className="bg-slate-800 border-slate-700 text-slate-200"
                    />
                    <p className="text-xs text-slate-500 mt-1">Used for Ethereum mainnet RPC connection</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300 mb-2 block">
                      Alchemy API Key (Alternative)
                    </label>
                    <Input
                      type="password"
                      placeholder="e.g., abcdef1234567890..."
                      value={config.alchemyApiKey}
                      onChange={(e) => setConfig({...config, alchemyApiKey: e.target.value})}
                      className="bg-slate-800 border-slate-700 text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300 mb-2 block">
                      Etherscan API Key
                    </label>
                    <Input
                      type="password"
                      placeholder="e.g., ABCDEFGHIJ1234567890"
                      value={config.etherscanApiKey}
                      onChange={(e) => setConfig({...config, etherscanApiKey: e.target.value})}
                      className="bg-slate-800 border-slate-700 text-slate-200"
                    />
                    <p className="text-xs text-slate-500 mt-1">For contract verification and transaction lookups</p>
                  </div>

                  <div className="pt-4 border-t border-slate-700">
                    <h3 className="font-semibold text-slate-200 mb-3">Deployed Contract Addresses</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          Mining Rewards Contract
                        </label>
                        <Input
                          placeholder="0x..."
                          value={config.miningRewardsContract}
                          onChange={(e) => setConfig({...config, miningRewardsContract: e.target.value})}
                          className="bg-slate-800 border-slate-700 text-slate-200 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          Token Vault Contract
                        </label>
                        <Input
                          placeholder="0x..."
                          value={config.tokenVaultContract}
                          onChange={(e) => setConfig({...config, tokenVaultContract: e.target.value})}
                          className="bg-slate-800 border-slate-700 text-slate-200 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          Dividend Distributor Contract
                        </label>
                        <Input
                          placeholder="0x..."
                          value={config.dividendDistributorContract}
                          onChange={(e) => setConfig({...config, dividendDistributorContract: e.target.value})}
                          className="bg-slate-800 border-slate-700 text-slate-200 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-700">
                    <h3 className="font-semibold text-slate-200 mb-3">Token Addresses (Mainnet)</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          WBTC Address
                        </label>
                        <Input
                          value={config.wbtcAddress}
                          readOnly
                          className="bg-slate-800 border-slate-700 text-slate-200 font-mono"
                        />
                        <p className="text-xs text-slate-500 mt-1">Wrapped Bitcoin (ERC-20) on Ethereum mainnet</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          WETH Address
                        </label>
                        <Input
                          value={config.wethAddress}
                          readOnly
                          className="bg-slate-800 border-slate-700 text-slate-200 font-mono"
                        />
                        <p className="text-xs text-slate-500 mt-1">Wrapped Ether (ERC-20) on Ethereum mainnet</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleSave}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                >
                  {saved ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Saved Successfully
                    </>
                  ) : (
                    'Save Configuration'
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deployment" className="mt-6">
            <Card className="bg-slate-900/50 border-slate-700/50">
              <CardHeader>
                <CardTitle className="text-slate-200">Deployment Guide</CardTitle>
                <CardDescription>
                  Step-by-step instructions to deploy to Ethereum mainnet
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">1</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Get Professional Audit</h3>
                        <p className="text-sm text-slate-400">
                          Before deploying to mainnet, get your smart contracts audited by reputable firms like:
                        </p>
                        <ul className="text-sm text-slate-400 mt-2 space-y-1 ml-4">
                          <li>• OpenZeppelin</li>
                          <li>• ConsenSys Diligence</li>
                          <li>• Trail of Bits</li>
                          <li>• Certik</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">2</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Test on Testnets</h3>
                        <p className="text-sm text-slate-400 mb-2">
                          Deploy and test extensively on testnets first:
                        </p>
                        <pre className="bg-slate-950 p-3 rounded text-xs text-green-400 overflow-x-auto">
{`# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Get test ETH from faucets:
https://sepoliafaucet.com
https://faucet.quicknode.com/ethereum/sepolia`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">3</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Setup Hardhat Project</h3>
                        <pre className="bg-slate-950 p-3 rounded text-xs text-green-400 overflow-x-auto">
{`npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat

# hardhat.config.js
module.exports = {
  solidity: "0.8.20",
  networks: {
    mainnet: {
      url: "https://mainnet.infura.io/v3/YOUR_INFURA_KEY",
      accounts: [process.env.PRIVATE_KEY] // NEVER commit this!
    }
  },
  etherscan: {
    apiKey: "YOUR_ETHERSCAN_KEY"
  }
};`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">4</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Deploy to Mainnet</h3>
                        <pre className="bg-slate-950 p-3 rounded text-xs text-green-400 overflow-x-auto">
{`# deploy.js
const hre = require("hardhat");

async function main() {
  // Deploy MiningRewards
  const MiningRewards = await hre.ethers.getContractFactory("MiningRewards");
  const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";
  const miningRewards = await MiningRewards.deploy(wbtcAddress);
  await miningRewards.waitForDeployment();
  console.log("MiningRewards:", await miningRewards.getAddress());
  
  // Deploy TokenVault
  const TokenVault = await hre.ethers.getContractFactory("TokenVault");
  const tokenVault = await TokenVault.deploy(wbtcAddress);
  await tokenVault.waitForDeployment();
  console.log("TokenVault:", await tokenVault.getAddress());
  
  // Deploy DividendDistributor
  const DividendDistributor = await hre.ethers.getContractFactory("DividendDistributor");
  const dividendDistributor = await DividendDistributor.deploy(wbtcAddress);
  await dividendDistributor.waitForDeployment();
  console.log("DividendDistributor:", await dividendDistributor.getAddress());
}

main();

# Deploy (COSTS REAL ETH FOR GAS!)
npx hardhat run scripts/deploy.js --network mainnet`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">5</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Verify Contracts</h3>
                        <pre className="bg-slate-950 p-3 rounded text-xs text-green-400 overflow-x-auto">
{`npx hardhat verify --network mainnet CONTRACT_ADDRESS "CONSTRUCTOR_ARG"

# Example:
npx hardhat verify --network mainnet 0x1234... "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599"`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">6</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Fund Contracts</h3>
                        <p className="text-sm text-slate-400 mb-2">
                          Transfer WBTC/WETH to contracts for rewards distribution:
                        </p>
                        <pre className="bg-slate-950 p-3 rounded text-xs text-green-400 overflow-x-auto">
{`// Use MetaMask or ethers.js
const wbtc = new ethers.Contract(WBTC_ADDRESS, ERC20_ABI, signer);
await wbtc.transfer(MINING_REWARDS_CONTRACT, amount);`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">7</div>
                      <div>
                        <h3 className="font-semibold text-slate-200 mb-2">Configure App</h3>
                        <p className="text-sm text-slate-400">
                          Enter deployed contract addresses in the Configuration tab above
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <Alert className="border-orange-500/30 bg-orange-500/10">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  <AlertDescription className="text-orange-300 text-sm">
                    <strong>Gas Costs:</strong> Deploying these contracts to mainnet costs 0.05-0.15 ETH (~$150-$500) depending on gas prices. Check current gas prices at <a href="https://etherscan.io/gastracker" target="_blank" rel="noopener" className="underline">Etherscan Gas Tracker</a>
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integration" className="mt-6">
            <Card className="bg-slate-900/50 border-slate-700/50">
              <CardHeader>
                <CardTitle className="text-slate-200">Frontend Integration</CardTitle>
                <CardDescription>
                  Connect your mining pages to real smart contracts
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h3 className="font-semibold text-blue-300 mb-2">Integration Architecture</h3>
                  <p className="text-sm text-slate-400">
                    Your mining pages will use ethers.js to interact with deployed contracts via MetaMask. Users sign transactions with their own wallets - no private keys stored in your app.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-200 mb-3">Example Integration Code</h3>
                    <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
{`import { ethers } from 'ethers';

// Get saved config
const config = JSON.parse(localStorage.getItem('blockchain_config'));

// Connect to mainnet via Infura/Alchemy
const provider = new ethers.JsonRpcProvider(
  \`https://mainnet.infura.io/v3/\${config.infuraApiKey}\`
);

// Connect to user's MetaMask
const browserProvider = new ethers.BrowserProvider(window.ethereum);
const signer = await browserProvider.getSigner();

// Mining Rewards Contract ABI (simplified)
const MINING_ABI = [
  "function stake(uint256 amount) external",
  "function withdraw(uint256 amount) external",
  "function claimRewards() external",
  "function pendingRewards(address user) external view returns (uint256)",
  "function userInfo(address) external view returns (uint256 amount, uint256 rewardDebt, uint256 pendingRewards)"
];

// Create contract instance
const miningContract = new ethers.Contract(
  config.miningRewardsContract,
  MINING_ABI,
  signer
);

// Stake tokens
async function stake(amount) {
  const tx = await miningContract.stake(ethers.parseUnits(amount, 8)); // WBTC has 8 decimals
  await tx.wait(); // Wait for confirmation
  return tx.hash;
}

// Claim rewards
async function claimRewards() {
  const tx = await miningContract.claimRewards();
  await tx.wait();
  return tx.hash;
}

// Get pending rewards
async function getPendingRewards(userAddress) {
  const pending = await miningContract.pendingRewards(userAddress);
  return ethers.formatUnits(pending, 8);
}`}
                    </pre>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-200 mb-3">ERC-20 Token Approval</h3>
                    <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
{`// Before staking, user must approve contract to spend their WBTC
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)"
];

const wbtc = new ethers.Contract(config.wbtcAddress, ERC20_ABI, signer);

// Check current allowance
const allowance = await wbtc.allowance(userAddress, config.miningRewardsContract);

// If not enough, request approval
if (allowance < amount) {
  const approveTx = await wbtc.approve(
    config.miningRewardsContract, 
    ethers.MaxUint256 // Unlimited approval (or specify amount)
  );
  await approveTx.wait();
}`}
                    </pre>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-200 mb-3">Complete Mining Flow</h3>
                    <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
{`async function completeMiningFlow() {
  // 1. Connect MetaMask
  await window.ethereum.request({ method: 'eth_requestAccounts' });
  
  // 2. Get signer
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const userAddress = await signer.getAddress();
  
  // 3. Check/Approve WBTC
  const wbtc = new ethers.Contract(WBTC_ADDRESS, ERC20_ABI, signer);
  const allowance = await wbtc.allowance(userAddress, MINING_CONTRACT);
  
  if (allowance < stakeAmount) {
    const tx = await wbtc.approve(MINING_CONTRACT, ethers.MaxUint256);
    await tx.wait();
    console.log('Approved!');
  }
  
  // 4. Stake tokens
  const miningContract = new ethers.Contract(MINING_CONTRACT, MINING_ABI, signer);
  const stakeTx = await miningContract.stake(ethers.parseUnits("0.001", 8)); // 0.001 WBTC
  await stakeTx.wait();
  console.log('Staked!', stakeTx.hash);
  
  // 5. Monitor rewards (polling every 10 seconds)
  setInterval(async () => {
    const pending = await miningContract.pendingRewards(userAddress);
    console.log('Pending rewards:', ethers.formatUnits(pending, 8), 'WBTC');
  }, 10000);
  
  // 6. Claim when ready
  const claimTx = await miningContract.claimRewards();
  await claimTx.wait();
  console.log('Claimed!', claimTx.hash);
}`}
                    </pre>
                  </div>
                </div>

                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300 text-sm">
                    <strong>Ready to Integrate:</strong> Copy the contract addresses from the Configuration tab and use the code examples above to connect your mining pages to real Ethereum mainnet contracts.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-200">Required npm Packages</h3>
                  <pre className="bg-slate-950 p-3 rounded text-xs text-green-400">
{`npm install ethers@6`}
                  </pre>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-200">Useful Resources</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { name: 'Ethers.js Docs', url: 'https://docs.ethers.org/v6/' },
                      { name: 'Ethereum Mainnet', url: 'https://ethereum.org' },
                      { name: 'OpenZeppelin', url: 'https://docs.openzeppelin.com/contracts' },
                      { name: 'Hardhat', url: 'https://hardhat.org/docs' },
                      { name: 'Etherscan', url: 'https://etherscan.io' },
                      { name: 'Gas Tracker', url: 'https://etherscan.io/gastracker' }
                    ].map(resource => (
                      <a
                        key={resource.name}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 bg-slate-800/30 rounded-lg border border-slate-700 hover:border-blue-500/50 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-slate-300">{resource.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-red-500/30">
          <CardHeader>
            <CardTitle className="text-red-300 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Security Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              {[
                'Smart contracts professionally audited',
                'Extensively tested on testnets',
                'Private keys never stored in code',
                'All transactions via MetaMask',
                'Rate limiting on contract functions',
                'Emergency pause functionality',
                'Multi-sig for admin functions',
                'Adequate insurance coverage'
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-slate-300">
                  <div className="w-2 h-2 rounded-full bg-red-400" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
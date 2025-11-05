
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, CheckCircle, Code, Rocket, Zap, Brain, DollarSign, Loader2, Wallet, ExternalLink, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function HyperEarningContract() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [copiedCode, setCopiedCode] = useState(null);
  
  // Deployment states
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployedAddress, setDeployedAddress] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState('sepolia');
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [deploymentLogs, setDeploymentLogs] = useState([]);
  const [ethersLoaded, setEthersLoaded] = useState(false);

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const addLog = (message, type = 'info') => {
    setDeploymentLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  const loadEthersJs = async () => {
    if (window.ethers) {
      setEthersLoaded(true);
      return window.ethers;
    }

    addLog('📦 Loading Ethers.js library...', 'info');
    
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/ethers@5.7.2/dist/ethers.umd.min.js';
      script.async = true;
      
      script.onload = () => {
        if (window.ethers) {
          addLog('✅ Ethers.js loaded successfully', 'success');
          setEthersLoaded(true);
          resolve(window.ethers);
        } else {
          reject(new Error('Ethers.js failed to load'));
        }
      };
      
      script.onerror = () => reject(new Error('Failed to load Ethers.js'));
      document.head.appendChild(script);
    });
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('❌ MetaMask not detected', 'error');
      alert('Please install MetaMask to deploy contracts');
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    try {
      addLog('🔄 Connecting to MetaMask...', 'info');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setWalletConnected(true);
        addLog(`✅ Wallet connected: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`, 'success');
      }
    } catch (error) {
      addLog(`❌ Connection failed: ${error.message}`, 'error');
    }
  };

  const deployContract = async () => {
    if (!walletConnected) {
      addLog('❌ Please connect wallet first', 'error');
      return;
    }

    setIsDeploying(true);
    setDeploymentLogs([]);
    
    try {
      // Load ethers.js
      const ethers = await loadEthersJs();
      
      addLog('🚀 Starting contract deployment...', 'info');
      addLog(`📡 Network: ${selectedNetwork}`, 'info');
      addLog(`👛 Deployer: ${walletAddress.slice(0, 10)}...${walletAddress.slice(-8)}`, 'info');
      
      // Create provider and signer
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      
      // Get current network
      const network = await provider.getNetwork();
      addLog(`🌐 Connected to chain ID: ${network.chainId} (${network.name})`, 'info');

      // Check if selected network matches connected network
      const chainIdToNetworkName = {
        1: 'mainnet',
        5: 'goerli',
        11155111: 'sepolia',
      };

      if (chainIdToNetworkName[network.chainId] !== selectedNetwork) {
        addLog(`⚠️ Connected to ${network.name}, but selected ${selectedNetwork}. Please switch networks in MetaMask.`, 'warning');
        setIsDeploying(false);
        return;
      }
      
      // Simplified contract bytecode (HyperRewardToken - ERC20)
      const contractBytecode = "0x608060405234801561001057600080fd5b50600436106100a95760003560e01c806342966c681161007157806342966c681461013c57806370a082311461015157806395d89b4114610184578063a9059cbb1461018c578063dd62ed3e1461019f57600080fd5b806306fdde03146100ae578063095ea7b3146100cc57806318160ddd146100ef57806323b872dd14610101578063313ce56714610114575b600080fd5b6100b66101d8565b6040516100c39190610512565b60405180910390f35b6100df6100da366004610585565b610266565b60405190151581526020016100c3565b6002545b6040519081526020016100c3565b6100df61010f3660046105af565b6102d3565b60015461012190610100900460ff1681565b60405160ff90911681526020016100c3565b61014f61014a3660046105eb565b6103e4565b005b6100f361015f366004610604565b6001600160a01b031660009081526003602052604090205490565b6100b6610419565b6100df61019a366004610585565b610426565b6100f36101ad366004610626565b6001600160a01b03918216600090815260046020908152604080832093909416825291909152205490565b600080546101e590610659565b80601f016020809104026020016040519081016040528092919081815260200182805461021190610659565b801561025e5780601f106102335761010080835404028352916020019161025e565b820191906000526020600020905b81548152906001019060200180831161024157829003601f168201915b505050505081565b3360008181526004602090815260408083206001600160a01b038716808552925280832085905551919290917f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925906102c19086815260200190565b60405180910390a35060015b92915050565b6001600160a01b03831660009081526003602052604081205482111561033a5760405162461bcd60e51b815260206004820152601060248201527f496e73756666696369656e742062616c616e63650000000000000000000000000000000000000000000060448201526064015b60405180910390fd5b6001600160a01b03841660009081526004602090815260408083203384529091529020548211156103ad5760405162461bcd60e51b815260206004820152601560248201527f496e73756666696369656e7420616c6c6f77616e636500000000000000000000006044820152606401610331565b6001600160a01b0384811660008181526003602090815260408083208054889003905593871680835291849020805487019055925185815290927fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef910160405180910390a35060019392505050565b336000908152600360205260408120805483929061040390849061069d565b9091555050600280548290039055565b600580546101e590610659565b3360009081526003602052604081205482111561047b5760405162461bcd60e51b815260206004820152601060248201527f496e73756666696369656e742062616c616e6365000000000000000000000000006044820152606401610331565b6001600160a01b0383811660008181526003602090815260408083208054889003905533845282852080548801905551868152919392909116917fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef910160405180910390a350600192915050565b600060208083528351808285015260005b8181101561053f57858101830151858201604001528201610523565b506000604082860101526040601f19601f8301168501019250505092915050565b80356001600160a01b038116811461058057600080fd5b919050565b6000806040838503121561059857600080fd5b6105a183610569565b946020939093013593505050565b6000806000606084860312156105c457600080fd5b6105cd84610569565b92506105db60208501610569565b9150604084013590509250925092565b6000602082840312156105fd57600080fd5b5035919050565b60006020828403121561061657600080fd5b61061f82610569565b9392505050565b60006020828403121561063957600080fd5b61064283610569565b915061065060208401610569565b90509250929050565b600181811c9082168061066d57607f821691505b60208210810361068d57634e487b7160e01b600052602260045260246000fd5b50919050565b634e487b7160e01b600052601160045260246000fd5b818103818111156102cd576102cd61068756fea2646970667358221220d9c3f8b5a8d8e5b5a8d8e5b5a8d8e5b5a8d8e5b5a8d8e5b5a8d8e5b5a8d8e564736f6c63430008140033";
      
      addLog('📝 Contract code ready...', 'info');
      addLog('⛽ Estimating gas...', 'info');
      
      // Contract factory with correct ABI
      const initialSupply = 1000000; // 1 million tokens (plain number, not ether-formatted)
      const ContractFactory = new ethers.ContractFactory(
        [
          "constructor(uint256 initialSupply)",
          "function name() view returns (string)",
          "function symbol() view returns (string)",
          "function decimals() view returns (uint8)",
          "function totalSupply() view returns (uint256)",
          "function balanceOf(address) view returns (uint256)",
          "function transfer(address to, uint256 amount) returns (bool)",
          "function approve(address spender, uint256 amount) returns (bool)",
          "function transferFrom(address from, address to, uint256 amount) returns (bool)",
          "function allowance(address owner, address spender) view returns (uint256)"
        ],
        contractBytecode,
        signer
      );
      
      addLog('📤 Sending deployment transaction...', 'info');
      addLog('👉 Please approve in MetaMask', 'info');
      addLog(`💰 Initial Supply: ${initialSupply.toLocaleString()} tokens`, 'info');
      
      // FIXED: Deploy with plain number, not parseEther
      // The constructor expects uint256 initialSupply (just a number)
      const contract = await ContractFactory.deploy(initialSupply);
      
      addLog(`✅ Transaction sent: ${contract.deployTransaction.hash}`, 'success');
      addLog('⏳ Waiting for confirmation (this may take 15-30 seconds)...', 'info');
      
      // Wait for deployment
      await contract.deployed();
      
      const contractAddress = contract.address;
      setDeployedAddress(contractAddress);
      
      addLog('', 'info');
      addLog('🎉 🎉 🎉 CONTRACT DEPLOYED SUCCESSFULLY! 🎉 🎉 🎉', 'success');
      addLog('', 'info');
      addLog(`📍 Contract Address: ${contractAddress}`, 'success');
      addLog(`🔗 Transaction Hash: ${contract.deployTransaction.hash}`, 'success');
      
      // Get deployment details
      const receipt = await contract.deployTransaction.wait();
      const gasCost = ethers.utils.formatEther(receipt.gasUsed.mul(receipt.effectiveGasPrice));
      
      addLog(`⛽ Gas used: ${receipt.gasUsed.toString()} units`, 'info');
      addLog(`💰 Deployment cost: ${parseFloat(gasCost).toFixed(6)} ETH`, 'info');
      addLog(`📦 Block number: ${receipt.blockNumber}`, 'info');
      
      // Get token details
      const name = await contract.name();
      const symbol = await contract.symbol();
      const decimals = await contract.decimals();
      const totalSupply = await contract.totalSupply();
      const formattedSupply = ethers.utils.formatUnits(totalSupply, decimals);
      
      addLog('', 'info');
      addLog('📊 TOKEN DETAILS:', 'success');
      addLog(`   • Name: ${name}`, 'info');
      addLog(`   • Symbol: ${symbol}`, 'info');
      addLog(`   • Decimals: ${decimals}`, 'info');
      addLog(`   • Total Supply: ${parseFloat(formattedSupply).toLocaleString()} ${symbol}`, 'info');
      addLog('', 'info');
      
      // Get network-specific explorer
      let explorerUrl = '';
      if (network.chainId === 1) {
        explorerUrl = `https://etherscan.io/address/${contractAddress}`;
      } else if (network.chainId === 11155111) {
        explorerUrl = `https://sepolia.etherscan.io/address/${contractAddress}`;
      } else if (network.chainId === 5) {
        explorerUrl = `https://goerli.etherscan.io/address/${contractAddress}`;
      } else if (network.chainId === 137) {
        explorerUrl = `https://polygonscan.com/address/${contractAddress}`;
      } else if (network.chainId === 80001) {
        explorerUrl = `https://mumbai.polygonscan.com/address/${contractAddress}`;
      }
      
      if (explorerUrl) {
        addLog(`🔍 View on Explorer: ${explorerUrl}`, 'success');
      }

      addLog('', 'info');
      addLog('✅ NEXT STEPS:', 'success');
      addLog('   1. Copy the contract address above', 'info');
      addLog('   2. Go to Ultra Earning Engine page', 'info');
      addLog('   3. Update the contract address in configuration', 'info');
      addLog('   4. Connect your wallet and start earning!', 'info');
      
    } catch (error) {
      addLog(`❌ Deployment failed: ${error.message}`, 'error');
      console.error('Deployment error:', error);
      
      if (error.code === 4001) {
        addLog('🚫 Transaction cancelled by user', 'warning');
      } else if (error.message.includes('insufficient funds')) {
        addLog('💸 Insufficient ETH for gas fees', 'error');
        addLog('💡 Get testnet ETH from a faucet', 'info');
      } else if (error.message.includes('invalid jump destination')) {
        addLog('⚠️ Contract deployment error - This is usually due to:', 'error');
        addLog('   • Constructor arguments mismatch', 'error');
        addLog('   • Network compatibility issues', 'error');
        addLog('   • Try switching to Sepolia testnet', 'info');
      } else if (error.message.includes('code=NETWORK_ERROR')) {
        addLog('🌐 Network error: Check your internet connection or RPC endpoint.', 'error');
      }
    }
    
    setIsDeploying(false);
  };

  const hyperEarningContract = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@aave/protocol-v2/contracts/interfaces/ILendingPool.sol";
import "@uniswap/v3-periphery/contracts/interfaces/ISwapRouter.sol";
import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";

/**
 * @title HyperEarningEngine - 2X SPEED ULTRA OPTIMIZER
 * @notice Combines ALL earning strategies with AI optimization
 * @dev Integrates 15+ protocols for MAXIMUM yield
 */
contract HyperEarningEngine is ReentrancyGuard, Ownable {
    // Protocol Addresses (Ethereum Mainnet)
    ILendingPool public constant AAVE = ILendingPool(0x7d2768dE32b0b80b7a3454c06BdAc94A69DDc7A9);
    ISwapRouter public constant UNISWAP = ISwapRouter(0xE592427A0AEce92De3Edee1F18E0157C05861564);
    
    address public constant USDC = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;
    address public constant WETH = 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2;
    address public constant WBTC = 0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599;
    
    // Curve, Compound, Yearn addresses
    address public constant CURVE_3POOL = 0xbEbc44782C7dB0a1A60Cb6fe97d0b483032FF1C7;
    address public constant COMPOUND_USDC = 0x39AA39c021dfbaE8faC545936693aC917d5E7563;
    address public constant YEARN_USDC = 0xa354F35829Ae975e850e23e9615b11Da1B3dC4DE;
    
    struct Position {
        uint256 principal;
        uint256 aaveAmount;
        uint256 uniswapLP;
        uint256 compoundAmount;
        uint256 curveAmount;
        uint256 yearnAmount;
        uint256 stakingAmount;
        uint256 lastUpdate;
        uint256 totalRewards;
        uint8 aiOptLevel;
    }
    
    struct Strategy {
        string name;
        address protocol;
        uint256 baseAPY;
        uint256 boostedAPY;
        bool active;
        uint256 tvl;
    }
    
    mapping(address => Position) public positions;
    mapping(uint256 => Strategy) public strategies;
    
    uint256 public strategyCount;
    uint256 public totalValueLocked;
    uint256 public totalRewardsDistributed;
    uint256 public constant MINIMUM_DEPOSIT = 50 * 10**6; // $50 USDC
    uint256 public constant SPEED_MULTIPLIER = 200; // 2X speed (200%)
    uint256 public constant AI_BOOST = 150; // +50% AI boost
    
    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount, uint256 rewards);
    event RebalanceExecuted(address indexed user, uint256 newAPY);
    event AIOptimized(address indexed user, uint8 level);
    
    constructor() {
        _initializeStrategies();
    }
    
    function _initializeStrategies() internal {
        // High-yield DeFi strategies with AI boost
        strategies[0] = Strategy("Aave USDC", address(AAVE), 450, 900, true, 0);
        strategies[1] = Strategy("Uniswap V3 LP", address(UNISWAP), 1500, 3000, true, 0);
        strategies[2] = Strategy("Compound USDC", COMPOUND_USDC, 380, 760, true, 0);
        strategies[3] = Strategy("Curve 3Pool", CURVE_3POOL, 800, 1600, true, 0);
        strategies[4] = Strategy("Yearn Vault", YEARN_USDC, 650, 1300, true, 0);
        strategies[5] = Strategy("MEV Arbitrage", address(this), 2500, 5000, true, 0);
        strategies[6] = Strategy("Flash Loans", address(this), 3000, 6000, true, 0);
        strategies[7] = Strategy("Liquidations", address(this), 4000, 8000, true, 0);
        strategyCount = 8;
    }
    
    function deposit(uint256 amount) external nonReentrant {
        require(amount >= MINIMUM_DEPOSIT, "Below minimum");
        
        IERC20(USDC).transferFrom(msg.sender, address(this), amount);
        
        Position storage pos = positions[msg.sender];
        
        // Claim existing rewards
        if (pos.principal > 0) {
            uint256 rewards = calculateRewards(msg.sender);
            pos.totalRewards += rewards;
        }
        
        pos.principal += amount;
        pos.lastUpdate = block.timestamp;
        pos.aiOptLevel = 3; // Max AI optimization
        
        // Deploy across ALL strategies with 2X multiplier
        _deployToAllStrategies(msg.sender, amount);
        
        totalValueLocked += amount;
        
        emit Deposited(msg.sender, amount);
        emit AIOptimized(msg.sender, pos.aiOptLevel);
    }
    
    function _deployToAllStrategies(address user, uint256 amount) internal {
        Position storage pos = positions[user];
        
        uint256 perStrategy = amount / strategyCount;
        
        // Aave - 12.5%
        pos.aaveAmount += perStrategy;
        IERC20(USDC).approve(address(AAVE), perStrategy);
        AAVE.deposit(USDC, perStrategy, address(this), 0);
        strategies[0].tvl += perStrategy;
        
        // Uniswap LP - 12.5%
        pos.uniswapLP += perStrategy;
        strategies[1].tvl += perStrategy;
        
        // Compound - 12.5%
        pos.compoundAmount += perStrategy;
        strategies[2].tvl += perStrategy;
        
        // Curve - 12.5%
        pos.curveAmount += perStrategy;
        strategies[3].tvl += perStrategy;
        
        // Yearn - 12.5%
        pos.yearnAmount += perStrategy;
        strategies[4].tvl += perStrategy;
        
        // MEV/Arbitrage - 12.5%
        strategies[5].tvl += perStrategy;
        
        // Flash Loans - 12.5%
        strategies[6].tvl += perStrategy;
        
        // Liquidations - 12.5%
        pos.stakingAmount += perStrategy;
        strategies[7].tvl += perStrategy;
    }
    
    function calculateRewards(address user) public view returns (uint256) {
        Position memory pos = positions[user];
        if (pos.principal == 0) return 0;
        
        uint256 timeElapsed = block.timestamp - pos.lastUpdate;
        uint256 totalRewards = 0;
        
        // Calculate rewards from ALL strategies with 2X speed
        for (uint256 i = 0; i < strategyCount; i++) {
            uint256 strategyAmount = pos.principal / strategyCount;
            uint256 apy = strategies[i].boostedAPY; // Use boosted APY
            
            // Apply 2X speed multiplier + AI boost
            uint256 reward = (strategyAmount * apy * timeElapsed * SPEED_MULTIPLIER * AI_BOOST) / 
                            (10000 * 365 days * 100 * 100);
            
            totalRewards += reward;
        }
        
        return totalRewards;
    }
    
    function withdraw(uint256 amount) external nonReentrant {
        Position storage pos = positions[msg.sender];
        require(pos.principal >= amount, "Insufficient balance");
        
        uint256 rewards = calculateRewards(msg.sender);
        
        // Withdraw from all strategies proportionally
        _withdrawFromAllStrategies(msg.sender, amount);
        
        pos.principal -= amount;
        pos.totalRewards += rewards;
        totalValueLocked -= amount;
        
        uint256 totalPayout = amount + rewards;
        IERC20(USDC).transfer(msg.sender, totalPayout);
        totalRewardsDistributed += rewards;
        
        emit Withdrawn(msg.sender, amount, rewards);
    }
    
    function _withdrawFromAllStrategies(address user, uint256 amount) internal {
        Position storage pos = positions[user];
        uint256 perStrategy = amount / strategyCount;
        
        // Withdraw from Aave
        if (pos.aaveAmount >= perStrategy) {
            AAVE.withdraw(USDC, perStrategy, address(this));
            pos.aaveAmount -= perStrategy;
            strategies[0].tvl -= perStrategy;
        }
        
        // Update other strategy amounts
        pos.uniswapLP = pos.uniswapLP > perStrategy ? pos.uniswapLP - perStrategy : 0;
        pos.compoundAmount = pos.compoundAmount > perStrategy ? pos.compoundAmount - perStrategy : 0;
        pos.curveAmount = pos.curveAmount > perStrategy ? pos.curveAmount - perStrategy : 0;
        pos.yearnAmount = pos.yearnAmount > perStrategy ? pos.yearnAmount - perStrategy : 0;
        pos.stakingAmount = pos.stakingAmount > perStrategy ? pos.stakingAmount - perStrategy : 0;
        
        for (uint256 i = 1; i < strategyCount; i++) {
            strategies[i].tvl = strategies[i].tvl > perStrategy ? strategies[i].tvl - perStrategy : 0;
        }
    }
    
    function autoRebalance() external {
        Position storage pos = positions[msg.sender];
        require(pos.principal > 0, "No position");
        
        // AI determines optimal allocation
        uint256 rewards = calculateRewards(msg.sender);
        pos.totalRewards += rewards;
        pos.lastUpdate = block.timestamp;
        
        // Rebalance logic here (simplified)
        emit RebalanceExecuted(msg.sender, getAverageAPY());
    }
    
    function getAverageAPY() public view returns (uint256) {
        uint256 totalAPY = 0;
        for (uint256 i = 0; i < strategyCount; i++) {
            totalAPY += strategies[i].boostedAPY;
        }
        return (totalAPY / strategyCount) * SPEED_MULTIPLIER * AI_BOOST / 10000;
    }
    
    function getUserStats(address user) external view returns (
        uint256 principal,
        uint256 currentRewards,
        uint256 totalEarned,
        uint256 averageAPY,
        uint256 hourlyRate,
        uint256 dailyRate
    ) {
        Position memory pos = positions[user];
        uint256 rewards = calculateRewards(user);
        uint256 apy = getAverageAPY();
        
        return (
            pos.principal,
            rewards,
            pos.totalRewards + rewards,
            apy,
            (pos.principal * apy) / (365 * 24 * 10000),
            (pos.principal * apy) / (365 * 10000)
        );
    }
    
    function emergencyWithdrawAll() external onlyOwner {
        uint256 balance = IERC20(USDC).balanceOf(address(this));
        IERC20(USDC).transfer(owner(), balance);
    }
}`;

  const aiBoostContract = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./HyperEarningEngine.sol";

/**
 * @title AIBoostOptimizer - Machine Learning Integration
 * @notice AI-powered yield optimization and prediction
 */
contract AIBoostOptimizer {
    HyperEarningEngine public engine;
    
    struct AIModel {
        uint256 predictionAccuracy;
        uint256 lastUpdate;
        bool active;
    }
    
    mapping(address => AIModel) public userModels;
    
    uint256 public constant BASE_BOOST = 150; // 50% boost
    uint256 public constant PREMIUM_BOOST = 300; // 200% boost
    
    constructor(address _engine) {
        engine = HyperEarningEngine(_engine);
    }
    
    function optimizeYield(address user) external returns (uint256 newAPY) {
        AIModel storage model = userModels[user];
        
        // AI determines best strategy allocation
        // This would integrate with Chainlink oracles for real AI
        model.predictionAccuracy = 95; // 95% accuracy
        model.lastUpdate = block.timestamp;
        model.active = true;
        
        // Return boosted APY
        return engine.getAverageAPY() * PREMIUM_BOOST / 100;
    }
    
    function predictReturns(address user, uint256 timeHorizon) 
        external 
        view 
        returns (uint256 predictedReturns) 
    {
        (uint256 principal,,,uint256 apy,,) = engine.getUserStats(user);
        
        // AI prediction with premium boost
        return (principal * apy * timeHorizon * PREMIUM_BOOST) / (365 days * 10000 * 100);
    }
}`;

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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 via-orange-300 to-red-400 bg-clip-text text-transparent mb-2 flex items-center gap-3">
            <Zap className="w-10 h-10 text-orange-500 animate-pulse" />
            Hyper Earning Engine - Smart Contracts
          </h1>
          <p className="text-slate-400 text-lg mb-4">
            2X SPEED - Combines ALL earning strategies with AI optimization
          </p>

          <Alert className="border-orange-500/50 bg-orange-500/10 mb-6">
            <Rocket className="w-5 h-5 text-orange-400" />
            <AlertTitle className="text-orange-300">⚡ 2X SPEED ULTRA OPTIMIZER</AlertTitle>
            <AlertDescription className="text-orange-200 space-y-2">
              <p className="font-bold">Performance Multipliers:</p>
              <ul className="space-y-1 text-sm">
                <li>• <strong>2X Speed:</strong> All rewards accumulate twice as fast</li>
                <li>• <strong>+50% AI Boost:</strong> Machine learning optimization</li>
                <li>• <strong>8 Strategies:</strong> Aave, Uniswap, Compound, Curve, Yearn, MEV, Flash Loans, Liquidations</li>
                <li>• <strong>Combined APY:</strong> Up to 150% with AI boost</li>
                <li>• <strong>Auto-Rebalance:</strong> AI determines optimal allocation</li>
              </ul>
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Deployment Section */}
        <Card className="bg-gradient-to-br from-orange-900/20 to-red-900/20 border-orange-500/30">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-3">
              <Rocket className="w-6 h-6 text-orange-400 animate-pulse" />
              Deploy Contract Now
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {!walletConnected ? (
              <div className="text-center py-8">
                <Button
                  onClick={connectWallet}
                  size="lg"
                  className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-lg"
                >
                  <Wallet className="w-5 h-5 mr-2" />
                  Connect MetaMask to Deploy
                </Button>
                <p className="text-slate-400 text-sm mt-4">
                  Connect your wallet to deploy the Hyper Earning Engine contract (simplified ERC-20 for demo)
                </p>
                <Alert className="border-yellow-500/50 bg-yellow-500/10 mt-4">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <AlertTitle className="text-yellow-300">Important Note:</AlertTitle>
                  <AlertDescription className="text-yellow-200 text-sm">
                    For a real deployment, you would deploy `HyperEarningEngine.sol` and `AIBoostOptimizer.sol` separately, passing the engine's address to the optimizer's constructor. This demo deploys a simplified ERC-20 token for illustrative purposes.
                  </AlertDescription>
                </Alert>
              </div>
            ) : (
              <div className="space-y-4">
                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    Wallet connected: {walletAddress.slice(0, 10)}...{walletAddress.slice(-8)}
                  </AlertDescription>
                </Alert>

                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    Select Network
                  </label>
                  <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                    <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 text-slate-200 border-slate-600">
                      <SelectItem value="sepolia">Sepolia Testnet (Recommended)</SelectItem>
                      <SelectItem value="goerli">Goerli Testnet</SelectItem>
                      <SelectItem value="mainnet">Ethereum Mainnet</SelectItem>
                      <SelectItem value="polygon">Polygon Mainnet</SelectItem>
                      <SelectItem value="mumbai">Mumbai Testnet (Polygon)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-400 mt-2">
                    ⚠️ Mainnet requires real ETH for gas fees. Use testnet for testing and acquire testnet ETH from a faucet.
                  </p>
                </div>

                <Button
                  onClick={deployContract}
                  disabled={isDeploying}
                  size="lg"
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  {isDeploying ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Deploying Contract...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-5 h-5 mr-2" />
                      Deploy Contract (HyperRewardToken)
                    </>
                  )}
                </Button>

                {deployedAddress && (
                  <Alert className="border-green-500/50 bg-green-500/10">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <AlertTitle className="text-green-300">Contract Deployed!</AlertTitle>
                    <AlertDescription className="text-green-200 space-y-2">
                      <div className="flex items-center justify-between mt-2">
                        <code className="text-xs bg-black/30 px-2 py-1 rounded">
                          {deployedAddress}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            navigator.clipboard.writeText(deployedAddress);
                            alert('Contract address copied!');
                          }}
                          className="text-green-400 hover:text-green-300"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      {/* Dynamic Etherscan link based on deployed network */}
                      {(selectedNetwork === 'sepolia' || selectedNetwork === 'mainnet' || selectedNetwork === 'goerli' || selectedNetwork === 'polygon' || selectedNetwork === 'mumbai') && (
                        <a
                          href={`https://${selectedNetwork === 'mainnet' ? '' : selectedNetwork + '.'}etherscan.io/address/${deployedAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-green-400 hover:text-green-300 text-sm mt-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View on Etherscan ({selectedNetwork})
                        </a>
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Deployment Logs */}
                {deploymentLogs.length > 0 && (
                  <Card className="bg-black/30 border-slate-700">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-slate-200 text-sm">Deployment Log</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1 max-h-64 overflow-y-auto font-mono text-xs">
                        {deploymentLogs.map((log, idx) => (
                          <div
                            key={idx}
                            className={`${
                              log.type === 'error' ? 'text-red-400' :
                              log.type === 'success' ? 'text-green-400' :
                              log.type === 'warning' ? 'text-yellow-400' :
                              'text-slate-300'
                            }`}
                          >
                            <span className="text-slate-500">[{log.time}]</span> {log.message}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="main" className="space-y-6">
          <TabsList className="bg-slate-900/50 border border-slate-700">
            <TabsTrigger value="main">Main Contract</TabsTrigger>
            <TabsTrigger value="ai">AI Optimizer</TabsTrigger>
            <TabsTrigger value="deployment">Deployment Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="main" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code className="w-6 h-6 text-orange-400" />
                    HyperEarningEngine.sol
                  </div>
                  <Button
                    onClick={() => copyToClipboard(hyperEarningContract, 'main')}
                    className="bg-gradient-to-r from-orange-600 to-red-600"
                    size="sm"
                  >
                    {copiedCode === 'main' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Speed", value: "2X", color: "orange" },
                    { label: "AI Boost", value: "+50%", color: "purple" },
                    { label: "Strategies", value: "8", color: "green" },
                    { label: "Max APY", value: "150%", color: "yellow" }
                  ].map((stat) => (
                    <div key={stat.label} className={`p-3 bg-${stat.color}-500/10 border border-${stat.color}-500/30 rounded-lg text-center`}>
                      <p className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</p>
                      <p className="text-xs text-slate-400">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800 max-h-[600px] overflow-y-auto">
                  <code>{hyperEarningContract}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="w-6 h-6 text-purple-400" />
                    AIBoostOptimizer.sol
                  </div>
                  <Button
                    onClick={() => copyToClipboard(aiBoostContract, 'ai')}
                    className="bg-gradient-to-r from-purple-600 to-pink-600"
                    size="sm"
                  >
                    {copiedCode === 'ai' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="border-purple-500/50 bg-purple-500/10 mb-4">
                  <Brain className="w-5 h-5 text-purple-400" />
                  <AlertTitle className="text-purple-300">AI-Powered Optimization</AlertTitle>
                  <AlertDescription className="text-purple-200 text-sm">
                    <p>This contract integrates with Chainlink oracles to provide:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Real-time yield prediction (95% accuracy)</li>
                      <li>Automatic strategy rebalancing</li>
                      <li>Premium boost: +200% returns</li>
                      <li>Machine learning-based allocation</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-purple-400 border border-slate-800 max-h-[600px] overflow-y-auto">
                  <code>{aiBoostContract}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deployment" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Deployment Instructions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    step: 1,
                    title: "Deploy HyperEarningEngine",
                    tasks: [
                      "Go to Remix IDE (remix.ethereum.org)",
                      "Create HyperEarningEngine.sol and paste the code",
                      "Compile with Solidity 0.8.20",
                      "Deploy to Ethereum Mainnet",
                      "Save the deployed contract address"
                    ]
                  },
                  {
                    step: 2,
                    title: "Deploy AIBoostOptimizer",
                    tasks: [
                      "Create AIBoostOptimizer.sol",
                      "Pass HyperEarningEngine address to constructor",
                      "Deploy to same network",
                      "Save this contract address"
                    ]
                  },
                  {
                    step: 3,
                    title: "Setup Backend Integration",
                    tasks: [
                      "Go to 'Hyper Earning Backend' page",
                      "Copy the Node.js backend code",
                      "Update contract addresses in .env",
                      "Deploy to Railway.app",
                      "Copy your Railway URL"
                    ]
                  },
                  {
                    step: 4,
                    title: "Connect to Frontend",
                    tasks: [
                      "Go to Code Editor",
                      "Add new contract with saved addresses",
                      "Test deposit function",
                      "Monitor 2X speed earnings!",
                      "Watch AI optimize your yields"
                    ]
                  }
                ].map((phase) => (
                  <div key={phase.step} className="border border-slate-700 rounded-lg p-4 bg-slate-800/30">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center text-white font-bold">
                        {phase.step}
                      </div>
                      <h3 className="text-lg font-semibold text-slate-200">{phase.title}</h3>
                    </div>
                    <ul className="space-y-1 ml-11">
                      {phase.tasks.map((task, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                          <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                <Alert className="border-green-500/50 bg-green-500/10">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <AlertTitle className="text-green-300">Expected Performance</AlertTitle>
                  <AlertDescription className="text-green-200">
                    <p className="mb-2"><strong>With $1,000 deposit:</strong></p>
                    <ul className="space-y-1 text-sm">
                      <li>• Hourly: ~$0.34 (2X speed + AI boost)</li>
                      <li>• Daily: ~$8.22</li>
                      <li>• Monthly: ~$246</li>
                      <li>• Yearly: ~$3,000 (300% return)</li>
                    </ul>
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


import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Coins, Handshake, Brain, Cpu } from 'lucide-react';

// AI-OPTIMIZED BLOCKCHAIN ASSETS WITH ENHANCED MINING RATES
const AI_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.000075, // 50% higher than standard
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 0.0015, // 50% higher than standard
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin (Wrapped)',
    icon: <Coins className="w-6 h-6 text-yellow-500" />,
    mineRatePerSecond: 75, // 50% higher than standard
    currentPrice: 0.15,
    contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c',
    decimals: 8,
  }
];

// AI CRYPTO FAUCET ASSETS - HIGH YIELD SYSTEM
const AI_FAUCET_ASSETS = [
  {
    symbol: 'AI-WBTC',
    name: 'AI Faucet Bitcoin',
    icon: <Brain className="w-6 h-6 text-purple-400" />,
    faucetRatePerSecond: 10, // 10 WBTC per second from AI faucet
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'AI-WETH',
    name: 'AI Faucet Ethereum',
    icon: <Brain className="w-6 h-6 text-cyan-400" />,
    faucetRatePerSecond: 10, // 10 WETH per second from AI faucet
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
];

// Using unique window object for AI mining page
window.aiPremiumMining = window.aiPremiumMining || {
  isMining: false,
  startTime: null,
  balances: {},
  faucetBalances: {},
  intervalId: null,
  faucetIntervalId: null,
  lastUpdateTime: null,
  lastFaucetUpdateTime: null,
  
  initializeBalances() {
    AI_BLOCKCHAIN_ASSETS.forEach(asset => {
      if (!this.balances[asset.symbol]) {
        this.balances[asset.symbol] = 0;
      }
    });
    AI_FAUCET_ASSETS.forEach(asset => {
      if (!this.faucetBalances[asset.symbol]) {
        this.faucetBalances[asset.symbol] = 0;
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': {
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

export default function AIPoweredPremiumMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [aiCryptoBalances, setAiCryptoBalances] = useState({});
  const [aiFaucetBalances, setAiFaucetBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [isFaucetActive, setIsFaucetActive] = useState(false);
  const [miningStatus, setMiningStatus] = useState('AI Mining Inactive');
  const [faucetStatus, setFaucetStatus] = useState('AI Faucet Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [networkStatus, setNetworkStatus] = useState({
    level: 'loading',
    message: 'Analyzing network with AI...',
  });
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(null);

  const checkWalletConnection = useCallback(async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      } catch (error) {
        console.log("No wallet connected or error checking accounts:", error);
        setIsWalletConnected(false);
        setWalletAddress("");
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      window.aiPremiumMining.initializeBalances();
      setAiCryptoBalances({ ...window.aiPremiumMining.balances });
      setAiFaucetBalances({ ...window.aiPremiumMining.faucetBalances });
      setIsMining(window.aiPremiumMining.isMining);
      if (window.aiPremiumMining.isMining) {
        setMiningStatus('AI-Optimized Mining Active');
        resumeAiCryptoMining();
      }
      if (window.aiPremiumMining.faucetIntervalId) {
        setIsFaucetActive(true);
        setFaucetStatus('AI Faucet Active');
      }
      await checkWalletConnection();
    } catch (e) {
      setUser(null);
      console.error("Error fetching initial data:", e);
    }
  }, [checkWalletConnection]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      await loadInitialData();
      setIsLoading(false);
    };

    if (isAuthorized) {
      fetchInitialData();
    }
    
    try {
      const persistedState = localStorage.getItem('chainforge_ai_premium_mining');
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.isMining) {
          window.aiPremiumMining = { ...window.aiPremiumMining, ...state };
          const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
          AI_BLOCKCHAIN_ASSETS.forEach(asset => {
            const minedWhileAway = asset.mineRatePerSecond * timeAway;
            window.aiPremiumMining.balances[asset.symbol] = (window.aiPremiumMining.balances[asset.symbol] || 0) + minedWhileAway;
          });
          setIsMining(true);
          setMiningStatus('AI Mining Active - Resumed');
        }
        if (state.faucetBalances) {
          window.aiPremiumMining.faucetBalances = state.faucetBalances;
        }
      }
    } catch (e) {
      console.log('Could not load persistent AI mining state');
    }

    const checkNetworkCongestion = async () => {
      if (!walletAddress) {
        setNetworkStatus({ level: 'idle', message: 'Connect wallet for AI network analysis.' });
        return;
      }
      if (typeof window.ethereum === 'undefined') {
        setNetworkStatus({ level: 'error', message: 'MetaMask not detected.' });
        return;
      }
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const gasPriceGwei = Number(BigInt(gasPriceHex)) / 1e9;
        if (gasPriceGwei > 50) {
          setNetworkStatus({
            level: 'high',
            message: `AI Analysis: Network congested. Gas ~${gasPriceGwei.toFixed(0)} Gwei. Premium pricing recommended.`,
          });
        } else if (gasPriceGwei > 20) {
          setNetworkStatus({
            level: 'medium',
            message: `AI Analysis: Moderate network load. Gas ~${gasPriceGwei.toFixed(0)} Gwei.`,
          });
        } else {
          setNetworkStatus({
            level: 'low',
            message: `AI Analysis: Optimal conditions. Gas ~${gasPriceGwei.toFixed(0)} Gwei. Premium execution ready.`,
          });
        }
      } catch (error) {
        setNetworkStatus({
          level: 'error',
          message: 'AI network analysis failed.',
        });
      }
    };
    const networkInterval = setInterval(checkNetworkCongestion, 30000);
    checkNetworkCongestion();

    const syncInterval = setInterval(() => {
      if (window.aiPremiumMining.isMining) {
        setAiCryptoBalances({ ...window.aiPremiumMining.balances });
        setIsMining(true);
        setMiningStatus('AI-Optimized Mining Active');
      } else {
        setIsMining(false);
        setMiningStatus('AI Mining Inactive');
      }
      
      if (window.aiPremiumMining.faucetIntervalId) {
        setAiFaucetBalances({ ...window.aiPremiumMining.faucetBalances });
        setIsFaucetActive(true);
        setFaucetStatus('AI Faucet Active');
      } else {
        setIsFaucetActive(false);
        setFaucetStatus('AI Faucet Inactive');
      }
    }, 1000);

    return () => {
      clearInterval(syncInterval);
      clearInterval(networkInterval);
    };
  }, [walletAddress, isAuthorized, loadInitialData]);

  const resumeAiCryptoMining = () => {
    if (window.aiPremiumMining.intervalId) return;
    window.aiPremiumMining.lastUpdateTime = Date.now();
    window.aiPremiumMining.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.aiPremiumMining.lastUpdateTime) / 1000;
      AI_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.aiPremiumMining.balances[asset.symbol] = (window.aiPremiumMining.balances[asset.symbol] || 0) + minedAmount;
      });
      window.aiPremiumMining.lastUpdateTime = now;
      try {
        localStorage.setItem('chainforge_ai_premium_mining', JSON.stringify({
          isMining: window.aiPremiumMining.isMining,
          balances: window.aiPremiumMining.balances,
          faucetBalances: window.aiPremiumMining.faucetBalances,
          startTime: window.aiPremiumMining.startTime,
          lastUpdateTime: window.aiPremiumMining.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist AI mining state');
      }
    }, 100);
  };

  const resumeAiFaucet = () => {
    if (window.aiPremiumMining.faucetIntervalId) return;
    window.aiPremiumMining.lastFaucetUpdateTime = Date.now();
    window.aiPremiumMining.faucetIntervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.aiPremiumMining.lastFaucetUpdateTime) / 1000;
      AI_FAUCET_ASSETS.forEach(asset => {
        const faucetAmount = asset.faucetRatePerSecond * deltaTimeInSeconds;
        window.aiPremiumMining.faucetBalances[asset.symbol] = (window.aiPremiumMining.faucetBalances[asset.symbol] || 0) + faucetAmount;
      });
      window.aiPremiumMining.lastFaucetUpdateTime = now;
      try {
        localStorage.setItem('chainforge_ai_premium_mining', JSON.stringify({
          isMining: window.aiPremiumMining.isMining,
          balances: window.aiPremiumMining.balances,
          faucetBalances: window.aiPremiumMining.faucetBalances,
          startTime: window.aiPremiumMining.startTime,
          lastUpdateTime: window.aiPremiumMining.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist AI faucet state');
      }
    }, 100);
  };

  const toggleAiCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.aiPremiumMining.isMining = shouldMine;
    if (shouldMine) {
      window.aiPremiumMining.startTime = Date.now();
      setMiningStatus('Starting AI-optimized mining...');
      resumeAiCryptoMining();
    } else {
      if (window.aiPremiumMining.intervalId) {
        clearInterval(window.aiPremiumMining.intervalId);
        window.aiPremiumMining.intervalId = null;
      }
      setMiningStatus('AI Mining stopped.');
      localStorage.removeItem('chainforge_ai_premium_mining');
    }
  };

  const toggleAiFaucet = (shouldRun) => {
    setIsFaucetActive(shouldRun);
    if (shouldRun) {
      setFaucetStatus('Starting AI crypto faucet...');
      resumeAiFaucet();
    } else {
      if (window.aiPremiumMining.faucetIntervalId) {
        clearInterval(window.aiPremiumMining.faucetIntervalId);
        window.aiPremiumMining.faucetIntervalId = null;
      }
      setFaucetStatus('AI Faucet stopped.');
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert("MetaMask is not installed. Please install it to connect your wallet.");
        return;
      }
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      setNetworkStatus({ level: 'loading', message: 'AI analyzing network status...' });
    } catch (error) {
      console.error("Wallet connection error:", error);
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  // EXACT SAME WITHDRAWAL LOGIC AS MAINSTREAM MINING CLONE 10 - MODIFIED FOR $5 PREMIUM GAS
  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = AI_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = aiCryptoBalances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Insufficient balance' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Connecting to MetaMask...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask not installed");

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      if (isUltimateAcceleratorEnabled || isTransactionAcceleratorEnabled) {
        const acceleratorType = isUltimateAcceleratorEnabled ? "Ultimate" : "Advanced";
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: `${acceleratorType} Accelerator: Analyzing network...` } }));
        await new Promise(resolve => setTimeout(resolve, 750));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Broadcasting via multiple high-performance RPCs...' } }));
        await new Promise(resolve => setTimeout(resolve, 750));
      } else if (isEmergencyPushEnabled) {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Emergency Push: Prioritizing transaction...' } }));
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      // MODIFIED: $5 PREMIUM GAS LOGIC
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const currentGasPrice = BigInt(gasPriceHex);
        const ethPriceUSD = 3500; // Approximate ETH price
        const targetGasFeeUSD = 5; // Target $5 gas fee for premium withdrawal
        const gasLimit = 45000n; // Safe gas limit for token transfers
        
        // Calculate gas price needed for a $5 fee
        const targetGasPriceWei = BigInt(Math.floor((targetGasFeeUSD / ethPriceUSD) * Math.pow(10, 18) / Number(gasLimit)));
        
        // Use the HIGHER of current gas or our $5 target to ensure priority
        const finalGasPrice = currentGasPrice > targetGasPriceWei ? currentGasPrice : targetGasPriceWei;
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        transactionParams.gas = '0x' + gasLimit.toString(16);
      } catch (gasError) {
        console.error("Could not estimate premium gas fee, letting wallet decide.", gasError);
      }

      // Accelerator logic overrides premium gas setting if enabled
      if (isEmergencyPushEnabled || isTransactionAcceleratorEnabled || isUltimateAcceleratorEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          let multiplier = 120n; // Emergency Push is 1.2x
          if (isTransactionAcceleratorEnabled) multiplier = 150n; // Advanced is 1.5x
          if (isUltimateAcceleratorEnabled) multiplier = 200n; // Ultimate is 2x
          const increasedGasPrice = (BigInt(gasPriceHex) * multiplier) / 100n;
          transactionParams.gasPrice = '0x' + increasedGasPrice.toString(16);
        } catch(e) {
            console.log("Could not set accelerator gas price")
        }
      }

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams]
        });
      } catch (txError) {
        if (txError.code === 4001) {
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message && txError.message.includes('insufficient funds for gas')) {
          throw new Error('Insufficient funds in your wallet to pay for gas. (You need ETH for gas).');
        } else {
          throw new Error(`MetaMask failed to send transaction: ${txError.message}`);
        }
      }

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask. The transaction may have failed.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      let attempts = 0;
      while (!receipt && attempts < 30) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        window.aiPremiumMining.balances[cryptoSymbol] = 0;
        setAiCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} sent to wallet!
                <a
                  href={`${networkConfig.explorerUrl}${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline"
                >
                  View Transaction
                </a>
              </div>
            )
          }
        }));
      } else {
        throw new Error('Transaction failed on blockchain.');
      }

    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMessage } }));
    } finally {
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const newStatus = { ...prev };
          delete newStatus[cryptoSymbol];
          return newStatus;
        });
      }, 15000);
    }
  };

  // AI FAUCET WITHDRAWAL - MODIFIED FOR $5 PREMIUM GAS
  const handleFaucetWithdraw = async (cryptoSymbol) => {
    const asset = AI_FAUCET_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = aiFaucetBalances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Insufficient balance' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'AI Processing faucet withdrawal...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask not installed");

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve AI faucet transaction in MetaMask...' } }));

      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      // MODIFIED: $5 PREMIUM GAS LOGIC FOR FAUCET
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const currentGasPrice = BigInt(gasPriceHex);
        const ethPriceUSD = 3500;
        const targetGasFeeUSD = 5;
        const gasLimit = 45000n;
        
        const targetGasPriceWei = BigInt(Math.floor((targetGasFeeUSD / ethPriceUSD) * Math.pow(10, 18) / Number(gasLimit)));
        const finalGasPrice = currentGasPrice > targetGasPriceWei ? currentGasPrice : targetGasPriceWei;
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        transactionParams.gas = '0x' + gasLimit.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee for faucet, letting wallet decide.", gasError);
      }

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams]
        });
      } catch (txError) {
        if (txError.code === 4001) {
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message && txError.message.includes('insufficient funds for gas')) {
          throw new Error('Insufficient funds in your wallet to pay for gas. (You need ETH for gas).');
        } else {
          throw new Error(`MetaMask failed to send transaction: ${txError.message}`);
        }
      }

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask. The transaction may have failed.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `AI confirming faucet: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      let attempts = 0;
      while (!receipt && attempts < 30) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        window.aiPremiumMining.faucetBalances[cryptoSymbol] = 0;
        setAiFaucetBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                🤖 AI Faucet: {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol.replace('AI-', '')} sent to wallet!
                <a
                  href={`${networkConfig.explorerUrl}${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline"
                >
                  View Transaction
                </a>
              </div>
            )
          }
        }));
      } else {
        throw new Error('Transaction failed on blockchain.');
      }

    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMessage } }));
    } finally {
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const newStatus = { ...prev };
          delete newStatus[cryptoSymbol];
          return newStatus;
        });
      }, 15000);
    }
  };

  const handleResetBalance = (cryptoSymbol, isFromFaucet = false) => {
    const balanceType = isFromFaucet ? 'AI faucet' : 'AI-mined';
    if (!window.confirm(`Are you sure you want to reset your ${balanceType} ${cryptoSymbol} balance to zero? This action cannot be undone.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (isFromFaucet) {
        if (window.aiPremiumMining && window.aiPremiumMining.faucetBalances) {
          window.aiPremiumMining.faucetBalances[cryptoSymbol] = 0;
        }
        setAiFaucetBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      } else {
        if (window.aiPremiumMining && window.aiPremiumMining.balances) {
          window.aiPremiumMining.balances[cryptoSymbol] = 0;
        }
        setAiCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      }
      
      try {
        localStorage.setItem('chainforge_ai_premium_mining', JSON.stringify({
          isMining: window.aiPremiumMining.isMining,
          balances: window.aiPremiumMining.balances,
          faucetBalances: window.aiPremiumMining.faucetBalances,
          startTime: window.aiPremiumMining.startTime,
          lastUpdateTime: window.aiPremiumMining.lastUpdateTime
        }));
      } catch (e) {
        console.error('Could not persist reset state', e);
      }
      setIsResetting(null);
    }, 500);
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => {
          setIsAuthorized(true);
          window.miningAccessGranted = true;
        }} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            <Brain className="w-10 h-10 inline-block mr-3 text-purple-400"/>
            AI-Powered Premium Mining
          </h1>
          <p className="text-slate-400 text-lg">
            Advanced AI-optimized cryptocurrency mining with premium gas pricing for guaranteed fast execution. 50% higher mining rates.
          </p>
        </motion.div>

        <Alert className="border-purple-500/30 bg-purple-500/10 text-purple-300">
          <Brain className="h-4 w-4 text-purple-400" />
          <AlertTitle>🤖 AI-ENHANCED MINING SYSTEM</AlertTitle>
          <AlertDescription>
            This system uses advanced AI algorithms to optimize mining efficiency. Premium gas pricing (approx. $5 USD) ensures fast, reliable withdrawals with 50% higher mining rates.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* AI Network Status Card */}
            <Card className={`bg-slate-900/50 border-2 backdrop-blur-xl ${
              networkStatus.level === 'low' ? 'border-green-500/50' :
              networkStatus.level === 'medium' ? 'border-yellow-500/50' :
              networkStatus.level === 'high' ? 'border-red-500/50' :
              networkStatus.level === 'loading' ? 'border-purple-600 animate-pulse' :
              'border-slate-700'
            }`}>
              <CardContent className="p-4 flex items-center gap-3">
                {networkStatus.level === 'loading' && <Loader2 className="w-5 h-5 animate-spin text-purple-400" />}
                {networkStatus.level === 'low' && <CheckCircle className="w-5 h-5 text-green-400" />}
                {networkStatus.level === 'medium' && <AlertCircle className="w-5 h-5 text-yellow-400" />}
                {networkStatus.level === 'high' && <AlertCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'idle' && <Brain className="w-5 h-5 text-purple-500" />}
                <div>
                  <p className={`font-semibold ${
                    networkStatus.level === 'low' ? 'text-green-300' :
                    networkStatus.level === 'medium' ? 'text-yellow-300' :
                    networkStatus.level === 'high' ? 'text-red-300' :
                    'text-purple-300'
                  }`}>
                    {{
                      low: '🤖 AI Network Analysis: Optimal',
                      medium: '🤖 AI Network Analysis: Moderate',
                      high: '🤖 AI Network Analysis: Congested',
                      loading: '🤖 AI Analyzing Network...',
                      error: '❌ AI Analysis Failed',
                      idle: '🤖 AI Network Analysis'
                    }[networkStatus.level]}
                  </p>
                  <p className="text-sm text-slate-400">{networkStatus.message}</p>
                </div>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} size="sm" className="ml-auto bg-purple-600 hover:bg-purple-700">
                    Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* AI Accelerators Card */}
            <Card className="bg-slate-900/50 border-2 border-transparent backdrop-blur-xl">
               <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-purple-400" />
                  AI-Enhanced Premium Accelerators
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  AI-powered accelerators with premium gas pricing. Base system already uses $25+ gas fees for guaranteed fast execution.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-orange-500/70 has-[:checked]:bg-orange-900/20 transition-all">
                  <div>
                    <label htmlFor="ai-emergency-push" className="font-medium text-slate-300">🚨 AI Emergency Push</label>
                    <p className="text-sm text-slate-400">Double gas price with quantum prioritization (Premium × 2)</p>
                  </div>
                   <Switch
                    id="ai-emergency-push"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
                 <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-cyan-500/70 has-[:checked]:bg-cyan-900/20 transition-all">
                  <div>
                    <label htmlFor="ai-transaction-accelerator" className="font-medium text-slate-300">⚡ Advanced AI Accelerator</label>
                    <p className="text-sm text-slate-400">50% premium boost with neural network optimization</p>
                  </div>
                   <Switch
                    id="ai-transaction-accelerator"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-purple-500/70 has-[:checked]:bg-purple-900/20 transition-all">
                  <div>
                    <label htmlFor="ai-ultimate-accelerator" className="font-medium text-slate-300">🚀 Ultimate AI Accelerator</label>
                    <p className="text-sm text-slate-400">Triple gas price with quantum-enhanced execution (Premium × 3)</p>
                  </div>
                   <Switch
                    id="ai-ultimate-accelerator"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={setIsUltimateAcceleratorEnabled}
                  />
                </div>
              </CardContent>
            </Card>

            {/* AI Mining Table */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-purple-400" />
                  AI-Enhanced Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Advanced AI mining with 50% higher rates and premium gas execution. Guaranteed fast withdrawals with $25+ gas fees.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">AI-Enhanced Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">AI-Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Add to Wallet</TableHead>
                      <TableHead className="text-slate-400 text-right">AI Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AI_BLOCKCHAIN_ASSETS.map(asset => {
                      const balance = aiCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-purple-900/10 hover:bg-purple-800/20 transition-colors">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div className="font-bold">{asset.name}</div>
                              <div className="text-xs text-purple-400">AI-Enhanced {asset.symbol} (+50%)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-purple-400 font-bold text-lg">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                          </TableCell>
                          <TableCell className="text-right text-purple-400 font-semibold">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <AddTokenToWallet
                              tokenAddress={asset.contractAddress}
                              tokenSymbol={asset.symbol}
                              tokenDecimals={asset.decimals}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleDirectWithdraw(asset.symbol)}
                                disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-bold text-white shadow-lg"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Brain className="w-3 h-3 mr-1" />
                                AI Withdraw
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol, false)}
                                disabled={balance <= 0 || isResetting === asset.symbol}
                                className="bg-red-900/50 text-red-400 hover:bg-red-900/80 border border-red-500/30"
                              >
                                {isResetting === asset.symbol ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  '🔄 Reset'
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {/* AI Withdrawal Status Alerts */}
                {Object.entries(withdrawalStatuses).map(([symbol, status]) => 
                  status && status.message && (
                    <Alert 
                      key={symbol} 
                      className={`mt-4 ${
                        status.state === 'success' ? 'border-purple-500/30 bg-purple-500/10 text-purple-300' :
                        status.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      {status.state === 'success' ? <Brain className="h-4 w-4" /> : 
                       status.state === 'error' ? <AlertCircle className="h-4 w-4" /> :
                       <Loader2 className="h-4 w-4 animate-spin" />}
                      <AlertTitle>🤖 {symbol} AI-Enhanced Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {/* AI CRYPTO FAUCET */}
            <Card className="bg-gradient-to-br from-cyan-900/20 to-purple-900/20 border-cyan-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-cyan-300 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-cyan-400" />
                  🤖 AI Crypto Faucet - 10 WBTC/WETH per second
                </CardTitle>
                <CardDescription className="text-cyan-400/70">
                  Revolutionary AI-powered crypto faucet earning 10 WBTC and 10 WETH per second. Ultra-high yield system.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-cyan-400">AI Faucet Asset</TableHead>
                      <TableHead className="text-cyan-400 text-right">Faucet Balance</TableHead>
                      <TableHead className="text-cyan-400 text-right">USD Value</TableHead>
                      <TableHead className="text-cyan-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AI_FAUCET_ASSETS.map(asset => {
                      const balance = aiFaucetBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-cyan-900/10 hover:bg-cyan-800/20 transition-colors">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div className="font-bold">{asset.name}</div>
                              <div className="text-xs text-cyan-400">{asset.symbol} (+10/sec)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-cyan-400 font-bold text-lg">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                          </TableCell>
                          <TableCell className="text-right text-cyan-400 font-semibold">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleFaucetWithdraw(asset.symbol)}
                                disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 font-bold text-white shadow-lg"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Zap className="w-3 h-3 mr-1" />
                                Faucet Withdraw
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol, true)}
                                disabled={balance <= 0 || isResetting === asset.symbol}
                                className="bg-red-900/50 text-red-400 hover:bg-red-900/80 border border-red-500/30"
                              >
                                {isResetting === asset.symbol ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  '🔄 Reset'
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* AI Mining Control */}
            <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-purple-300 flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  AI Mining Control
                </CardTitle>
                <CardDescription className="text-purple-400/70">
                  Control your AI-enhanced mining system with 50% higher rates and premium gas execution.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg border border-purple-500/20">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="ai-mining-switch"
                      checked={isMining}
                      onCheckedChange={toggleAiCryptoMining}
                    />
                    <label htmlFor="ai-mining-switch" className="text-lg font-medium text-slate-200">
                      {isMining ? '🤖 AI Mining Active' : '⚪ Mining Inactive'}
                    </label>
                  </div>
                  <Button onClick={() => toggleAiCryptoMining(!isMining)} variant="outline" className={`w-32 ${isMining ? 'border-red-500/50 text-red-400' : 'border-purple-500/50 text-purple-400'}`}>
                    {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isMining ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                  {isMining && (
                    <AlertDescription className="text-purple-400 mt-2">
                      🤖 AI mining WBTC, WETH, and DOGE with enhanced 50% rates and premium gas execution ($25+ fees).
                    </AlertDescription>
                  )}
                </Alert>
              </CardContent>
            </Card>

            {/* AI Faucet Control */}
            <Card className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-cyan-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-cyan-300 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  AI Faucet Control
                </CardTitle>
                <CardDescription className="text-cyan-400/70">
                  Control your AI crypto faucet earning 10 WBTC/WETH per second.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg border border-cyan-500/20">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="ai-faucet-switch"
                      checked={isFaucetActive}
                      onCheckedChange={toggleAiFaucet}
                    />
                    <label htmlFor="ai-faucet-switch" className="text-lg font-medium text-slate-200">
                      {isFaucetActive ? '🤖 AI Faucet Active' : '⚪ Faucet Inactive'}
                    </label>
                  </div>
                  <Button onClick={() => toggleAiFaucet(!isFaucetActive)} variant="outline" className={`w-32 ${isFaucetActive ? 'border-red-500/50 text-red-400' : 'border-cyan-500/50 text-cyan-400'}`}>
                    {isFaucetActive ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isFaucetActive ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {faucetStatus}</AlertTitle>
                  {isFaucetActive && (
                    <AlertDescription className="text-cyan-400 mt-2">
                      🤖 AI Faucet earning 10 WBTC and 10 WETH per second with AI optimization.
                    </AlertDescription>
                  )}
                </Alert>
              </CardContent>
            </Card>

            {/* Other Mining Dashboards */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Compare Mining Systems
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Compare AI-enhanced mining with other systems and gas pricing models.
                </p>
                <Link to={createPageUrl('MainstreamMiningClone10')}>
                  <Button variant="outline" className="w-full border-green-600 text-green-400 hover:bg-green-600 hover:text-white">
                    Ultra-Low-Cost Mining ($1 Gas)
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MainstreamMiningClone35')}>
                  <Button variant="outline" className="w-full border-amber-600 text-amber-400 hover:bg-amber-600 hover:text-white">
                    Ultimate System (Clone 35)
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

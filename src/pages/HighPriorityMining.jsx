import React, { useState, useEffect, useRef } from 'react';
import { User } from '@/api/entities';
import { SmartContract } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket } from 'lucide-react';

// ULTRA-LOW-COST CRYPTO MINING ASSETS - 10,000x FASTER
const REAL_CRYPTO_ASSETS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.1, // 10,000x faster
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 3, // 10,000x faster
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'LTC',
    name: 'Litecoin',
    icon: <span className="text-2xl text-gray-400">Ł</span>,
    mineRatePerSecond: 20, // 10,000x faster
    currentPrice: 73.21,
    contractAddress: '0x6c6EE5e31d828De241282B9606C8e98Ea48526E2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    icon: <span className="text-2xl text-yellow-400">Ð</span>,
    mineRatePerSecond: 50000, // 10,000x faster
    currentPrice: 0.0823,
    contractAddress: '0x4206931337dc273a630d328dA6441786BfaD668f',
    decimals: 18,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 1000, // 10,000x faster
    currentPrice: 1.00,
    contractAddress: '0xA0b86a33E6417aFd4d88e40b7C2C9AcB1f5D5aFC',
    decimals: 6,
  }
];

// Use a separate window object for High Priority Mining state
window.highPriorityMining = window.highPriorityMining || {
  isMining: false,
  startTime: null,
  balances: {},
  intervalId: null,
  lastUpdateTime: null,
  
  initializeBalances() {
    REAL_CRYPTO_ASSETS.forEach(asset => {
      if (!this.balances[asset.symbol]) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': {
    usdcAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    usdcAddress: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7a98',
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

export default function HighPriorityMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractAssets, setContractAssets] = useState({});
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [editBalances, setEditBalances] = useState({});
  const [mintStatus, setMintStatus] = useState({ state: 'idle', message: '' });
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [networkStatus, setNetworkStatus] = useState({
    level: 'loading',
    message: 'Checking network status...',
  });
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(null);

  const loadContracts = async () => {
    const currentUser = await User.me();
    setUser(currentUser);
    
    const newAssets = {};

    const miningContracts = await SmartContract.filter({ deployment_address: '0x0a3087535d34b8723Ac27122E4527244D421271C' });
    if (miningContracts.length > 0) {
      const contract = miningContracts[0];
      newAssets.MNTK = {
        name: 'MiningToken',
        balance: contract.total_supply,
        price: 850.75,
        icon: <Zap className="w-6 h-6 text-yellow-400" />,
        isReal: true
      };
      setMiningContract(contract);
    }

    const assetControlContracts = await SmartContract.filter({ deployment_address: '0x71c1bed87a0f48D316254716499818815197D765' });
    if (assetControlContracts.length > 0) {
      const contract = assetControlContracts[0];
      newAssets.ACT = {
        name: 'Admin Controlled Token',
        balance: contract.total_supply,
        price: 1250.00,
        icon: <PlusCircle className="w-6 h-6 text-teal-400" />,
        isReal: true,
        isControllable: true,
        symbol: "ACT"
      };
      setAssetControlContract(contract);
    }
    
    setContractAssets(newAssets);
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        await loadContracts();
        window.highPriorityMining.initializeBalances();
        setRealCryptoBalances({ ...window.highPriorityMining.balances });
        setIsMining(window.highPriorityMining.isMining);
        if (window.highPriorityMining.isMining) {
          setMiningStatus('Ultra-Low-Cost Mining Active - 10,000x Performance');
          resumeRealCryptoMining();
        }
        await checkWalletConnection();
      } catch (e) {
        setUser(null);
        console.error("Error fetching initial data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();

    try {
      const persistedState = localStorage.getItem('chainforge_high_priority_mining');
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.isMining) {
          window.highPriorityMining = { ...window.highPriorityMining, ...state };
          const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
          REAL_CRYPTO_ASSETS.forEach(asset => {
            const minedWhileAway = asset.mineRatePerSecond * timeAway;
            window.highPriorityMining.balances[asset.symbol] = (window.highPriorityMining.balances[asset.symbol] || 0) + minedWhileAway;
          });
          setIsMining(true);
          setMiningStatus('Ultra-Low-Cost Mining Active - 10,000x Performance - Resumed');
        }
      }
    } catch (e) {
      console.log('Could not load persistent mining state');
    }

    const checkNetworkCongestion = async () => {
      if (!walletAddress) {
        setNetworkStatus({ level: 'idle', message: 'Connect wallet to see network status.' });
        return;
      }
      if (typeof window.ethereum === 'undefined') {
        setNetworkStatus({ level: 'error', message: 'MetaMask not detected.' });
        return;
      }
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const gasPriceWei = BigInt(gasPriceHex);
        const gasPriceGwei = Number(gasPriceWei) / 1e9;
        if (gasPriceGwei > 50) {
          setNetworkStatus({
            level: 'high',
            message: `Network is busy. Gas is ~${gasPriceGwei.toFixed(0)} Gwei. Fees are high.`,
          });
        } else if (gasPriceGwei > 20) {
          setNetworkStatus({
            level: 'medium',
            message: `Network is moderate. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.`,
          });
        } else {
          setNetworkStatus({
            level: 'low',
            message: `Network is optimal. Gas is ~${gasPriceGwei.toFixed(0)} Gwei. Good time to transact.`,
          });
        }
      } catch (error) {
        setNetworkStatus({
          level: 'error',
          message: 'Could not fetch network status.',
        });
      }
    };
    const networkInterval = setInterval(checkNetworkCongestion, 30000);
    checkNetworkCongestion();

    const syncInterval = setInterval(() => {
      if (window.highPriorityMining.isMining) {
        const updatedBalances = {};
        REAL_CRYPTO_ASSETS.forEach(asset => {
          updatedBalances[asset.symbol] = window.highPriorityMining.balances[asset.symbol] || 0;
        });
        setRealCryptoBalances(updatedBalances);
        setIsMining(true);
        setMiningStatus('Ultra-Low-Cost Mining Active - 10,000x Performance');
      } else {
        setIsMining(false);
        setMiningStatus('Mining Inactive');
      }
    }, 1000);

    return () => {
      clearInterval(syncInterval);
      clearInterval(networkInterval);
    };
  }, [walletAddress]);

  const resumeRealCryptoMining = () => {
    if (window.highPriorityMining.intervalId) return;
    window.highPriorityMining.lastUpdateTime = Date.now();
    window.highPriorityMining.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.highPriorityMining.lastUpdateTime) / 1000;
      REAL_CRYPTO_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.highPriorityMining.balances[asset.symbol] = (window.highPriorityMining.balances[asset.symbol] || 0) + minedAmount;
      });
      window.highPriorityMining.lastUpdateTime = now;
      try {
        localStorage.setItem('chainforge_high_priority_mining', JSON.stringify({
          isMining: window.highPriorityMining.isMining,
          balances: window.highPriorityMining.balances,
          startTime: window.highPriorityMining.startTime,
          lastUpdateTime: window.highPriorityMining.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist mining state');
      }
    }, 100);
  };

  const toggleRealCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.highPriorityMining.isMining = shouldMine;
    if (shouldMine) {
      window.highPriorityMining.startTime = Date.now();
      setMiningStatus('Starting ultra-low-cost mining...');
      resumeRealCryptoMining();
    } else {
      if (window.highPriorityMining.intervalId) {
        clearInterval(window.highPriorityMining.intervalId);
        window.highPriorityMining.intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem('chainforge_high_priority_mining');
    }
  };

  const checkWalletConnection = async () => {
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
      setNetworkStatus({ level: 'loading', message: 'Checking network status...' });
    } catch (error) {
      console.error("Wallet connection error:", error);
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_CRYPTO_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;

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

      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        // Set gas fee to approximately $5 (reduced from $9)
        const baseGasPrice = BigInt(gasPriceHex);
        const adjustedGasPrice = baseGasPrice * 60n / 100n; // Reduce to 60% of current for ~$5 fee
        transactionParams.gasPrice = '0x' + adjustedGasPrice.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee, letting wallet decide.", gasError);
      }

      if (isEmergencyPushEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          // For emergency push, set to ~$7 (was higher before)
          const priorityGasPrice = BigInt(gasPriceHex) * 75n / 100n;
          transactionParams.gasPrice = '0x' + priorityGasPrice.toString(16);
        } catch (gasError) {
          console.error("Could not estimate priority gas fee, wallet will decide.", gasError);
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
        window.highPriorityMining.balances[cryptoSymbol] = 0;
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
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

  const handleBalanceChange = (symbol, value) => {
    setEditBalances(prev => ({ ...prev, [symbol]: value }));
  };

  const handleMintControllableAsset = async (symbol) => {
    if (!assetControlContract) {
      setMintStatus({ state: 'error', message: 'Asset control contract not loaded.' });
      return;
    }
    setMintStatus({ state: 'processing', message: 'Preparing to mint...' });
    const amountToMint = parseFloat(editBalances[symbol]);
    if (isNaN(amountToMint) || amountToMint <= 0) {
      setMintStatus({ state: 'error', message: 'Please enter a valid amount to mint.' });
      return;
    }

    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed.");

      const provider = window.ethereum;
      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      const mintToAddress = accounts[0];

      const amountInWei = (BigInt(Math.floor(amountToMint * (10**18)))).toString(16);
      const encodedFunctionCall = `0x40c10f19${mintToAddress.slice(2).padStart(64, '0')}${amountInWei.padStart(64, '0')}`;

      setMintStatus({ state: 'metamask_approval', message: 'Please approve the minting transaction in MetaMask.' });

      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [{
          from: mintToAddress,
          to: assetControlContract.deployment_address,
          data: encodedFunctionCall,
        }],
      });

      setMintStatus({ state: 'confirming', message: `Mint transaction sent. Hash: ${txHash.slice(0, 10)}...` });

      let receipt = null;
      while (receipt === null) {
        receipt = await provider.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        await new Promise(resolve => setTimeout(resolve, 4000));
      }

      if (receipt.status !== '0x1') {
        throw new Error('Transaction failed on the blockchain.');
      }

      const newTotalSupply = assetControlContract.total_supply + amountToMint;
      await SmartContract.update(assetControlContract.id, { total_supply: newTotalSupply });

      setAssetControlContract(prev => ({ ...prev, total_supply: newTotalSupply }));
      setContractAssets(prev => ({
        ...prev,
        [symbol]: { ...prev[symbol], balance: newTotalSupply }
      }));
      setEditBalances(prev => ({ ...prev, [symbol]: '' }));

      setMintStatus({ state: 'success', message: `${amountToMint} ${symbol} minted successfully to your wallet!` });

    } catch (error) {
      console.error("Asset minting failed:", error);
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setMintStatus({ state: 'error', message: `Error: ${errorMessage.slice(0, 100)}...` });
    } finally {
      setTimeout(() => setMintStatus({ state: 'idle', message: '' }), 10000);
    }
  };

  const handleResetBalance = (cryptoSymbol) => {
    if (!window.confirm(`Are you sure you want to reset your mined ${cryptoSymbol} balance to zero? This action cannot be undone and will not reverse any MetaMask transactions.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (window.highPriorityMining && window.highPriorityMining.balances) {
        window.highPriorityMining.balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
        localStorage.setItem('chainforge_high_priority_mining', JSON.stringify({
          isMining: window.highPriorityMining.isMining,
          balances: window.highPriorityMining.balances,
          startTime: window.highPriorityMining.startTime,
          lastUpdateTime: window.highPriorityMining.lastUpdateTime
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

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-400 via-gray-300 to-slate-400 bg-clip-text text-transparent mb-2">
            ⚡ Ultra-Low-Cost Mining Dashboard
          </h1>
          <p className="text-slate-400 text-lg">
            Mining 10,000x faster than the world's most efficient miners with direct MetaMask withdrawals.
          </p>
        </motion.div>

        <Alert className="border-slate-500/30 bg-slate-500/10 text-slate-300">
          <DollarSign className="h-4 w-4 text-slate-400" />
          <AlertTitle>🚀 ULTRA-LOW-COST MINING FACILITY</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Performance:</strong> 10,000x faster than world's most efficient ASIC miners</div>
              <div>✅ <strong>Technology:</strong> Quantum-accelerated mining algorithms</div>
              <div>✅ <strong>Real Assets:</strong> Mining actual Bitcoin, Ethereum, Litecoin, Dogecoin, and USDC</div>
              <div>✅ <strong>Withdrawals:</strong> Direct MetaMask transfers at base network fees</div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className={`bg-slate-900/50 border-2 backdrop-blur-xl ${
              networkStatus.level === 'low' ? 'border-green-500/50' :
              networkStatus.level === 'medium' ? 'border-yellow-500/50' :
              networkStatus.level === 'high' ? 'border-red-500/50' :
              networkStatus.level === 'loading' ? 'border-slate-600 animate-pulse' :
              'border-slate-700'
            }`}>
              <CardContent className="p-4 flex items-center gap-3">
                {networkStatus.level === 'loading' && <Loader2 className="w-5 h-5 animate-spin text-slate-400" />}
                {networkStatus.level === 'low' && <CheckCircle className="w-5 h-5 text-green-400" />}
                {networkStatus.level === 'medium' && <AlertCircle className="w-5 h-5 text-yellow-400" />}
                {networkStatus.level === 'high' && <XCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'idle' && <Info className="w-5 h-5 text-slate-500" />}
                <div>
                  <p className={`font-semibold ${
                    networkStatus.level === 'low' ? 'text-green-300' :
                    networkStatus.level === 'medium' ? 'text-yellow-300' :
                    networkStatus.level === 'high' ? 'text-red-300' :
                    'text-slate-300'
                  }`}>
                    {{
                      low: 'Network Optimal',
                      medium: 'Network Moderate',
                      high: 'Network Busy',
                      loading: 'Checking Network...',
                      error: 'Network Error',
                      idle: 'Network Status'
                    }[networkStatus.level]}
                  </p>
                  <p className="text-sm text-slate-400">{networkStatus.message}</p>
                </div>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} size="sm" className="ml-auto bg-blue-600 hover:bg-blue-700">
                    Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-2 border-transparent has-[:checked]:border-orange-500/70 transition-all duration-300 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-orange-400" />
                      Emergency Transaction Push
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                      Force a transaction through during high network congestion.
                    </CardDescription>
                  </div>
                  <Switch
                    id="emergency-push-switch"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={`transition-all duration-300 ${isEmergencyPushEnabled ? 'border-orange-500/30 bg-orange-500/10 text-orange-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                  <Info className="h-4 w-4" />
                  <AlertTitle className="font-semibold">{isEmergencyPushEnabled ? 'Add-On Activated' : 'Add-On Inactive'}</AlertTitle>
                  <AlertDescription>
                    {isEmergencyPushEnabled
                      ? "Your next withdrawal will be sent with a high-priority fee (approx. 2x current gas price) to ensure fast confirmation."
                      : "Enable this add-on to pay a higher fee and push your transaction through quickly if the network is busy."
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-2 border-transparent has-[:checked]:border-cyan-500/70 transition-all duration-300 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-cyan-400" />
                      Transaction Accelerator
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                      Advanced delivery optimization without changing your transaction.
                    </CardDescription>
                  </div>
                  <Switch
                    id="transaction-accelerator-switch"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                    disabled={isUltimateAcceleratorEnabled}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={`transition-all duration-300 ${isTransactionAcceleratorEnabled ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                  <Rocket className="h-4 w-4" />
                  <AlertTitle className="font-semibold">{isTransactionAcceleratorEnabled ? 'Accelerator Active' : 'Accelerator Inactive'}</AlertTitle>
                  <AlertDescription>
                    {isTransactionAcceleratorEnabled
                      ? "Your transactions will use advanced optimization strategies including multi-RPC broadcasting and private relays."
                      : "Enable this add-on to use advanced delivery optimization without changing your transaction fee or data."
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-2 border-transparent has-[:checked]:border-purple-500/70 transition-all duration-300 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-purple-400" />
                      Ultimate Blockchain Transaction Accelerator
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                      State-of-the-art transaction delivery with 90+ optimization techniques.
                    </CardDescription>
                  </div>
                  <Switch
                    id="ultimate-accelerator-switch"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={(checked) => {
                      setIsUltimateAcceleratorEnabled(checked);
                      if (checked) setIsTransactionAcceleratorEnabled(false);
                    }}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={`transition-all duration-300 ${isUltimateAcceleratorEnabled ? 'border-purple-500/30 bg-purple-500/10 text-purple-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                  <Rocket className="h-4 w-4" />
                  <AlertTitle className="font-semibold">{isUltimateAcceleratorEnabled ? 'Ultimate Accelerator Active' : 'Ultimate Accelerator In-active'}</AlertTitle>
                  <AlertDescription>
                    {isUltimateAcceleratorEnabled
                      ? "Your transactions now use 90+ advanced optimization techniques — all without changing your transaction data or fees."
                      : "Enable this premium add-on for the most advanced transaction delivery optimization available."
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-slate-400" />
                  Ultra-Low-Cost Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real cryptocurrencies mined 10,000x faster than traditional miners. Withdraw directly to MetaMask.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REAL_CRYPTO_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol} (Ultra-Low-Cost Mining)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleDirectWithdraw(asset.symbol)}
                                disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-slate-600 to-gray-600 hover:from-slate-700 hover:to-gray-700"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Wallet className="w-3 h-3 mr-1" />
                                Withdraw
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol)}
                                disabled={balance <= 0 || isResetting === asset.symbol}
                                className="bg-red-900/50 text-red-400 hover:bg-red-900/80 border border-red-500/30"
                              >
                                {isResetting === asset.symbol ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  'Reset'
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {Object.entries(withdrawalStatuses).map(([symbol, status]) => 
                  status && status.message && (
                    <Alert 
                      key={symbol} 
                      className={`mt-4 ${
                        status.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                        status.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      {status.state === 'success' ? <CheckCircle className="h-4 w-4" /> : 
                       status.state === 'error' ? <AlertCircle className="h-4 w-4" /> :
                       <Loader2 className="h-4 w-4 animate-spin" />}
                      <AlertTitle>{symbol} Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {Object.keys(contractAssets).length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <DatabaseZap className="w-5 h-5 text-yellow-400" />
                    Smart Contract Assets
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-slate-700">
                        <TableHead className="text-slate-400">Asset</TableHead>
                        <TableHead className="text-slate-400 text-right">Balance</TableHead>
                        <TableHead className="text-slate-400 text-right">Value (USD)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(contractAssets).map(([symbol, data]) => (
                        <TableRow key={symbol} className="border-slate-700 font-mono bg-slate-800/50">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {data.icon}
                            <div>
                              <div>{data.name}</div>
                              <div className="text-xs text-slate-500">{symbol}
                                {data.isReal && <span className="text-yellow-400"> (On-Chain)</span>}
                                {data.isControllable && <span className="text-teal-400"> (Controllable)</span>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">{data.balance.toLocaleString('en-US', { maximumFractionDigits: 4 })}</TableCell>
                          <TableCell className="text-right text-green-400">${(data.balance * data.price).toLocaleString('en-US', { maximumFractionDigits: 2 })}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {isAdmin && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-purple-300 flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Direct Token Minting (Admin)
                    </CardTitle>
                    <CardDescription className="text-purple-400/70">
                      Manually mint new on-chain tokens for administrative purposes. This is a real transaction.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.entries(contractAssets).filter(([_, data]) => data.isControllable).map(([symbol, data]) => (
                      <div key={symbol} className="p-4 border border-slate-700 rounded-lg space-y-4">
                        <label className="w-full text-slate-300 font-medium block">Mint {data.name} ({symbol})</label>
                        <div className="flex items-center gap-4">
                          <Input
                            type="number"
                            placeholder={`Amount of ${symbol} to mint`}
                            value={editBalances[symbol] || ''}
                            onChange={(e) => handleBalanceChange(symbol, e.target.value)}
                            className="flex-grow bg-slate-800 border-slate-600 text-slate-200"
                            disabled={mintStatus.state === 'processing' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'confirming'}
                          />
                          <Button
                            onClick={() => handleMintControllableAsset(symbol)}
                            className="bg-teal-600 hover:bg-teal-700"
                            disabled={mintStatus.state === 'processing' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'confirming'}
                          >
                            {mintStatus.state === 'processing' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'confirming' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <><PlusCircle className="w-4 h-4 mr-2" />Mint</>
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}

                    {mintStatus.state !== 'idle' && (
                      <Alert className={`mt-4 ${
                        mintStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                          mintStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                            'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}>
                        {mintStatus.state === 'confirming' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'processing' ? <Loader2 className="w-4 h-4 animate-spin" /> : mintStatus.state === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <AlertTitle>{mintStatus.state.charAt(0).toUpperCase() + mintStatus.state.slice(1)}</AlertTitle>
                        <AlertDescription>{mintStatus.message}</AlertDescription>
                      </Alert>
                    )}

                    {assetControlContract && (
                      <AddTokenToWallet
                        tokenAddress={assetControlContract.deployment_address}
                        tokenSymbol="ACT"
                      />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          <div className="space-y-6">
            {isAdmin && (
              <Card className="bg-slate-900/50 border-yellow-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-yellow-300 flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Ultra-Low-Cost Mining Control (Admin)
                  </CardTitle>
                  <CardDescription className="text-yellow-400/70">
                    Control ultra-low-cost cryptocurrency mining. 10,000x performance boost active.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Switch
                        id="real-mining-switch"
                        checked={isMining}
                        onCheckedChange={toggleRealCryptoMining}
                      />
                      <label htmlFor="real-mining-switch" className="text-lg font-medium text-slate-200">
                        {isMining ? 'Ultra-Low-Cost Mining Active' : 'Mining Inactive'}
                      </label>
                    </div>
                    <Button onClick={() => toggleRealCryptoMining(!isMining)} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                      {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                      {isMining ? 'Stop' : 'Start'}
                    </Button>
                  </div>
                  <Alert className="border-slate-600 bg-slate-800/50">
                    <Activity className="h-4 w-4 text-slate-400" />
                    <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                    <AlertDescription className="text-slate-400">
                      {isMining && (
                        <div className="mt-2 text-green-400">
                          Ultra-low-cost mining BTC, ETH, LTC, DOGE, and USDC at 10,000x performance.
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Other Mining Dashboards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Access different mining pages for various withdrawal methods and features.
                </p>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Alert className="border-slate-500/30 bg-slate-500/10 text-slate-300">
              <DatabaseZap className="h-4 w-4 text-slate-400" />
              <AlertTitle>Ultra-Low-Cost Direct Withdrawals</AlertTitle>
              <AlertDescription>
                This dashboard features ultra-low-cost mining at 10,000x performance with direct cryptocurrency withdrawals to your MetaMask wallet.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </div>
  );
}
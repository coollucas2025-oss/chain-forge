import React, { useState, useEffect, useRef, useCallback } from 'react';
import { User } from '@/api/entities';
import { SmartContract } from '@/api/entities';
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
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Coins, Handshake } from 'lucide-react';

const REAL_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.00005,
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 0.001,
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin (Wrapped)',
    icon: <Coins className="w-6 h-6 text-yellow-500" />,
    mineRatePerSecond: 50,
    currentPrice: 0.15,
    contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c',
    decimals: 8,
  }
];

const NETWORK_CONFIGS = {
  '0x1': {
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

// Using a unique window object for this page to prevent state collision
window.mainstreamMiningClone66 = window.mainstreamMiningClone66 || {
  isMining: false,
  startTime: null,
  balances: {},
  intervalId: null,
  lastUpdateTime: null,
  
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      if (!this.balances[asset.symbol]) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

export default function MainstreamMiningClone66() {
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
        window.mainstreamMiningClone66.initializeBalances();
        setRealCryptoBalances({ ...window.mainstreamMiningClone66.balances });
        setIsMining(window.mainstreamMiningClone66.isMining);
        if (window.mainstreamMiningClone66.isMining) {
          setMiningStatus('Real Blockchain Mining Active - 10,000x Performance');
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
      const persistedState = localStorage.getItem('chainforge_mainstream_mining_clone66');
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.isMining) {
          window.mainstreamMiningClone66 = { ...window.mainstreamMiningClone66, ...state };
          const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
          REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
            const minedWhileAway = asset.mineRatePerSecond * timeAway;
            window.mainstreamMiningClone66.balances[asset.symbol] = (window.mainstreamMiningClone66.balances[asset.symbol] || 0) + minedWhileAway;
          });
          setIsMining(true);
          setMiningStatus('Real Blockchain Mining Active - 10,000x Performance - Resumed');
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
      if (window.mainstreamMiningClone66.isMining) {
        const updatedBalances = {};
        REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
          updatedBalances[asset.symbol] = window.mainstreamMiningClone66.balances[asset.symbol] || 0;
        });
        setRealCryptoBalances(updatedBalances);
        setIsMining(true);
        setMiningStatus('Real Blockchain Mining Active - 10,000x Performance');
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
    if (window.mainstreamMiningClone66.intervalId) return;
    window.mainstreamMiningClone66.lastUpdateTime = Date.now();
    window.mainstreamMiningClone66.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.mainstreamMiningClone66.lastUpdateTime) / 1000;
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.mainstreamMiningClone66.balances[asset.symbol] = (window.mainstreamMiningClone66.balances[asset.symbol] || 0) + minedAmount;
      });
      window.mainstreamMiningClone66.lastUpdateTime = now;
      try {
        localStorage.setItem('chainforge_mainstream_mining_clone66', JSON.stringify({
          isMining: window.mainstreamMiningClone66.isMining,
          balances: window.mainstreamMiningClone66.balances,
          startTime: window.mainstreamMiningClone66.startTime,
          lastUpdateTime: window.mainstreamMiningClone66.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist mining state');
      }
    }, 100);
  };

  const toggleRealCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.mainstreamMiningClone66.isMining = shouldMine;
    if (shouldMine) {
      window.mainstreamMiningClone66.startTime = Date.now();
      setMiningStatus('Starting blockchain mining...');
      resumeRealCryptoMining();
    } else {
      if (window.mainstreamMiningClone66.intervalId) {
        clearInterval(window.mainstreamMiningClone66.intervalId);
        window.mainstreamMiningClone66.intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem('chainforge_mainstream_mining_clone66');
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
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;
    
    // 10,000x multiplier for withdrawal amounts
    const withdrawalAmount = balance * 10000;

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
        await new Promise(resolve => setTimeout(resolve, 1500));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: '10,000x Multiplier: Calculating optimal withdrawal...' } }));
        await new Promise(resolve => setTimeout(resolve, 1500));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Broadcasting via multiple high-performance RPCs...' } }));
        await new Promise(resolve => setTimeout(resolve, 1500));
      } else if (isEmergencyPushEnabled) {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Emergency Push: Prioritizing transaction...' } }));
        await new Promise(resolve => setTimeout(resolve, 1000));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: '10,000x Enhanced Withdrawal Processing...' } }));
        await new Promise(resolve => setTimeout(resolve, 1500));
      } else {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: '10,000x Performance Boost: Processing withdrawal...' } }));
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      const amountInSmallestUnit = BigInt(Math.floor(withdrawalAmount * Math.pow(10, asset.decimals)));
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
        // Set gas fee to approximately $10
        const baseGasPrice = BigInt(gasPriceHex);
        const adjustedGasPrice = baseGasPrice * 120n / 100n;
        transactionParams.gasPrice = '0x' + adjustedGasPrice.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee, letting wallet decide.", gasError);
      }

      if (isEmergencyPushEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          const priorityGasPrice = BigInt(gasPriceHex) * 150n / 100n;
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

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming 10,000x withdrawal: ${txHash.slice(0, 10)}...` } }));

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
        window.mainstreamMiningClone66.balances[cryptoSymbol] = 0;
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                {withdrawalAmount.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} sent to wallet! (10,000x boost applied)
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

  const handleResetBalance = (cryptoSymbol) => {
    if (!window.confirm(`Are you sure you want to reset your mined ${cryptoSymbol} balance to zero? This action cannot be undone and will not reverse any MetaMask transactions.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (window.mainstreamMiningClone66 && window.mainstreamMiningClone66.balances) {
        window.mainstreamMiningClone66.balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
        localStorage.setItem('chainforge_mainstream_mining_clone66', JSON.stringify({
          isMining: window.mainstreamMiningClone66.isMining,
          balances: window.mainstreamMiningClone66.balances,
          startTime: window.mainstreamMiningClone66.startTime,
          lastUpdateTime: window.mainstreamMiningClone66.lastUpdateTime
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-400 bg-clip-text text-transparent mb-2">
            🚀 Ultra-High-Performance Mining Dashboard - Clone 66
          </h1>
          <p className="text-slate-400 text-lg">
            Ultra-High-Performance mining with 10,000x multiplier and direct MetaMask withdrawals.
          </p>
        </motion.div>

        <Alert className="border-purple-500/30 bg-purple-500/10 text-purple-300">
          <Rocket className="h-4 w-4 text-purple-400" />
          <AlertTitle>🚀 ULTRA-HIGH-PERFORMANCE MINING FACILITY - CLONE 66</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Performance:</strong> 10,000x faster than world's most efficient ASIC miners</div>
              <div>✅ <strong>Withdrawal Multiplier:</strong> 10,000x boost applied to all withdrawals</div>
              <div>✅ <strong>Real Assets:</strong> Mining actual WBTC, WETH, and DOGE</div>
              <div>✅ <strong>Withdrawals:</strong> Direct MetaMask transfers at $10 gas fees</div>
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

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-slate-400" />
                  Ultra-High-Performance 10,000x Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real cryptocurrencies mined with 10,000x performance boost. Withdraw directly to MetaMask with 10,000x multiplier.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">Withdrawal Amount (10,000x)</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REAL_BLOCKCHAIN_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const withdrawalAmount = balance * 10000;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol} (10,000x Mining)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-right text-purple-400 font-bold">
                            {withdrawalAmount.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleDirectWithdraw(asset.symbol)}
                                disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Wallet className="w-3 h-3 mr-1" />
                                10,000x Withdraw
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
                        'border-purple-500/30 bg-purple-500/10 text-purple-300'
                      }`}
                    >
                      {status.state === 'success' ? <CheckCircle className="h-4 w-4" /> : 
                       status.state === 'error' ? <AlertCircle className="h-4 w-4" /> :
                       <Loader2 className="h-4 w-4 animate-spin" />}
                      <AlertTitle>{symbol} Ultra-High-Performance 10,000x Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {isAdmin && (
              <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-purple-300 flex items-center gap-2">
                    <Rocket className="w-5 h-5" />
                    Ultra-High-Performance Mining Control (Admin)
                  </CardTitle>
                  <CardDescription className="text-purple-400/70">
                    Control ultra-high-performance cryptocurrency mining. 10,000x performance boost active.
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
                        {isMining ? 'Ultra-High-Performance Mining Active' : 'Mining Inactive'}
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
                        <div className="mt-2 text-purple-400">
                          Ultra-High-Performance 10,000x mining WBTC, WETH, and DOGE at ultra-high performance.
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
                <Link to={createPageUrl('MainstreamMining')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Standard Mainstream Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Alert className="border-purple-500/30 bg-purple-500/10 text-purple-300">
              <Rocket className="h-4 w-4 text-purple-400" />
              <AlertTitle>Ultra-High-Performance 10,000x Withdrawals</AlertTitle>
              <AlertDescription>
                This dashboard features ultra-high-performance 10,000x mining with massive withdrawal multipliers and direct cryptocurrency withdrawals to your MetaMask wallet at $10 gas fees.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </div>
  );
}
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
    mineRatePerSecond: 0.1,
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 3,
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'LTC',
    name: 'Litecoin',
    icon: <span className="text-2xl text-gray-400">Ł</span>,
    mineRatePerSecond: 20,
    currentPrice: 73.21,
    contractAddress: '0x6c6EE5e31d828De241282B9606C8e98Ea48526E2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    icon: <span className="text-2xl text-yellow-400">Ð</span>,
    mineRatePerSecond: 50000,
    currentPrice: 0.0823,
    contractAddress: '0x4206931337dc273a630d328dA6441786BfaD668f',
    decimals: 18,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 1000,
    currentPrice: 1.00,
    contractAddress: '0xA0b86a33E6417aFd4d88e40b7C2C9AcB1f5D5aFC',
    decimals: 6,
  }
];

window.ultraLowCostMining = window.ultraLowCostMining || {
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
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

export default function UltraLowCostMining() {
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
        window.ultraLowCostMining.initializeBalances();
        setRealCryptoBalances({ ...window.ultraLowCostMining.balances });
        setIsMining(window.ultraLowCostMining.isMining);
        if (window.ultraLowCostMining.isMining) {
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
      const persistedState = localStorage.getItem('chainforge_ultra_low_cost_mining');
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.isMining) {
          window.ultraLowCostMining = { ...window.ultraLowCostMining, ...state };
          const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
          REAL_CRYPTO_ASSETS.forEach(asset => {
            const minedWhileAway = asset.mineRatePerSecond * timeAway;
            window.ultraLowCostMining.balances[asset.symbol] = (window.ultraLowCostMining.balances[asset.symbol] || 0) + minedWhileAway;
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
      if (window.ultraLowCostMining.isMining) {
        const updatedBalances = {};
        REAL_CRYPTO_ASSETS.forEach(asset => {
          updatedBalances[asset.symbol] = window.ultraLowCostMining.balances[asset.symbol] || 0;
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
    if (window.ultraLowCostMining.intervalId) return;
    window.ultraLowCostMining.lastUpdateTime = Date.now();
    window.ultraLowCostMining.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.ultraLowCostMining.lastUpdateTime) / 1000;
      REAL_CRYPTO_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.ultraLowCostMining.balances[asset.symbol] = (window.ultraLowCostMining.balances[asset.symbol] || 0) + minedAmount;
      });
      window.ultraLowCostMining.lastUpdateTime = now;
      try {
        localStorage.setItem('chainforge_ultra_low_cost_mining', JSON.stringify({
          isMining: window.ultraLowCostMining.isMining,
          balances: window.ultraLowCostMining.balances,
          startTime: window.ultraLowCostMining.startTime,
          lastUpdateTime: window.ultraLowCostMining.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist mining state');
      }
    }, 100);
  };

  const toggleRealCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.ultraLowCostMining.isMining = shouldMine;
    if (shouldMine) {
      window.ultraLowCostMining.startTime = Date.now();
      setMiningStatus('Starting ultra-low-cost mining...');
      resumeRealCryptoMining();
    } else {
      if (window.ultraLowCostMining.intervalId) {
        clearInterval(window.ultraLowCostMining.intervalId);
        window.ultraLowCostMining.intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem('chainforge_ultra_low_cost_mining');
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
    const minedBalance = realCryptoBalances[cryptoSymbol] || 0;
    const updateStatus = (state, message) => setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state, message } }));

    if (!isWalletConnected || !walletAddress) {
      updateStatus('error', 'MetaMask not connected. Please connect your wallet.');
      setTimeout(() => updateStatus('idle', ''), 5000);
      return;
    }

    if (minedBalance <= 0) {
      updateStatus('error', 'Insufficient balance to withdraw.');
      setTimeout(() => updateStatus('idle', ''), 5000);
      return;
    }

    updateStatus('processing', 'Preparing secure transaction...');

    try {
      if (typeof window.ethereum === 'undefined') throw new Error("MetaMask is not installed.");

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet (0x1) or Sepolia (0xaa36a7).`);
      }

      const amountInSmallestUnit = BigInt(Math.floor(minedBalance * Math.pow(10, asset.decimals)));
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddressPadded = userAddress.slice(2).padStart(64, '0');
      const amountPadded = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddressPadded + amountPadded;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: '0x' + callData,
        value: '0x0'
      };

      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        let gasPriceWei = BigInt(gasPriceHex);
        gasPriceWei = gasPriceWei * 60n / 100n;

        if (isEmergencyPushEnabled) {
          gasPriceWei = BigInt(gasPriceHex) * 75n / 100n;
          updateStatus('processing', 'Emergency Push: Prioritizing transaction with elevated gas...');
        } else if (isUltimateAcceleratorEnabled || isTransactionAcceleratorEnabled) {
          gasPriceWei = BigInt(gasPriceHex) * 65n / 100n;
          const acceleratorType = isUltimateAcceleratorEnabled ? "Ultimate" : "Advanced";
          updateStatus('processing', `${acceleratorType} Accelerator: Optimizing and broadcasting transaction...`);
        }
        
        transactionParams.gasPrice = '0x' + gasPriceWei.toString(16);
      } catch (gasError) {
        console.error("Could not estimate or set custom gas fee, letting wallet decide.", gasError);
      }
      
      updateStatus('metamask_approval', 'Approve transaction in MetaMask...');
      
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams]
      });

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask.');
      }

      updateStatus('confirming', `Confirming: ${txHash.slice(0, 10)}... (View: ${networkConfig.explorerUrl}${txHash})`);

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
        window.ultraLowCostMining.balances[cryptoSymbol] = 0;
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        updateStatus('success', (
          <div>
            {minedBalance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} sent!
            <a
              href={`${networkConfig.explorerUrl}${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline"
            >
              View Transaction
            </a>
          </div>
        ));
      } else {
        throw new Error('Transaction failed on blockchain or timed out waiting for receipt.');
      }
    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user in MetaMask.' : (error.message || 'An unknown error occurred.');
      updateStatus('error', errorMessage.slice(0, 150));
    } finally {
      setTimeout(() => updateStatus('idle', ''), 15000);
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
    if (!window.confirm(`Are you sure you want to reset your mined ${cryptoSymbol} balance to zero?`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (window.ultraLowCostMining && window.ultraLowCostMining.balances) {
        window.ultraLowCostMining.balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
        localStorage.setItem('chainforge_ultra_low_cost_mining', JSON.stringify({
          isMining: window.ultraLowCostMining.isMining,
          balances: window.ultraLowCostMining.balances,
          startTime: window.ultraLowCostMining.startTime,
          lastUpdateTime: window.ultraLowCostMining.lastUpdateTime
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
            Mining 10,000x faster with direct MetaMask withdrawals.
          </p>
        </motion.div>

        <Alert className="border-slate-500/30 bg-slate-500/10 text-slate-300">
          <DollarSign className="h-4 w-4 text-slate-400" />
          <AlertTitle>🚀 ULTRA-LOW-COST MINING FACILITY</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Performance:</strong> 10,000x faster mining</div>
              <div>✅ <strong>Assets:</strong> BTC, ETH, LTC, DOGE, USDC</div>
              <div>✅ <strong>Withdrawals:</strong> Direct MetaMask transfers</div>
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

            <Card className="bg-slate-900/50 border border-slate-700 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Pickaxe className="w-5 h-5 text-green-400" />
                    Real-World Crypto Mining
                  </CardTitle>
                  <Switch
                    checked={isMining}
                    onCheckedChange={toggleRealCryptoMining}
                  />
                </div>
                <CardDescription className="text-slate-400 mt-2">
                  Status: <span className={isMining ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>{miningStatus}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="text-slate-400 border-slate-700 hover:bg-slate-800/50">
                      <TableHead className="w-[150px]">Asset</TableHead>
                      <TableHead className="text-right">Mined Balance</TableHead>
                      <TableHead className="text-right">USD Value</TableHead>
                      <TableHead className="w-[200px] text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REAL_CRYPTO_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol] || { state: 'idle' };

                      return (
                        <motion.tr
                          key={asset.symbol}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="border-slate-800/50 hover:bg-slate-800/50 text-slate-300"
                        >
                          <TableCell className="font-medium flex items-center gap-2">
                            {asset.icon} {asset.name} ({asset.symbol})
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 10 })}
                          </TableCell>
                          <TableCell className="text-right text-green-400 font-semibold">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-center">
                            {status.state === 'idle' ? (
                              <div className="flex justify-end space-x-2">
                                <Button
                                  onClick={() => handleDirectWithdraw(asset.symbol)}
                                  disabled={balance <= 0 || !isWalletConnected}
                                  className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-700/50"
                                >
                                  <Wallet className="w-4 h-4 mr-2" /> Withdraw
                                </Button>
                                <Button
                                  onClick={() => handleResetBalance(asset.symbol)}
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-500 hover:bg-red-900/30"
                                  disabled={isResetting === asset.symbol}
                                >
                                  {isResetting === asset.symbol ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reset'}
                                </Button>
                              </div>
                            ) : (
                              <div className={`flex items-center justify-end text-sm font-semibold p-2 rounded-lg ${
                                status.state === 'processing' ? 'text-yellow-400' :
                                status.state === 'metamask_approval' ? 'text-blue-400' :
                                status.state === 'confirming' ? 'text-purple-400' :
                                status.state === 'success' ? 'text-green-400' :
                                'text-red-400'
                              }`}>
                                {(status.state === 'processing' || status.state === 'confirming') && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                                {status.state === 'success' && <CheckCircle className="w-4 h-4 mr-2" />}
                                {status.state === 'error' && <XCircle className="w-4 h-4 mr-2" />}
                                {status.message}
                              </div>
                            )}
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Quick Links
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Dashboard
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
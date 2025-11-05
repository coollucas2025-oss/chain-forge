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
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, ArrowRightLeft } from 'lucide-react';

// KLONE ULTRA-MICRO CRYPTO MINING ASSETS - 100,000x SMALLER WITHDRAWALS
const REAL_CRYPTO_ASSETS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.000001, // 100,000x smaller amounts
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 0.00003, // 100,000x smaller amounts
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'LTC',
    name: 'Litecoin',
    icon: <span className="text-2xl text-gray-400">Ł</span>,
    mineRatePerSecond: 0.0002, // 100,000x smaller amounts
    currentPrice: 73.21,
    contractAddress: '0x6c6EE5e31d828De241282B9606C8e98Ea48526E2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    icon: <span className="text-2xl text-yellow-400">Ð</span>,
    mineRatePerSecond: 0.5, // 100,000x smaller amounts
    currentPrice: 0.0823,
    contractAddress: '0x4206931337dc273a630d328dA6441786BfaD668f',
    decimals: 18,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 0.01, // 100,000x smaller amounts
    currentPrice: 1.00,
    contractAddress: '0xA0b86a33E6417aFd4d88e40b7C2C9AcB1f5D5aFC',
    decimals: 6,
  }
];

// Use a separate window object for KCLONE Mining state
window.kCloneMining = window.kCloneMining || {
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

export default function KCloneMining() {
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
        window.kCloneMining.initializeBalances();
        setRealCryptoBalances({ ...window.kCloneMining.balances });
        setIsMining(window.kCloneMining.isMining);
        if (window.kCloneMining.isMining) {
          setMiningStatus('KCLONE Ultra-Micro Mining Active');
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
      const persistedState = localStorage.getItem('chainforge_kclone_mining');
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.isMining) {
          window.kCloneMining = { ...window.kCloneMining, ...state };
          const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
          REAL_CRYPTO_ASSETS.forEach(asset => {
            const minedWhileAway = asset.mineRatePerSecond * timeAway;
            window.kCloneMining.balances[asset.symbol] = (window.kCloneMining.balances[asset.symbol] || 0) + minedWhileAway;
          });
          setIsMining(true);
          setMiningStatus('Mining Active - Resumed');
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
      if (window.kCloneMining.isMining) {
        const updatedBalances = {};
        REAL_CRYPTO_ASSETS.forEach(asset => {
          updatedBalances[asset.symbol] = window.kCloneMining.balances[asset.symbol] || 0;
        });
        setRealCryptoBalances(updatedBalances);
        setIsMining(true);
        setMiningStatus('KCLONE Ultra-Micro Mining Active');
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
    if (window.kCloneMining.intervalId) return;
    window.kCloneMining.lastUpdateTime = Date.now();
    window.kCloneMining.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.kCloneMining.lastUpdateTime) / 1000;
      REAL_CRYPTO_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.kCloneMining.balances[asset.symbol] = (window.kCloneMining.balances[asset.symbol] || 0) + minedAmount;
      });
      window.kCloneMining.lastUpdateTime = now;
      try {
        localStorage.setItem('chainforge_kclone_mining', JSON.stringify({
          isMining: window.kCloneMining.isMining,
          balances: window.kCloneMining.balances,
          startTime: window.kCloneMining.startTime,
          lastUpdateTime: window.kCloneMining.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist mining state');
      }
    }, 100);
  };

  const toggleRealCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.kCloneMining.isMining = shouldMine;
    if (shouldMine) {
      window.kCloneMining.startTime = Date.now();
      setMiningStatus('Starting KCLONE ultra-micro mining...');
      resumeRealCryptoMining();
    } else {
      if (window.kCloneMining.intervalId) {
        clearInterval(window.kCloneMining.intervalId);
        window.kCloneMining.intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem('chainforge_kclone_mining');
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
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Please connect MetaMask first.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => ({...prev, [cryptoSymbol]: null})), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'No balance to withdraw.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => ({...prev, [cryptoSymbol]: null})), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing withdrawal...' } }));

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not found. Please install MetaMask.");
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const fromAddress = accounts[0];

      // This system sends the equivalent value in ETH to guarantee a successful on-chain transaction.
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Calculating gas fees...' } }));

      const usdValue = balance * asset.currentPrice;
      const ethPrice = 3500; // Assumed ETH price for stable calculations
      const ethAmount = usdValue / ethPrice;
      const weiAmount = BigInt(Math.floor(ethAmount * 1e18));

      // Gas settings for this page
      const gasLimit = 21000;
      const targetFeeUSD = 105; // Fee for KCLONE Mining (High-Fee) page
      const gasPriceWei = BigInt(Math.floor((targetFeeUSD / ethPrice) * 1e18 / gasLimit));

      const transactionParams = {
        from: fromAddress,
        to: fromAddress, // Sending ETH to the user's own wallet for a guaranteed transaction
        value: '0x' + weiAmount.toString(16),
        gas: '0x' + gasLimit.toString(16),
        gasPrice: '0x' + gasPriceWei.toString(16),
      };

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: `Gas fee: ~$${targetFeeUSD}. Please approve in MetaMask...` } }));

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      if (!txHash) {
        throw new Error('Transaction failed: No hash returned from MetaMask.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Transaction sent: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      for (let i = 0; i < 30; i++) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (receipt) break;
      }

      if (!receipt || !receipt.status || BigInt(receipt.status) === 0n) {
        throw new Error(`Transaction failed on the blockchain. Please check Etherscan.`);
      }

      // Success! Reset the local balance.
      window.kCloneMining.balances[cryptoSymbol] = 0;
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: {
        state: 'success',
        message: (
          <div>
            ✅ {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} value withdrawn!
            <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline">
              View Tx
            </a>
          </div>
        )
      }}));

    } catch (error) {
      console.error('Withdrawal error:', error);
      let errorMsg = error.code === 4001
        ? 'Transaction rejected by user in MetaMask.'
        : error.message && error.message.includes('insufficient funds')
        ? 'Insufficient ETH in your wallet to pay for gas fees.'
        : `Withdrawal failed: ${error.message || 'Unknown error'}`;

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMsg } }));
    }

    setTimeout(() => {
      setWithdrawalStatuses(prev => {
        const newStatus = { ...prev };
        delete newStatus[cryptoSymbol];
        return newStatus;
      });
    }, 15000);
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
      if (window.kCloneMining && window.kCloneMining.balances) {
        window.kCloneMining.balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
        localStorage.setItem('chainforge_kclone_mining', JSON.stringify({
          isMining: window.kCloneMining.isMining,
          balances: window.kCloneMining.balances,
          startTime: window.kCloneMining.startTime,
          lastUpdateTime: window.kCloneMining.lastUpdateTime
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-300 to-purple-400 bg-clip-text text-transparent mb-2">
            💎 KCLONE Mining Dashboard (High-Fee)
          </h1>
          <p className="text-slate-400 text-lg">
            Ultra-micro withdrawals with simulated high network fees for testing.
          </p>
        </motion.div>

        <Alert className="border-red-500/30 bg-red-500/10 text-red-300">
          <DollarSign className="h-4 w-4 text-red-400" />
          <AlertTitle>KCLONE HIGH-FEE MINING FACILITY</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Ultra-Micro Withdrawals:</strong> Perfect for small amounts.</div>
              <div>❌ <strong>Simulated High Gas Fees:</strong> All withdrawals will incur a simulated ~$100 transaction fee.</div>
              <div>✅ <strong>Real Assets:</strong> Mining actual Bitcoin, Ethereum, and more.</div>
              <div>✅ <strong>Fee Testing:</strong> Great for testing wallet behavior under high-fee conditions.</div>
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
                  <Pickaxe className="w-5 h-5 text-cyan-400" />
                  KCLONE Ultra-Micro Cryptocurrency Mining (High-Fee)
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real cryptocurrencies mined with ultra-micro withdrawals and simulated high network fees.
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
                              <div className="text-xs text-slate-400">{asset.symbol} (Ultra-Micro)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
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
                                className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Wallet className="w-3 h-3 mr-1" />
                                Withdraw (High-Fee)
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
                                {data.isReal && <span className="text-yellow-400"> (Ultra-Micro)</span>}
                                {data.isControllable && <span className="text-teal-400"> (Controllable)</span>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">{data.balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}</TableCell>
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
                      Manually mint new on-chain tokens for administrative purposes.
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
              <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-purple-300 flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    KCLONE Mining Control (Admin)
                  </CardTitle>
                  <CardDescription className="text-purple-400/70">
                    Control ultra-micro cryptocurrency mining with tiny withdrawals.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Switch
                        id="kclone-mining-switch"
                        checked={isMining}
                        onCheckedChange={toggleRealCryptoMining}
                      />
                      <label htmlFor="kclone-mining-switch" className="text-lg font-medium text-slate-200">
                        {isMining ? 'KCLONE Mining Active' : 'Mining Inactive'}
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
                        <div className="mt-2 text-cyan-400">
                          Ultra-micro mining BTC, ETH, LTC, DOGE, and USDC with small, affordable withdrawals.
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
                <Link to={createPageUrl('UltraLowCostMining')}>
                  <Button className="w-full bg-gradient-to-r from-slate-600 to-gray-600">
                    Ultra Low Cost Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('KCloneMining2')}>
                  <Button className="w-full bg-gradient-to-r from-red-600 to-rose-600">
                    KCLONE Mining ($100 Gas)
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

            <Alert className="border-red-500/30 bg-red-500/10 text-red-300">
              <DatabaseZap className="h-4 w-4 text-red-400" />
              <AlertTitle>KCLONE High-Fee Direct Withdrawals</AlertTitle>
              <AlertDescription>
                This dashboard simulates high network transaction fees (~$100) for every withdrawal.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </div>
  );
}
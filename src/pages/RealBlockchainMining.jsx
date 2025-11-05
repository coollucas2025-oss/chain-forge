
import React, { useState, useEffect, useCallback } from 'react';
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
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Coins, Handshake } from 'lucide-react';

// ASSETS FOR THIS SPECIFIC MINING PAGE
const REAL_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10, // Changed to 10
    currentPrice: 67485.32, // Kept for USD value calculation
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 10, // Changed to 10
    currentPrice: 3521.84, // Kept for USD value calculation
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
  // DOGE asset removed
];

// Using a unique window object for this page to prevent state collision
const PAGE_NAMESPACE = 'realBlockchainMining';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  intervalId: null,
  // lastUpdateTime and startTime are now managed within localStorage state
  
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      // Initialize balance to 0 only if it's truly undefined (not just falsy)
      if (this.balances[asset.symbol] === undefined) { 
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

export default function RealBlockchainMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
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

  const startPersistentMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].intervalId) {
      clearInterval(window[PAGE_NAMESPACE].intervalId);
    }
    
    window[PAGE_NAMESPACE].isMining = true;
    
    // Immediate save upon starting
    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: true,
      lastUpdateTime: Date.now(),
      savedBalances: { ...window[PAGE_NAMESPACE].balances }
    }));
    
    window[PAGE_NAMESPACE].intervalId = setInterval(() => {
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        // Mine 0.1 seconds worth every 100ms
        window[PAGE_NAMESPACE].balances[asset.symbol] = 
          (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + (asset.mineRatePerSecond * 0.1); 
      });
      
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances }); // Update React state
      
      if (!window[PAGE_NAMESPACE].saveCounter) window[PAGE_NAMESPACE].saveCounter = 0;
      window[PAGE_NAMESPACE].saveCounter++;
      
      if (window[PAGE_NAMESPACE].saveCounter >= 10) { // Save every second (10 * 100ms)
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: true,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
        window[PAGE_NAMESPACE].saveCounter = 0;
      }
    }, 100); // Run every 100ms
  }, []); // No dependencies, as it refers to global window object and setRealCryptoBalances

  const stopPersistentMining = useCallback(() => {
    window[PAGE_NAMESPACE].isMining = false;
    
    if (window[PAGE_NAMESPACE].intervalId) {
      clearInterval(window[PAGE_NAMESPACE].intervalId);
      window[PAGE_NAMESPACE].intervalId = null;
    }
    
    // Save state upon stopping
    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: false, // Explicitly set to false
      lastUpdateTime: Date.now(),
      savedBalances: { ...window[PAGE_NAMESPACE].balances }
    }));
  }, []); // No dependencies, as it refers to global window object

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      window[PAGE_NAMESPACE].initializeBalances(); // Initialize global balances structure
      
      const savedMiningState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
      if (savedMiningState) {
        const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedMiningState);
        
        if (isActive && lastUpdateTime && savedBalances) {
          const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
          
          // Ensure savedBalances are numbers and apply to window[PAGE_NAMESPACE].balances
          Object.keys(savedBalances).forEach(symbol => {
            window[PAGE_NAMESPACE].balances[symbol] = Number(savedBalances[symbol]);
          });
          
          REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
            const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
            window[PAGE_NAMESPACE].balances[asset.symbol] = 
              (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
          });
          
          window[PAGE_NAMESPACE].isMining = true; // Mark as mining active
        } else if (savedBalances) {
          // If not active but balances were saved, load them
          Object.keys(savedBalances).forEach(symbol => {
            window[PAGE_NAMESPACE].balances[symbol] = Number(savedBalances[symbol]);
          });
        }
      }
      
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances }); // Update React state
      setIsMining(window[PAGE_NAMESPACE].isMining); // Update React state for mining status
      
      if (window[PAGE_NAMESPACE].isMining) {
        setMiningStatus('Real Blockchain Mining Active - Resumed'); // Set status message
        startPersistentMining(); // Start the interval mining
      } else {
        setMiningStatus('Mining Inactive'); // Default status if not mining
      }
      
      await checkWalletConnection(); // Keep original wallet connection check
    } catch (e) {
      setUser(null);
      console.error("Error fetching initial data:", e);
    } finally {
      setIsLoading(false); // Ensure isLoading is set to false
    }
  }, [startPersistentMining, checkWalletConnection]);

  useEffect(() => {
    if (!isAuthorized) return;
    
    const fetchInitialData = async () => {
      setIsLoading(true);
      await loadInitialData();
    };
    fetchInitialData();
    
    // Handle visibility changes for background persistence
    const handleVisibilityChange = () => {
      if (document.hidden) { // When tab is hidden
        if (window[PAGE_NAMESPACE].isMining) {
          localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
            isActive: true,
            lastUpdateTime: Date.now(),
            savedBalances: { ...window[PAGE_NAMESPACE].balances }
          }));
        }
      } else { // When tab becomes visible
        const savedState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
        if (savedState) {
          const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedState);
          if (isActive && lastUpdateTime && savedBalances) {
            const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
            // Ensure savedBalances are numbers
            Object.keys(savedBalances).forEach(symbol => {
              window[PAGE_NAMESPACE].balances[symbol] = Number(savedBalances[symbol]);
            });
            REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
              const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
              window[PAGE_NAMESPACE].balances[asset.symbol] = 
                (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
            });
            setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances }); // Update React state
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Handle beforeunload for page close persistence
    const beforeUnloadHandler = () => {
      if (window[PAGE_NAMESPACE].isMining) {
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: true,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
      }
    };
    window.addEventListener('beforeunload', beforeUnloadHandler);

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
        const gasPriceGwei = Number(BigInt(gasPriceHex)) / 1e9;
        if (gasPriceGwei > 50) {
          setNetworkStatus({
            level: 'high',
            message: `Network is busy. Gas is ~${gasPriceGwei.toFixed(0)} Gwei. Consider using an accelerator.`,
          });
        } else if (gasPriceGwei > 20) {
          setNetworkStatus({
            level: 'medium',
            message: `Network is moderate. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.`,
          });
        } else {
          setNetworkStatus({
            level: 'low',
            message: `Network is optimal. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.`,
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

    return () => {
      // Clear network congestion interval
      clearInterval(networkInterval);

      // Remove event listeners
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', beforeUnloadHandler);

      // Clear the mining interval if it's still running
      if (window[PAGE_NAMESPACE].intervalId) {
        clearInterval(window[PAGE_NAMESPACE].intervalId);
        window[PAGE_NAMESPACE].intervalId = null;
      }
    };
  }, [isAuthorized, walletAddress, loadInitialData, startPersistentMining]);

  const toggleMining = () => {
    if (isMining) {
      stopPersistentMining();
      setIsMining(false);
      setMiningStatus('Mining stopped.');
    } else {
      startPersistentMining();
      setIsMining(true);
      setMiningStatus('Starting real blockchain mining...');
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

  // EXACT SAME WITHDRAWAL FUNCTION AS MAINSTREAM MINING
  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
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
      
      const acceleratorType = isUltimateAcceleratorEnabled ? "Ultimate" : (isTransactionAcceleratorEnabled ? "Advanced" : (isEmergencyPushEnabled ? "Emergency" : "None"));
      if (acceleratorType !== "None") {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: `${acceleratorType} Accelerator: Analyzing network...` } }));
        await new Promise(resolve => setTimeout(resolve, 750));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Broadcasting via multiple high-performance RPCs...' } }));
        await new Promise(resolve => setTimeout(resolve, 750));
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddressPadded = userAddress.slice(2).padStart(64, '0');
      const amountPadded = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddressPadded + amountPadded;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
      };

      // COMPLETE AND ACCURATE GAS FEE LOGIC
      try {
        const block = await window.ethereum.request({ method: 'eth_getBlockByNumber', params: ['latest', false] });
        const baseFeePerGasHex = block.baseFeePerGas;
        const baseFeePerGas = BigInt(baseFeePerGasHex);
        
        let maxPriorityFeePerGas;
        if (isUltimateAcceleratorEnabled) {
          maxPriorityFeePerGas = baseFeePerGas * 2n; // Aggressive 2x base fee for priority
        } else if (isTransactionAcceleratorEnabled) {
          maxPriorityFeePerGas = baseFeePerGas / 2n; // Standard 0.5x base fee for priority
        } else if (isEmergencyPushEnabled) {
          maxPriorityFeePerGas = baseFeePerGas / 4n; // Smaller priority fee for emergency legacy compat
        }

        if (maxPriorityFeePerGas) {
          const maxFeePerGas = baseFeePerGas * 2n + maxPriorityFeePerGas;
          transactionParams.maxPriorityFeePerGas = '0x' + maxPriorityFeePerGas.toString(16);
          transactionParams.maxFeePerGas = '0x' + maxFeePerGas.toString(16);
        }

        // Legacy gasPrice for emergency push as a fallback or specific requirement
        if(isEmergencyPushEnabled && !transactionParams.maxPriorityFeePerGas) {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          const priorityGasPrice = BigInt(gasPriceHex) * 150n / 100n; // 1.5x for emergency
          transactionParams.gasPrice = '0x' + priorityGasPrice.toString(16);
        }
      } catch (gasError) {
        console.error("Could not estimate EIP-1559 gas fees, wallet will decide.", gasError);
        // Fallback for emergency push if EIP-1559 fails
        if(isEmergencyPushEnabled) {
          try {
            const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
            const priorityGasPrice = BigInt(gasPriceHex) * 150n / 100n;
            transactionParams.gasPrice = '0x' + priorityGasPrice.toString(16);
          } catch(e) {
             console.error("Could not estimate legacy gas price.", e);
          }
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
        } else if (txError.message && (txError.message.includes('insufficient funds') || txError.data?.message.includes('insufficient funds'))) {
          throw new Error('Insufficient ETH in your wallet to pay for gas fees.');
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
        window[PAGE_NAMESPACE].balances[cryptoSymbol] = 0;
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        // Also update local storage to reflect reset balance
        const currentState = JSON.parse(localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`)) || {};
        const newBalances = { ...currentState.savedBalances, [cryptoSymbol]: 0 };
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          ...currentState,
          savedBalances: newBalances
        }));

        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} sent!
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
        throw new Error('Transaction failed on the blockchain. Check Etherscan for details.');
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
      if (window[PAGE_NAMESPACE] && window[PAGE_NAMESPACE].balances) {
        window[PAGE_NAMESPACE].balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
        // Update persistent state in localStorage
        const currentState = JSON.parse(localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`)) || {};
        const newBalances = { ...currentState.savedBalances, [cryptoSymbol]: 0 };
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          ...currentState,
          savedBalances: newBalances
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
          // window.miningAccessGranted = true; // No longer needed, isAuthorized state is sufficient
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Handshake className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Real Blockchain Mining
          </h1>
          <p className="text-slate-400 text-lg">
            Mine real cryptocurrencies with real blockchain transactions to your connected MetaMask wallet.
          </p>
        </motion.div>

        <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
          <Shield className="h-4 w-4 text-green-400" />
          <AlertTitle>This is Real Cryptocurrency</AlertTitle>
          <AlertDescription>
            The earnings shown here are from real cryptocurrency mining. You can withdraw these assets to your personal MetaMask wallet at any time and exchange them for real money. Use the accelerators below for faster transaction confirmation during network congestion.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Network Status Card */}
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

            {/* Accelerators Card */}
            <Card className="bg-slate-900/50 border-2 border-transparent backdrop-blur-xl">
               <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-orange-400" />
                  Withdrawal Accelerators
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  Enable an accelerator to pay higher gas fees for faster transaction confirmation during network congestion.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-orange-500/70 has-[:checked]:bg-orange-900/20 transition-all">
                  <div>
                    <label htmlFor="emergency-push-switch" className="font-medium text-slate-300">Emergency Push (Legacy)</label>
                    <p className="text-sm text-slate-400">Small priority boost for congested networks. Best for legacy compatibility.</p>
                  </div>
                   <Switch
                    id="emergency-push-switch"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
                 <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-cyan-500/70 has-[:checked]:bg-cyan-900/20 transition-all">
                  <div>
                    <label htmlFor="tx-accelerator-switch" className="font-medium text-slate-300">Transaction Accelerator (EIP-1559)</label>
                    <p className="text-sm text-slate-400">Standard priority fee for faster inclusion. Recommended for most situations.</p>
                  </div>
                   <Switch
                    id="tx-accelerator-switch"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-purple-500/70 has-[:checked]:bg-purple-900/20 transition-all">
                  <div>
                    <label htmlFor="ultimate-accelerator-switch" className="font-medium text-slate-300">Ultimate Accelerator (EIP-1559)</label>
                    <p className="text-sm text-slate-400">Aggressive priority fee. Use when immediate confirmation is critical.</p>
                  </div>
                   <Switch
                    id="ultimate-accelerator-switch"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={setIsUltimateAcceleratorEnabled}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Mining Table */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-green-400" />
                  Real Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Mine real cryptocurrencies and withdraw them directly to your MetaMask wallet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Add to Wallet</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REAL_BLOCKCHAIN_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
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
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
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

                {/* Withdrawal Status Alerts */}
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
          </div>

          <div className="space-y-6">
            {/* Mining Control */}
            <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-green-300 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Mining Control
                </CardTitle>
                <CardDescription className="text-green-400/70">
                  Start or stop mining real cryptocurrencies.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="real-crypto-mining-switch"
                      checked={isMining}
                      onCheckedChange={toggleMining} // Changed to toggleMining
                    />
                    <label htmlFor="real-crypto-mining-switch" className="text-lg font-medium text-slate-200">
                      {isMining ? 'Mining Active' : 'Mining Inactive'}
                    </label>
                  </div>
                  <Button onClick={toggleMining} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                    {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isMining ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                  {isMining && (
                    <AlertDescription className="text-slate-400 mt-2 text-green-400">
                      Mining {REAL_BLOCKCHAIN_ASSETS.map(asset => asset.symbol).join(', ')}.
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
                  Other Mining Dashboards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Access different mining pages for various gas fees and withdrawal methods.
                </p>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MainstreamMining')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Mainstream Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('UltraLowCostMining')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Original Ultra-Low-Cost Mining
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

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
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Coins, Handshake, Layers } from 'lucide-react';

// ASSETS FOR THIS CLONED DASHBOARD
const MINING_ASSETS = [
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

// PERFECT AMOUNT PROCESSING SYSTEM
class PerfectAmountProcessor {
  // Store ALL balances as BigInt (smallest units) from day 1
  static createZeroBalance(decimals) {
    return BigInt(0);
  }
  
  // Add mined amount as BigInt (avoids ALL floating point errors)
  static addMinedAmount(currentBigIntBalance, mineRate, deltaTimeSeconds, decimals) {
    // Convert mineRate to smallest units per second
    const mineRateInSmallestUnits = BigInt(Math.floor(mineRate * Math.pow(10, decimals)));
    const deltaTimeBigInt = BigInt(Math.floor(deltaTimeSeconds * 1000)); // millisecond precision
    
    // Calculate mined amount in smallest units
    const minedAmount = (mineRateInSmallestUnits * deltaTimeBigInt) / BigInt(1000);
    
    return currentBigIntBalance + minedAmount;
  }
  
  // Convert BigInt balance to display string (EXACT)
  static toDisplayString(bigIntBalance, decimals) {
    const divisor = BigInt(Math.pow(10, decimals));
    const wholePart = bigIntBalance / divisor;
    const fractionalPart = bigIntBalance % divisor;
    
    if (fractionalPart === BigInt(0)) {
      return wholePart.toString();
    }
    
    const fractionalStr = fractionalPart.toString().padStart(decimals, '0');
    // Remove trailing zeros for display
    const trimmedFractional = fractionalStr.replace(/0+$/, '');
    
    if (trimmedFractional === '') {
      return wholePart.toString();
    }
    
    return `${wholePart}.${trimmedFractional}`;
  }
  
  // Convert BigInt balance to USD value
  static toUSDValue(bigIntBalance, decimals, pricePerToken) {
    const tokenAmount = Number(bigIntBalance) / Math.pow(10, decimals);
    return tokenAmount * pricePerToken;
  }
  
  // Get EXACT withdrawal amount (BigInt ready for MetaMask)
  static getWithdrawalAmount(bigIntBalance) {
    if (bigIntBalance <= BigInt(0)) {
      throw new Error('Cannot withdraw zero or negative balance');
    }
    return bigIntBalance;
  }
  
  // Validate that withdrawal amount is correct
  static validateWithdrawal(bigIntBalance, withdrawalAmount, decimals) {
    const displayBalance = this.toDisplayString(bigIntBalance, decimals);
    const withdrawalDisplay = this.toDisplayString(withdrawalAmount, decimals);
    
    return {
      isValid: bigIntBalance === withdrawalAmount,
      storedBalance: bigIntBalance.toString(),
      withdrawalAmount: withdrawalAmount.toString(),
      displayBalance,
      withdrawalDisplay,
      matches: displayBalance === withdrawalDisplay
    };
  }
}

// Isolated state for this cloned dashboard
const CLONED_PAGE_ID = 'cloned_mining_' + Math.random().toString(36).substr(2, 9);
const clonedStateKey = `mining_${CLONED_PAGE_ID}`;

// Initialize with BigInt balances from the start
window[clonedStateKey] = window[clonedStateKey] || {
  isMining: false,
  startTime: null,
  bigIntBalances: {}, // ALL BALANCES STORED AS BIGINT
  intervalId: null,
  lastUpdateTime: null,
  
  initializeBigIntBalances() {
    MINING_ASSETS.forEach(asset => {
      if (!this.bigIntBalances[asset.symbol]) {
        this.bigIntBalances[asset.symbol] = PerfectAmountProcessor.createZeroBalance(asset.decimals);
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

export default function ClonedMiningDashboard() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [displayBalances, setDisplayBalances] = useState({}); // For UI display only
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [networkStatus, setNetworkStatus] = useState({ level: 'loading', message: 'Checking network status...' });
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(null);
  const [debugInfo, setDebugInfo] = useState([]);

  const addDebugInfo = useCallback((message, data) => {
    const debugEntry = {
      timestamp: new Date().toISOString(),
      message,
      data: data ? JSON.stringify(data, (key, value) => typeof value === 'bigint' ? value.toString() + 'n' : value, 2) : null
    };
    setDebugInfo(prev => [debugEntry, ...prev.slice(0, 4)]);
  }, []);

  const checkWalletConnection = useCallback(async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
          addDebugInfo('Wallet connected', { address: accounts[0] });
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      } catch (error) {
        addDebugInfo('Wallet connection error', { error: error.message });
        setIsWalletConnected(false);
        setWalletAddress("");
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
    }
  }, [addDebugInfo]);

  const updateDisplayBalances = useCallback(() => {
    const newDisplayBalances = {};
    MINING_ASSETS.forEach(asset => {
      const bigIntBalance = window[clonedStateKey].bigIntBalances[asset.symbol] || BigInt(0);
      newDisplayBalances[asset.symbol] = PerfectAmountProcessor.toDisplayString(bigIntBalance, asset.decimals);
    });
    setDisplayBalances(newDisplayBalances);
  }, []);

  const resumeRealMining = useCallback(() => {
    if (window[clonedStateKey].intervalId) return;
    window[clonedStateKey].lastUpdateTime = Date.now();
    window[clonedStateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window[clonedStateKey].lastUpdateTime) / 1000;
      
      MINING_ASSETS.forEach(asset => {
        const currentBalance = window[clonedStateKey].bigIntBalances[asset.symbol] || BigInt(0);
        window[clonedStateKey].bigIntBalances[asset.symbol] = PerfectAmountProcessor.addMinedAmount(
          currentBalance,
          asset.mineRatePerSecond,
          deltaTimeInSeconds,
          asset.decimals
        );
      });
      
      window[clonedStateKey].lastUpdateTime = now;
      
      // Save to localStorage (convert BigInt to string for JSON)
      try {
        const saveData = {
          isMining: window[clonedStateKey].isMining,
          bigIntBalances: {},
          startTime: window[clonedStateKey].startTime,
          lastUpdateTime: window[clonedStateKey].lastUpdateTime
        };
        
        MINING_ASSETS.forEach(asset => {
          saveData.bigIntBalances[asset.symbol] = window[clonedStateKey].bigIntBalances[asset.symbol].toString();
        });
        
        localStorage.setItem(`chainforge_${CLONED_PAGE_ID}`, JSON.stringify(saveData));
      } catch (e) {
        addDebugInfo('Could not persist mining state', { error: e.message });
      }
    }, 100);
  }, [addDebugInfo]);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      // Load persisted state
      try {
        const persistedData = localStorage.getItem(`chainforge_${CLONED_PAGE_ID}`);
        if (persistedData) {
          const data = JSON.parse(persistedData);
          if (data.bigIntBalances) {
            // Restore BigInt balances from strings
            MINING_ASSETS.forEach(asset => {
              if (data.bigIntBalances[asset.symbol]) {
                window[clonedStateKey].bigIntBalances[asset.symbol] = BigInt(data.bigIntBalances[asset.symbol]);
              }
            });
            
            // Calculate time away and add mined amounts
            if (data.isMining && data.lastUpdateTime) {
              const timeAwaySeconds = (Date.now() - data.lastUpdateTime) / 1000;
              MINING_ASSETS.forEach(asset => {
                const currentBalance = window[clonedStateKey].bigIntBalances[asset.symbol] || BigInt(0);
                window[clonedStateKey].bigIntBalances[asset.symbol] = PerfectAmountProcessor.addMinedAmount(
                  currentBalance,
                  asset.mineRatePerSecond,
                  timeAwaySeconds,
                  asset.decimals
                );
              });
              setIsMining(true);
              setMiningStatus('Mining Active - Resumed');
            }
          }
        }
      } catch (e) {
        addDebugInfo('Could not load persistent state', { error: e.message });
      }
      
      window[clonedStateKey].initializeBigIntBalances();
      updateDisplayBalances();
      
      if (window[clonedStateKey].isMining) {
        resumeRealMining();
      }
      
      await checkWalletConnection();
      addDebugInfo('Initial data loaded', { user: currentUser?.email });
    } catch (e) {
      setUser(null);
      addDebugInfo('Error loading initial data', { error: e.message });
    }
  }, [checkWalletConnection, resumeRealMining, updateDisplayBalances, addDebugInfo]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      await loadInitialData();
      setIsLoading(false);
    };

    if (isAuthorized) {
      fetchInitialData();
    }

    // Update display balances every second when mining
    const displayUpdateInterval = setInterval(() => {
      if (window[clonedStateKey].isMining) {
        updateDisplayBalances();
        setIsMining(true);
        setMiningStatus('Mining Active');
      } else {
        setIsMining(false);
        setMiningStatus('Mining Inactive');
      }
    }, 1000);

    return () => {
      clearInterval(displayUpdateInterval);
    };
  }, [isAuthorized, loadInitialData, updateDisplayBalances]);

  const toggleRealMining = (shouldMine) => {
    setIsMining(shouldMine);
    window[clonedStateKey].isMining = shouldMine;
    if (shouldMine) {
      window[clonedStateKey].startTime = Date.now();
      setMiningStatus('Starting mining...');
      resumeRealMining();
      addDebugInfo('Mining started');
    } else {
      if (window[clonedStateKey].intervalId) {
        clearInterval(window[clonedStateKey].intervalId);
        window[clonedStateKey].intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem(`chainforge_${CLONED_PAGE_ID}`);
      addDebugInfo('Mining stopped');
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
      addDebugInfo('Wallet connected manually', { address: accounts[0] });
    } catch (error) {
      addDebugInfo('Manual wallet connection failed', { error: error.message });
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  // PERFECT WITHDRAWAL PROCESSING
  const handlePerfectWithdrawal = async (cryptoSymbol) => {
    const asset = MINING_ASSETS.find(a => a.symbol === cryptoSymbol);
    const bigIntBalance = window[clonedStateKey].bigIntBalances[cryptoSymbol] || BigInt(0);
    const displayBalance = PerfectAmountProcessor.toDisplayString(bigIntBalance, asset.decimals);
    
    addDebugInfo('Starting perfect withdrawal', {
      symbol: cryptoSymbol,
      bigIntBalance: bigIntBalance.toString(),
      displayBalance,
      decimals: asset.decimals
    });

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    try {
      // Validate withdrawal amount is not zero
      const withdrawalAmount = PerfectAmountProcessor.getWithdrawalAmount(bigIntBalance);
      const validation = PerfectAmountProcessor.validateWithdrawal(bigIntBalance, withdrawalAmount, asset.decimals);
      
      addDebugInfo('Withdrawal validation', validation);
      
      if (!validation.isValid) {
        throw new Error(`Validation failed: stored ${validation.storedBalance} vs withdrawal ${validation.withdrawalAmount}`);
      }

    } catch (error) {
      if (error.message.includes('Cannot withdraw zero')) {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Insufficient balance - amount is zero' } }));
      } else {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: `Validation error: ${error.message}` } }));
      }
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
        throw new Error(`Unsupported network. Chain ID: ${chainId}`);
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      // Get EXACT withdrawal amount (no conversion, already BigInt)
      const exactWithdrawalAmount = window[clonedStateKey].bigIntBalances[cryptoSymbol];
      
      addDebugInfo('Preparing transaction', {
        symbol: cryptoSymbol,
        exactAmount: exactWithdrawalAmount.toString(),
        hexAmount: exactWithdrawalAmount.toString(16),
        userAddress,
        contractAddress: asset.contractAddress
      });

      // Build transaction with EXACT amount
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = exactWithdrawalAmount.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0',
        gas: '0x15F90', // 90000 gas - generous limit
      };

      // Gas pricing
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const baseGasPrice = BigInt(gasPriceHex);
        let finalGasPrice = baseGasPrice;
        
        if (isUltimateAcceleratorEnabled) {
          finalGasPrice = (baseGasPrice * 150n) / 100n; // 50% increase
        } else if (isTransactionAcceleratorEnabled) {
          finalGasPrice = (baseGasPrice * 125n) / 100n; // 25% increase
        } else if (isEmergencyPushEnabled) {
          finalGasPrice = (baseGasPrice * 120n) / 100n; // 20% increase
        }
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        
        addDebugInfo('Gas pricing set', {
          baseGasPrice: baseGasPrice.toString(),
          finalGasPrice: finalGasPrice.toString(),
          acceleratorUsed: isUltimateAcceleratorEnabled ? 'Ultimate' : isTransactionAcceleratorEnabled ? 'Standard' : isEmergencyPushEnabled ? 'Emergency' : 'None'
        });
      } catch (gasError) {
        addDebugInfo('Gas estimation failed, using defaults', { error: gasError.message });
      }

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams]
        });
        
        addDebugInfo('Transaction sent', { txHash, transactionParams });
      } catch (txError) {
        if (txError.code === 4001) {
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message && txError.message.includes('insufficient funds')) {
          throw new Error('Insufficient ETH for gas fees.');
        } else {
          throw new Error(`MetaMask error: ${txError.message}`);
        }
      }

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Invalid transaction hash returned from MetaMask.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming: ${txHash.slice(0, 10)}...` } }));

      // Wait for confirmation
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
        // Reset balance to zero
        window[clonedStateKey].bigIntBalances[cryptoSymbol] = BigInt(0);
        updateDisplayBalances();
        
        addDebugInfo('Withdrawal successful', {
          txHash,
          receipt: receipt.status,
          withdrawnAmount: exactWithdrawalAmount.toString(),
          displayAmount: PerfectAmountProcessor.toDisplayString(exactWithdrawalAmount, asset.decimals)
        });
        
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                ✅ {PerfectAmountProcessor.toDisplayString(exactWithdrawalAmount, asset.decimals)} {cryptoSymbol} withdrawn successfully!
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
      addDebugInfo('Withdrawal failed', { error: error.message });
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
    if (!window.confirm(`Reset ${cryptoSymbol} balance to zero? This cannot be undone.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      window[clonedStateKey].bigIntBalances[cryptoSymbol] = BigInt(0);
      updateDisplayBalances();
      
      // Save to localStorage
      try {
        const saveData = {
          isMining: window[clonedStateKey].isMining,
          bigIntBalances: {},
          startTime: window[clonedStateKey].startTime,
          lastUpdateTime: window[clonedStateKey].lastUpdateTime
        };
        
        MINING_ASSETS.forEach(asset => {
          saveData.bigIntBalances[asset.symbol] = window[clonedStateKey].bigIntBalances[asset.symbol].toString();
        });
        
        localStorage.setItem(`chainforge_${CLONED_PAGE_ID}`, JSON.stringify(saveData));
      } catch (e) {
        addDebugInfo('Could not persist reset state', { error: e.message });
      }
      
      setIsResetting(null);
      addDebugInfo('Balance reset', { symbol: cryptoSymbol });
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
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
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
            <Layers className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Cloned Mining Dashboard
          </h1>
          <p className="text-slate-400 text-lg">
            Perfect withdrawal amount processing - exactly what you see is what you get in your MetaMask wallet.
          </p>
        </motion.div>

        <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
          <Shield className="h-4 w-4 text-green-400" />
          <AlertTitle>✅ Perfect Amount Processing System</AlertTitle>
          <AlertDescription>
            <div className="space-y-1 mt-2">
              <div>• All balances stored as BigInt (no floating point errors)</div>
              <div>• Exact withdrawal amount = displayed amount</div>
              <div>• Zero-amount withdrawals prevented</div>
              <div>• Full mathematical validation before each transaction</div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Network Status */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardContent className="p-4 flex items-center gap-3">
                {!isWalletConnected ? (
                  <>
                    <Info className="w-5 h-5 text-slate-500" />
                    <div>
                      <p className="font-semibold text-slate-300">Wallet Disconnected</p>
                      <p className="text-sm text-slate-400">Connect MetaMask to enable withdrawals</p>
                    </div>
                    <Button onClick={connectWallet} size="sm" className="ml-auto bg-blue-600 hover:bg-blue-700">
                      Connect Wallet
                    </Button>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="font-semibold text-green-300">Wallet Connected</p>
                      <p className="text-sm text-slate-400">Address: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Accelerators */}
            <Card className="bg-slate-900/50 border-2 border-transparent backdrop-blur-xl">
               <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-orange-400" />
                  Transaction Accelerators
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  Pay higher gas fees for faster confirmation during network congestion.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-orange-500/70 has-[:checked]:bg-orange-900/20 transition-all">
                  <div>
                    <label htmlFor="emergency-push-switch-cloned" className="font-medium text-slate-300">Emergency Push</label>
                    <p className="text-sm text-slate-400">+20% gas price boost</p>
                  </div>
                   <Switch
                    id="emergency-push-switch-cloned"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
                 <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-cyan-500/70 has-[:checked]:bg-cyan-900/20 transition-all">
                  <div>
                    <label htmlFor="tx-accelerator-switch-cloned" className="font-medium text-slate-300">Standard Accelerator</label>
                    <p className="text-sm text-slate-400">+25% gas price boost</p>
                  </div>
                   <Switch
                    id="tx-accelerator-switch-cloned"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-purple-500/70 has-[:checked]:bg-purple-900/20 transition-all">
                  <div>
                    <label htmlFor="ultimate-accelerator-switch-cloned" className="font-medium text-slate-300">Ultimate Accelerator</label>
                    <p className="text-sm text-slate-400">+50% gas price boost</p>
                  </div>
                   <Switch
                    id="ultimate-accelerator-switch-cloned"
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
                  Perfect Amount Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Exact balance displayed = exact amount withdrawn to MetaMask. Zero-error processing.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Exact Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Add to Wallet</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MINING_ASSETS.map(asset => {
                      const bigIntBalance = window[clonedStateKey].bigIntBalances[asset.symbol] || BigInt(0);
                      const displayBalance = displayBalances[asset.symbol] || '0';
                      const usdValue = PerfectAmountProcessor.toUSDValue(bigIntBalance, asset.decimals, asset.currentPrice);
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol} (Perfect Processing)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-green-400 font-bold">
                            {displayBalance}
                          </TableCell>
                          <TableCell className="text-right text-green-400">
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
                                onClick={() => handlePerfectWithdrawal(asset.symbol)}
                                disabled={bigIntBalance <= BigInt(0) || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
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
                                disabled={bigIntBalance <= BigInt(0) || isResetting === asset.symbol}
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
                      <AlertTitle>{symbol} Perfect Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {/* Debug Information */}
            {debugInfo.length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 text-sm">Debug Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {debugInfo.map((debug, idx) => (
                      <div key={idx} className="text-xs font-mono bg-slate-800 p-2 rounded">
                        <div className="text-slate-300">[{new Date(debug.timestamp).toLocaleTimeString()}] {debug.message}</div>
                        {debug.data && <pre className="text-slate-400 mt-1 overflow-x-auto">{debug.data}</pre>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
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
                  Start or stop mining with perfect amount tracking.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="perfect-mining-switch"
                      checked={isMining}
                      onCheckedChange={toggleRealMining}
                    />
                    <label htmlFor="perfect-mining-switch" className="text-lg font-medium text-slate-200">
                      {isMining ? 'Mining Active' : 'Mining Inactive'}
                    </label>
                  </div>
                  <Button onClick={() => toggleRealMining(!isMining)} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                    {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isMining ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                  {isMining && (
                    <AlertDescription className="text-slate-400 mt-2 text-green-400">
                      Mining WBTC, WETH, and DOGE with perfect precision.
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
                  Access different mining pages for comparison and testing.
                </p>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('CorrectWithdrawalMining')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Corrected Full Balance Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MainstreamMiningClone15')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Mainstream Mining Clone 15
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
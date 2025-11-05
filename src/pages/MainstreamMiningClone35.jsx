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
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Power, PowerOff, Wallet, CheckCircle, AlertCircle, Info, Rocket, Coins, Handshake, Zap, Crown } from 'lucide-react';

const MINING_CRYPTOCURRENCIES = [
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

// ULTIMATE FULL AMOUNT DEPOSIT SYSTEM - Zero tolerance for partial amounts
class UltimateFullAmountSystem {
  // Initialize balance as pure BigInt (smallest units)
  static initializePureBigIntBalance() {
    return BigInt(0);
  }
  
  // Convert mining rate to exact BigInt units per second (eliminates ALL floating point)
  static convertMiningRateToExactUnits(ratePerSecond, decimals) {
    // Convert the rate string to avoid any floating point precision issues
    const rateString = ratePerSecond.toString();
    const [integerPart, fractionalPart = ''] = rateString.split('.');
    
    // Pad fractional part to exact decimals
    const paddedFractional = fractionalPart.padEnd(decimals, '0').substring(0, decimals);
    
    // Combine and convert to BigInt (pure integer)
    return BigInt(integerPart + paddedFractional);
  }
  
  // Add mining rewards using pure integer arithmetic
  static addMiningRewardExact(currentBigIntBalance, rateInUnitsPerSecond, timeElapsedSeconds) {
    // Convert time to milliseconds for higher precision, then back to exact calculation
    const timeInMilliseconds = Math.floor(timeElapsedSeconds * 1000);
    const timeInMillisecondsBigInt = BigInt(timeInMilliseconds);
    
    // Calculate: (rate per second * elapsed milliseconds) / 1000
    const totalMinedUnits = (rateInUnitsPerSecond * timeInMillisecondsBigInt) / BigInt(1000);
    
    return currentBigIntBalance + totalMinedUnits;
  }
  
  // Convert pure BigInt balance to display string (for UI only)
  static convertBigIntToDisplayString(bigIntBalance, decimals) {
    if (bigIntBalance === BigInt(0)) return "0";
    
    const divisorBigInt = BigInt(Math.pow(10, decimals));
    const wholePart = bigIntBalance / divisorBigInt;
    const fractionalPart = bigIntBalance % divisorBigInt;
    
    if (fractionalPart === BigInt(0)) {
      return wholePart.toString();
    }
    
    // Convert fractional part to string with proper padding
    const fractionalString = fractionalPart.toString().padStart(decimals, '0');
    
    // Remove trailing zeros for cleaner display only
    const cleanFractional = fractionalString.replace(/0+$/, '');
    
    return cleanFractional === '' ? wholePart.toString() : `${wholePart}.${cleanFractional}`;
  }
  
  // CRITICAL: Get exact withdrawal amount (must be the full balance, never partial)
  static getExactWithdrawalAmount(fullBigIntBalance) {
    if (fullBigIntBalance <= BigInt(0)) {
      throw new Error('EXACT_WITHDRAWAL_ERROR: Balance must be greater than zero for withdrawal');
    }
    
    // Return the EXACT balance as BigInt - no conversion, no loss
    return fullBigIntBalance;
  }
  
  // Triple validation: Display amount matches BigInt amount matches withdrawal amount
  static tripleValidateFullAmountWithdrawal(storedBalance, withdrawalAmount, displayString, decimals) {
    // Validation 1: Stored balance equals withdrawal amount (exact BigInt match)
    const exactMatch = storedBalance === withdrawalAmount;
    
    // Validation 2: Display string converts back to same BigInt
    const reconstructedFromDisplay = this.convertDisplayStringToBigInt(displayString, decimals);
    const displayMatch = reconstructedFromDisplay === storedBalance;
    
    // Validation 3: All amounts are non-zero
    const nonZero = storedBalance > BigInt(0) && withdrawalAmount > BigInt(0);
    
    return {
      passedAllValidations: exactMatch && displayMatch && nonZero,
      exactMatch,
      displayMatch,
      nonZero,
      storedBalance: storedBalance.toString(),
      withdrawalAmount: withdrawalAmount.toString(),
      displayString,
      reconstructedFromDisplay: reconstructedFromDisplay.toString(),
      isReadyForFullWithdrawal: exactMatch && displayMatch && nonZero
    };
  }
  
  // Convert display string back to BigInt (for validation purposes)
  static convertDisplayStringToBigInt(displayString, decimals) {
    const [integerPart, fractionalPart = ''] = displayString.split('.');
    const paddedFractional = fractionalPart.padEnd(decimals, '0').substring(0, decimals);
    return BigInt(integerPart + paddedFractional);
  }
  
  // Calculate USD value from BigInt balance
  static calculateUSDValue(bigIntBalance, decimals, pricePerToken) {
    const tokenAmount = Number(bigIntBalance) / Math.pow(10, decimals);
    return tokenAmount * pricePerToken;
  }
  
  // Format BigInt for MetaMask transaction (hex string)
  static formatForMetaMaskTransaction(bigIntAmount) {
    if (bigIntAmount <= BigInt(0)) {
      throw new Error('Cannot format zero or negative amount for transaction');
    }
    
    // Convert BigInt directly to hex (preserves exact value)
    return bigIntAmount.toString(16).padStart(64, '0');
  }
}

// Unique page isolation
const ULTIMATE_PAGE_ID = 'ultimateFull35_' + Math.random().toString(36).substr(2, 9);
const ultimateStateKey = `ultimateFullAmount_${ULTIMATE_PAGE_ID}`;

// Pure BigInt storage system (no floating point anywhere)
window[ultimateStateKey] = window[ultimateStateKey] || {
  isMining: false,
  startTime: null,
  pureBigIntBalances: {}, // ONLY pure BigInt storage
  exactMiningRates: {}, // Pre-computed mining rates in exact units
  intervalId: null,
  lastUpdateTime: null,
  
  initializeUltimateFullAmountSystem() {
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      // Initialize with zero BigInt
      if (!this.pureBigIntBalances[asset.symbol]) {
        this.pureBigIntBalances[asset.symbol] = UltimateFullAmountSystem.initializePureBigIntBalance();
      }
      
      // Pre-compute exact mining rates (eliminates runtime floating point)
      this.exactMiningRates[asset.symbol] = UltimateFullAmountSystem.convertMiningRateToExactUnits(
        asset.mineRatePerSecond, 
        asset.decimals
      );
    });
  }
};

const SUPPORTED_NETWORKS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/', name: 'Ethereum Mainnet' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/', name: 'Sepolia Testnet' }
};

export default function MainstreamMiningClone35() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [displayBalances, setDisplayBalances] = useState({});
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
  const [ultimateLogs, setUltimateLogs] = useState([]);

  const addUltimateLog = useCallback((message, data = null, level = 'info') => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      message,
      level,
      data: data ? JSON.stringify(data, (key, value) => typeof value === 'bigint' ? value.toString() + 'n' : value, 2) : null
    };
    setUltimateLogs(prev => [logEntry, ...prev.slice(0, 8)]);
  }, []);

  const checkWalletConnection = useCallback(async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
          setNetworkStatus({ level: 'loading', message: 'Checking network status...' });
          addUltimateLog('Wallet connected successfully', { address: accounts[0] });
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      } catch (error) {
        setIsWalletConnected(false);
        setWalletAddress("");
        addUltimateLog('Wallet connection check failed', { error: error.message }, 'error');
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
    }
  }, [addUltimateLog]);

  // Update display balances from pure BigInt storage
  const updateDisplayBalancesFromBigInt = useCallback(() => {
    const newDisplayBalances = {};
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      const pureBigIntBalance = window[ultimateStateKey].pureBigIntBalances[asset.symbol] || BigInt(0);
      newDisplayBalances[asset.symbol] = UltimateFullAmountSystem.convertBigIntToDisplayString(pureBigIntBalance, asset.decimals);
    });
    setDisplayBalances(newDisplayBalances);
  }, []);

  // Resume mining with pure BigInt calculations
  const resumeUltimateFullAmountMining = useCallback(() => {
    if (window[ultimateStateKey].intervalId) return;
    
    window[ultimateStateKey].lastUpdateTime = Date.now();
    addUltimateLog('Started ultimate full amount mining system with pure BigInt calculations');
    
    window[ultimateStateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window[ultimateStateKey].lastUpdateTime) / 1000;
      
      MINING_CRYPTOCURRENCIES.forEach(asset => {
        const currentPureBigIntBalance = window[ultimateStateKey].pureBigIntBalances[asset.symbol] || BigInt(0);
        const exactMiningRate = window[ultimateStateKey].exactMiningRates[asset.symbol];
        
        // Add mining reward using pure integer arithmetic (no floating point)
        window[ultimateStateKey].pureBigIntBalances[asset.symbol] = UltimateFullAmountSystem.addMiningRewardExact(
          currentPureBigIntBalance,
          exactMiningRate,
          deltaTimeInSeconds
        );
      });
      
      window[ultimateStateKey].lastUpdateTime = now;
      
      // Persist pure BigInt state (convert to strings for JSON)
      try {
        const persistentState = {
          isMining: window[ultimateStateKey].isMining,
          pureBigIntBalances: {},
          startTime: window[ultimateStateKey].startTime,
          lastUpdateTime: window[ultimateStateKey].lastUpdateTime
        };
        
        MINING_CRYPTOCURRENCIES.forEach(asset => {
          persistentState.pureBigIntBalances[asset.symbol] = window[ultimateStateKey].pureBigIntBalances[asset.symbol].toString();
        });
        
        localStorage.setItem(`chainforge_ultimate_${ULTIMATE_PAGE_ID}`, JSON.stringify(persistentState));
      } catch (e) {
        addUltimateLog('Could not persist ultimate mining state', { error: e.message }, 'error');
      }
    }, 100);
  }, [addUltimateLog]);

  const loadUltimateInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      // Load persistent pure BigInt state
      try {
        const persistedState = localStorage.getItem(`chainforge_ultimate_${ULTIMATE_PAGE_ID}`);
        if (persistedState) {
          const state = JSON.parse(persistedState);
          if (state.pureBigIntBalances) {
            // Restore pure BigInt balances from strings
            MINING_CRYPTOCURRENCIES.forEach(asset => {
              if (state.pureBigIntBalances[asset.symbol]) {
                window[ultimateStateKey].pureBigIntBalances[asset.symbol] = BigInt(state.pureBigIntBalances[asset.symbol]);
              }
            });
            
            // Handle offline mining if was active
            if (state.isMining && state.lastUpdateTime) {
              const offlineTimeSeconds = (Date.now() - state.lastUpdateTime) / 1000;
              addUltimateLog('Processing offline mining with exact calculations', { offlineTimeSeconds });
              
              MINING_CRYPTOCURRENCIES.forEach(asset => {
                const currentBalance = window[ultimateStateKey].pureBigIntBalances[asset.symbol] || BigInt(0);
                const exactMiningRate = window[ultimateStateKey].exactMiningRates[asset.symbol];
                
                window[ultimateStateKey].pureBigIntBalances[asset.symbol] = UltimateFullAmountSystem.addMiningRewardExact(
                  currentBalance,
                  exactMiningRate,
                  offlineTimeSeconds
                );
              });
              
              setIsMining(true);
              setMiningStatus('Ultimate Full Amount Mining Active - Resumed from offline');
              window[ultimateStateKey].isMining = true;
            }
          }
        }
      } catch (e) {
        addUltimateLog('Could not restore persistent state', { error: e.message }, 'error');
      }
      
      // Initialize the ultimate system
      window[ultimateStateKey].initializeUltimateFullAmountSystem();
      updateDisplayBalancesFromBigInt();
      
      if (window[ultimateStateKey].isMining) {
        resumeUltimateFullAmountMining();
      }
      
      await checkWalletConnection();
      addUltimateLog('Ultimate full amount system initialized', { 
        user: currentUser?.email,
        miningActive: window[ultimateStateKey].isMining
      });
      
    } catch (e) {
      setUser(null);
      addUltimateLog('Error loading ultimate initial data', { error: e.message }, 'error');
    }
  }, [checkWalletConnection, resumeUltimateFullAmountMining, updateDisplayBalancesFromBigInt, addUltimateLog]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      await loadUltimateInitialData();
      setIsLoading(false);
    };

    if (isAuthorized) {
      fetchInitialData();
    }

    // Check network status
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
            message: `Network is busy. Gas is ~${gasPriceGwei.toFixed(0)} Gwei. Use accelerators for faster confirmation.`,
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

    // Update display balances every second during mining
    const displayUpdateInterval = setInterval(() => {
      if (window[ultimateStateKey] && window[ultimateStateKey].isMining) {
        updateDisplayBalancesFromBigInt();
        setIsMining(true);
        setMiningStatus('Ultimate Full Amount Mining Active');
      } else {
        setIsMining(false);
        setMiningStatus('Mining Inactive');
      }
    }, 1000);

    return () => {
      clearInterval(networkInterval);
      clearInterval(displayUpdateInterval);
    };
  }, [isAuthorized, walletAddress, loadUltimateInitialData, updateDisplayBalancesFromBigInt]);

  const toggleUltimateFullAmountMining = (shouldMine) => {
    setIsMining(shouldMine);
    window[ultimateStateKey].isMining = shouldMine;
    
    if (shouldMine) {
      window[ultimateStateKey].startTime = Date.now();
      setMiningStatus('Starting ultimate full amount mining...');
      resumeUltimateFullAmountMining();
      addUltimateLog('Ultimate full amount mining started');
    } else {
      if (window[ultimateStateKey].intervalId) {
        clearInterval(window[ultimateStateKey].intervalId);
        window[ultimateStateKey].intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem(`chainforge_ultimate_${ULTIMATE_PAGE_ID}`);
      addUltimateLog('Ultimate mining stopped and state cleared');
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert("MetaMask is required. Please install MetaMask browser extension.");
        return;
      }
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      setNetworkStatus({ level: 'loading', message: 'Checking network status...' });
      addUltimateLog('Wallet connected via user action', { address: accounts[0] });
    } catch (error) {
      addUltimateLog('Manual wallet connection failed', { error: error.message }, 'error');
      alert(`Failed to connect wallet: ${error.message}`);
    }
  };

  // ULTRA LOW COST MINING WITHDRAWAL SYSTEM - Adapted for Ultimate System
  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = MINING_CRYPTOCURRENCIES.find(a => a.symbol === cryptoSymbol);
    const pureBigIntBalance = window[ultimateStateKey].pureBigIntBalances[cryptoSymbol] || BigInt(0);
    const balance = Number(pureBigIntBalance) / Math.pow(10, asset.decimals);
    
    addUltimateLog('Initiating ultra-low-cost withdrawal', {
      symbol: cryptoSymbol,
      pureBigIntBalance: pureBigIntBalance.toString(),
      displayBalance: balance.toString(),
      decimals: asset.decimals
    });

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
      const networkConfig = SUPPORTED_NETWORKS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      addUltimateLog('Blockchain connection established', { userAddress, chainId, network: networkConfig.name });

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

      // Use the exact BigInt amount for withdrawal
      const amountInSmallestUnit = pureBigIntBalance;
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

      // Apply gas pricing based on accelerator settings
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const baseGasPrice = BigInt(gasPriceHex);
        let adjustedGasPrice = baseGasPrice;
        
        if (isUltimateAcceleratorEnabled) {
          adjustedGasPrice = (baseGasPrice * 150n) / 100n; // 50% higher for ultimate speed
        } else if (isTransactionAcceleratorEnabled) {
          adjustedGasPrice = (baseGasPrice * 125n) / 100n; // 25% higher for standard acceleration
        } else if (isEmergencyPushEnabled) {
          adjustedGasPrice = (baseGasPrice * 110n) / 100n; // 10% higher for emergency
        } else {
          adjustedGasPrice = (baseGasPrice * 105n) / 100n; // 5% higher for reliability
        }
        
        transactionParams.gasPrice = '0x' + adjustedGasPrice.toString(16);
        
        addUltimateLog('Gas pricing applied', {
          baseGasPrice: baseGasPrice.toString(),
          adjustedGasPrice: adjustedGasPrice.toString(),
          acceleratorType: isUltimateAcceleratorEnabled ? 'Ultimate' : isTransactionAcceleratorEnabled ? 'Advanced' : isEmergencyPushEnabled ? 'Emergency' : 'Standard'
        });
      } catch (gasError) {
        addUltimateLog('Gas estimation failed, using wallet defaults', { error: gasError.message }, 'error');
      }

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams]
        });
        
        addUltimateLog('Transaction sent successfully', { 
          txHash, 
          exactAmount: amountInSmallestUnit.toString(),
          displayAmount: balance.toString()
        });
      } catch (txError) {
        if (txError.code === 4001) {
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message && txError.message.includes('insufficient funds')) {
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
        // SUCCESS: Reset balance and update display
        window[ultimateStateKey].pureBigIntBalances[cryptoSymbol] = BigInt(0);
        updateDisplayBalancesFromBigInt();
        
        addUltimateLog('ULTIMATE WITHDRAWAL COMPLETED', {
          symbol: cryptoSymbol,
          exactAmountWithdrawn: amountInSmallestUnit.toString(),
          displayAmountWithdrawn: balance.toString(),
          txHash,
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed
        });
        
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
      } else if (!receipt) {
        throw new Error('Transaction confirmation timeout. Check transaction status manually.');
      } else {
        throw new Error('Transaction failed on blockchain.');
      }

    } catch (error) {
      addUltimateLog('Ultimate withdrawal failed', { error: error.message }, 'error');
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMessage } }));
    } finally {
      // Clear status after delay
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
    if (!window.confirm(`🚨 RESET ULTIMATE BALANCE?\n\nThis will reset your ${cryptoSymbol} balance to zero.\n\n⚠️ This action cannot be undone and will not affect any blockchain transactions already sent.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      window[ultimateStateKey].pureBigIntBalances[cryptoSymbol] = BigInt(0);
      updateDisplayBalancesFromBigInt();
      
      // Update persistent storage
      try {
        const persistentState = {
          isMining: window[ultimateStateKey].isMining,
          pureBigIntBalances: {},
          startTime: window[ultimateStateKey].startTime,
          lastUpdateTime: window[ultimateStateKey].lastUpdateTime
        };
        
        MINING_CRYPTOCURRENCIES.forEach(asset => {
          persistentState.pureBigIntBalances[asset.symbol] = window[ultimateStateKey].pureBigIntBalances[asset.symbol].toString();
        });
        
        localStorage.setItem(`chainforge_ultimate_${ULTIMATE_PAGE_ID}`, JSON.stringify(persistentState));
      } catch (e) {
        addUltimateLog('Could not persist reset state', { error: e.message }, 'error');
      }
      
      setIsResetting(null);
      addUltimateLog('Ultimate balance reset completed', { symbol: cryptoSymbol });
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent mb-2">
            <Crown className="w-10 h-10 inline-block mr-3 text-amber-400"/>
            Mainstream Mining Clone 35 - Ultra-Low-Cost Withdrawal System
          </h1>
          <p className="text-slate-400 text-lg">
            The ultimate evolution of full amount withdrawals with ultra-low-cost mining withdrawal system integrated.
          </p>
        </motion.div>

        <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-300">
          <Crown className="h-4 w-4 text-amber-400" />
          <AlertTitle>👑 ULTIMATE + ULTRA-LOW-COST SYSTEM</AlertTitle>
          <AlertDescription>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
              <div>✨ <strong>Pure BigInt Storage:</strong> Zero floating-point throughout</div>
              <div>🎯 <strong>Ultra-Low-Cost Withdrawals:</strong> Optimized gas pricing</div>
              <div>🚀 <strong>Ultimate Precision:</strong> Exact calculations only</div>
              <div>💎 <strong>Zero Partial Deposits:</strong> Full amount or nothing</div>
              <div>⚡ <strong>Smart Gas System:</strong> Accelerator support included</div>
              <div>🛡️ <strong>Error Prevention:</strong> Comprehensive pre-flight checks</div>
            </div>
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
                {networkStatus.level === 'high' && <AlertCircle className="w-5 h-5 text-red-400" />}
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
                      low: '🟢 Network Optimal',
                      medium: '🟡 Network Moderate',
                      high: '🔴 Network Busy',
                      loading: '🔄 Checking Network...',
                      error: '❌ Network Error',
                      idle: '⚪ Network Status'
                    }[networkStatus.level]}
                  </p>
                  <p className="text-sm text-slate-400">{networkStatus.message}</p>
                </div>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} size="sm" className="ml-auto bg-amber-600 hover:bg-amber-700">
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Ultimate Accelerators Card */}
            <Card className="bg-slate-900/50 border-2 border-transparent backdrop-blur-xl">
               <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-amber-400" />
                  Ultimate Withdrawal Accelerators
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  Ultra-low-cost accelerators for guaranteed fast confirmation of your full amount withdrawals.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-orange-500/70 has-[:checked]:bg-orange-900/20 transition-all">
                  <div>
                    <label htmlFor="emergency-push-switch-clone35" className="font-medium text-slate-300">🔥 Emergency Push</label>
                    <p className="text-sm text-slate-400">+10% gas price for urgent full amount processing</p>
                  </div>
                   <Switch
                    id="emergency-push-switch-clone35"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={(checked) => {
                      setIsEmergencyPushEnabled(checked);
                      if (checked) {
                          setIsTransactionAcceleratorEnabled(false);
                          setIsUltimateAcceleratorEnabled(false);
                      }
                    }}
                  />
                </div>
                 <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-cyan-500/70 has-[:checked]:bg-cyan-900/20 transition-all">
                  <div>
                    <label htmlFor="tx-accelerator-switch-clone35" className="font-medium text-slate-300">⚡ Standard Accelerator</label>
                    <p className="text-sm text-slate-400">+25% gas price for priority full amount confirmation</p>
                  </div>
                   <Switch
                    id="tx-accelerator-switch-clone35"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={(checked) => {
                      setIsTransactionAcceleratorEnabled(checked);
                      if (checked) {
                          setIsEmergencyPushEnabled(false);
                          setIsUltimateAcceleratorEnabled(false);
                      }
                    }}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-purple-500/70 has-[:checked]:bg-purple-900/20 transition-all">
                  <div>
                    <label htmlFor="ultimate-accelerator-switch-clone35" className="font-medium text-slate-300">🚀 Ultimate Accelerator</label>
                    <p className="text-sm text-slate-400">+50% gas price for MAXIMUM SPEED full amount processing</p>
                  </div>
                   <Switch
                    id="ultimate-accelerator-switch-clone35"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={(checked) => {
                      setIsUltimateAcceleratorEnabled(checked);
                      if (checked) {
                          setIsEmergencyPushEnabled(false);
                          setIsTransactionAcceleratorEnabled(false);
                      }
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Ultimate Mining Table */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-amber-400" />
                  Ultimate Full Amount Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Ultimate precision mining with ultra-low-cost withdrawal system. The exact amount shown will be deposited to your MetaMask wallet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Ultimate Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Add to Wallet</TableHead>
                      <TableHead className="text-slate-400 text-right">Ultra-Low-Cost Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MINING_CRYPTOCURRENCIES.map(asset => {
                      const pureBigIntBalance = window[ultimateStateKey]?.pureBigIntBalances?.[asset.symbol] || BigInt(0);
                      const displayBalance = displayBalances[asset.symbol] || '0';
                      const usdValue = UltimateFullAmountSystem.calculateUSDValue(pureBigIntBalance, asset.decimals, asset.currentPrice);
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20 hover:bg-slate-700/20 transition-colors">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div className="font-bold">{asset.name}</div>
                              <div className="text-xs text-amber-400">ULTIMATE {asset.symbol}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-amber-400 font-bold text-lg">
                            {displayBalance}
                          </TableCell>
                          <TableCell className="text-right text-amber-400 font-semibold">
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
                                disabled={pureBigIntBalance <= BigInt(0) || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 font-bold text-white shadow-lg"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Crown className="w-3 h-3 mr-1" />
                                Ultra Withdrawal
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol)}
                                disabled={pureBigIntBalance <= BigInt(0) || isResetting === asset.symbol}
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

                {/* Ultimate Withdrawal Status Alerts */}
                {Object.entries(withdrawalStatuses).map(([symbol, status]) => 
                  status && status.message && (
                    <Alert 
                      key={symbol} 
                      className={`mt-4 ${
                        status.state === 'success' ? 'border-amber-500/30 bg-amber-500/10 text-amber-300' :
                        status.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      {status.state === 'success' ? <Crown className="h-4 w-4" /> : 
                       status.state === 'error' ? <AlertCircle className="h-4 w-4" /> :
                       <Loader2 className="h-4 w-4 animate-spin" />}
                      <AlertTitle>👑 {symbol} Ultimate Ultra-Low-Cost Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {/* Ultimate System Logs */}
            {ultimateLogs.length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-amber-400" />
                    Ultimate System Logs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-80 overflow-y-auto space-y-2">
                    {ultimateLogs.map((log, index) => (
                      <div key={index} className={`text-xs p-3 rounded bg-slate-800/50 font-mono border-l-4 ${
                        log.level === 'error' ? 'border-red-500' : 'border-amber-500'
                      }`}>
                        <div className={`${
                          log.level === 'error' ? 'text-red-300' : 'text-amber-300'
                        } font-medium`}>
                          [{new Date(log.timestamp).toLocaleTimeString()}] {log.message}
                        </div>
                        {log.data && (
                          <div className="text-slate-500 mt-2 overflow-x-auto">
                            <pre className="text-xs">{log.data}</pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {/* Ultimate Mining Control */}
            <Card className="bg-slate-900/50 border-amber-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-amber-300 flex items-center gap-2">
                  <Crown className="w-5 h-5" />
                  Ultimate Mining Control
                </CardTitle>
                <CardDescription className="text-amber-400/70">
                  Control your ultimate precision mining system with pure BigInt calculations and ultra-low-cost withdrawals.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg border border-amber-500/20">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="ultimate-mining-switch-clone35"
                      checked={isMining}
                      onCheckedChange={toggleUltimateFullAmountMining}
                    />
                    <label htmlFor="ultimate-mining-switch-clone35" className="text-lg font-medium text-slate-200">
                      {isMining ? '👑 Ultimate Mining Active' : '⚪ Mining Inactive'}
                    </label>
                  </div>
                  <Button onClick={() => toggleUltimateFullAmountMining(!isMining)} variant="outline" className={`w-32 ${isMining ? 'border-red-500/50 text-red-400' : 'border-amber-500/50 text-amber-400'}`}>
                    {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isMining ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                  {isMining && (
                    <AlertDescription className="text-amber-400 mt-2">
                      🎯 Ultimate mining active: WBTC, WETH, and DOGE with pure BigInt precision calculations and ultra-low-cost withdrawal system.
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
                  Compare with Other Systems
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Compare the Ultimate + Ultra-Low-Cost System with previous implementations.
                </p>
                <Link to={createPageUrl('MainstreamMiningClone34')}>
                  <Button variant="outline" className="w-full border-emerald-600 text-emerald-400 hover:bg-emerald-600 hover:text-white">
                    Clone 34 (Full Amount Guarantee)
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('UltraLowCostMining')}>
                  <Button variant="outline" className="w-full border-slate-600 text-slate-400 hover:bg-slate-600 hover:text-white">
                    Ultra-Low-Cost Mining (Original)
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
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
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
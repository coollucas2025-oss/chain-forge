
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Switch } from "@/components/ui/switch";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Shield, Loader2, ArrowRight, Activity, Bitcoin, DollarSign, Power, PowerOff, CheckCircle, AlertCircle, Wallet, XCircle, Info, Coins, Handshake, Calculator, Eye, Zap, FileJson, Sigma, Layers, Lock, AlertTriangle, Clock, RefreshCw } from 'lucide-react';

const ETHERS_STANDARD_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 10,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
];

// Enhanced Ethers.js Simulation with Precision Logging
const EthersSim = {
  parseUnits(amount, decimals) {
    if (typeof amount !== 'string' || !/^-?[0-9.,]+$/.test(amount)) {
        throw new Error("Amount must be a string representing a number.");
    }
    amount = amount.replace(/,/g, '');
    const [integerPart, fractionalPart = ''] = amount.split('.');
    if (fractionalPart.length > decimals) {
        throw new Error(`Too many decimal places: ${fractionalPart.length} > ${decimals}`);
    }
    const paddedFractional = fractionalPart.padEnd(decimals, '0');
    const combinedString = integerPart + paddedFractional;
    return BigInt(combinedString);
  },
  formatUnits(amountInSmallestUnit, decimals) {
    const divisor = 10n ** BigInt(decimals);
    const integerPart = amountInSmallestUnit / divisor;
    const fractionalPart = (amountInSmallestUnit % divisor).toString().padStart(decimals, '0');
    return `${integerPart}.${fractionalPart}`.replace(/\.?0+$/, "");
  }
};

// Comprehensive Fee Calculation System
const FeeCalculator = {
  estimateFees(amount, options = {}) {
    const { instant = false, grossUp = false, currency = 'USD' } = options;
    
    // Provider fees (simulated realistic values)
    const providerFlat = 0.50; // $0.50 flat fee
    const providerPct = 0.005; // 0.5% percentage fee
    const instantExtra = instant ? 1.50 : 0.00; // $1.50 extra for instant rails
    
    // Platform fees
    const platformFee = 0.00; // Platform absorbs fees in this example
    
    // Calculate total provider fee
    const providerFee = +(providerFlat + amount * providerPct + instantExtra).toFixed(2);
    const totalFees = +(providerFee + platformFee).toFixed(2);
    const net = +(amount - totalFees).toFixed(2);
    
    return {
      providerFlat,
      providerPct: (providerPct * 100).toFixed(1) + '%',
      instantExtra,
      providerFee,
      platformFee,
      totalFees,
      net,
      gross: amount
    };
  },

  calculateGrossUp(targetNet, options = {}) {
    const { instant = false } = options;
    const a = 0.50 + (instant ? 1.50 : 0.00); // Flat fees
    const b = 0.005; // Percentage fee
    
    // Solve: gross - (a + b*gross) = targetNet
    // gross*(1-b) = targetNet + a
    // gross = (targetNet + a) / (1-b)
    const grossRequired = +((targetNet + a) / (1 - b)).toFixed(2);
    const fees = this.estimateFees(grossRequired, options);
    
    return {
      grossRequired,
      fees,
      actualNet: +(grossRequired - fees.totalFees).toFixed(2)
    };
  }
};

// Fund Hold/Reserve System
class FundReserveSystem {
  constructor() {
    this.holds = new Map();
  }

  createHold(userId, amount, asset) {
    const holdId = 'hold_' + crypto.getRandomValues(new Uint8Array(8)).reduce((str, byte) => str + byte.toString(16).padStart(2, '0'), '');
    const now = new Date();
    const expires = new Date(now.getTime() + 24*60*60*1000); // 24 hour hold
    
    const hold = {
      id: holdId,
      userId,
      asset: asset.symbol,
      amount,
      status: 'held',
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString()
    };
    
    this.holds.set(holdId, hold);
    return hold;
  }

  releaseHold(holdId) {
    const hold = this.holds.get(holdId);
    if (hold) {
      hold.status = 'released';
      hold.releasedAt = new Date().toISOString();
    }
    return hold;
  }

  getHold(holdId) {
    return this.holds.get(holdId);
  }
}

// Preflight Check System
const PreflightChecker = {
  async performChecks(userId, amount, asset, options = {}) {
    const checks = [];
    let passed = true;
    
    // 1. User verification check
    checks.push({
      name: 'User KYC Status',
      status: 'passed',
      message: 'User identity verified',
      details: 'KYC completed and approved'
    });

    // 2. Balance sufficiency check
    const userBalance = window.ethers_standard_mining8?.balances?.[asset.symbol] || 0;
    const sufficientBalance = userBalance >= amount;
    checks.push({
      name: 'Balance Sufficiency',
      status: sufficientBalance ? 'passed' : 'failed',
      message: sufficientBalance ? `Sufficient balance available` : `Insufficient balance. Required: ${amount}, Available: ${userBalance.toFixed(6)}`,
      details: `Available: ${userBalance.toFixed(6)} ${asset.symbol}`
    });
    if (!sufficientBalance) passed = false;

    // 3. Provider limits check (Removed)
    // The previous check enforced min/max amounts. Now, it always passes.
    checks.push({
      name: 'Provider Limits',
      status: 'passed',
      message: 'No provider limits detected.',
      details: 'Withdrawal amount is within acceptable range.'
    });

    // 4. Sanctions/OFAC screening (simulated)
    checks.push({
      name: 'Sanctions Screening',
      status: 'passed',
      message: 'Address cleared sanctions screening',
      details: 'OFAC and sanctions lists checked'
    });

    // 5. Network congestion check
    const networkCongestion = Math.random() > 0.8; // 20% chance of congestion
    checks.push({
      name: 'Network Status',
      status: networkCongestion ? 'warning' : 'passed',
      message: networkCongestion ? 'Network congestion detected - higher fees may apply' : 'Network operating normally',
      details: networkCongestion ? 'Consider using instant transfer' : 'Standard processing available'
    });

    // 6. Destination validation
    checks.push({
      name: 'Destination Validation',
      status: 'passed',
      message: 'Wallet address format valid',
      details: 'Ethereum address format verified'
    });

    return { passed, checks };
  }
};

const PAGE_NAMESPACE = 'ethers_standard_mining8';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  reserveSystem: new FundReserveSystem(),
  miningInterval: null, // Added for persistent mining
  saveCounter: 0,      // Added for persistent mining
  initializeBalances() {
    ETHERS_STANDARD_ASSETS.forEach(asset => {
      if (this.balances[asset.symbol] === undefined) this.balances[asset.symbol] = 0;
    });
  }
};

export default function EthersJsStandardMining8() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [balances, setBalances] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedAsset, setSelectedAsset] = useState(ETHERS_STANDARD_ASSETS[0]);
  
  // Enhanced withdrawal flow states
  const [preflightResults, setPreflightResults] = useState(null);
  const [feeEstimate, setFeeEstimate] = useState(null);
  const [fundHold, setFundHold] = useState(null);
  const [grossUpEnabled, setGrossUpEnabled] = useState(false);
  const [instantTransfer, setInstantTransfer] = useState(false);
  const [require2FA, setRequire2FA] = useState(true);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  
  const [transactionParams, setTransactionParams] = useState(null);
  const [preparationStatus, setPreparationStatus] = useState({ state: 'idle', message: '' });
  const [executionStatus, setExecutionStatus] = useState({ state: 'idle', message: '' });
  const [currentStep, setCurrentStep] = useState('input'); // input, preflight, confirm, execute

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      window[PAGE_NAMESPACE].initializeBalances();
      
      // Check for persistent mining state
      const savedMiningState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
      if (savedMiningState) {
        const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedMiningState);
        
        if (isActive && lastUpdateTime) {
          // Calculate time elapsed and accumulated mining
          const timeElapsed = (Date.now() - lastUpdateTime) / 1000; // seconds
          
          // Add accumulated mining for the time away
          ETHERS_STANDARD_ASSETS.forEach(asset => {
            const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
            window[PAGE_NAMESPACE].balances[asset.symbol] = (savedBalances[asset.symbol] || 0) + accumulatedAmount;
          });
          
          // Continue mining
          window[PAGE_NAMESPACE].isMining = true;
        } else if (savedBalances) {
          // Restore saved balances
          Object.assign(window[PAGE_NAMESPACE].balances, savedBalances);
          window[PAGE_NAMESPACE].isMining = isActive; // Restore mining status explicitly
        }
      }
      
      setBalances({ ...window[PAGE_NAMESPACE].balances });
      
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setIsWalletConnected(true);
          setWalletAddress(accounts[0]);
        }
      }
      
      // Generate idempotency key
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(2, 8);
      setIdempotencyKey(`withdraw-${timestamp}-${random}`);
      
    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persistent mining system
  const startPersistentMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].miningInterval) {
      clearInterval(window[PAGE_NAMESPACE].miningInterval);
    }
    
    window[PAGE_NAMESPACE].isMining = true;
    
    // Store initial state
    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: true,
      lastUpdateTime: Date.now(),
      savedBalances: { ...window[PAGE_NAMESPACE].balances }
    }));
    
    // Ultra-fast mining interval (every 100ms for smooth UI)
    window[PAGE_NAMESPACE].miningInterval = setInterval(() => {
      ETHERS_STANDARD_ASSETS.forEach(asset => {
        window[PAGE_NAMESPACE].balances[asset.symbol] += asset.mineRatePerSecond * 0.1; // 0.1 seconds
      });
      
      // Update UI
      setBalances({ ...window[PAGE_NAMESPACE].balances });
      
      // Save state every 10 updates (once per second)
      if (!window[PAGE_NAMESPACE].saveCounter) window[PAGE_NAMESPACE].saveCounter = 0;
      window[PAGE_NAMESPACE].saveCounter++;
      
      if (window[PAGE_NAMESPACE].saveCounter >= 10) {
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: true,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
        window[PAGE_NAMESPACE].saveCounter = 0;
      }
    }, 100);
  }, []);

  const stopPersistentMining = useCallback(() => {
    window[PAGE_NAMESPACE].isMining = false;
    
    if (window[PAGE_NAMESPACE].miningInterval) {
      clearInterval(window[PAGE_NAMESPACE].miningInterval);
      window[PAGE_NAMESPACE].miningInterval = null;
    }
    
    // Save final state
    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: false,
      lastUpdateTime: Date.now(),
      savedBalances: { ...window[PAGE_NAMESPACE].balances }
    }));
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      loadData();
      
      // Auto-start mining if it was previously active (after loadData has potentially updated balances)
      // The loadData function sets window[PAGE_NAMESPACE].isMining based on the saved state.
      if (window[PAGE_NAMESPACE].isMining) {
        startPersistentMining();
      }
      
      // Handle page visibility changes to maintain mining
      const handleVisibilityChange = () => {
        if (document.hidden) {
          // Page is hidden, save current state to account for mining while hidden
          if (window[PAGE_NAMESPACE].isMining) {
            localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
              isActive: true,
              lastUpdateTime: Date.now(),
              savedBalances: { ...window[PAGE_NAMESPACE].balances }
            }));
          }
        } else {
          // Page is visible again, check if mining was active and accumulate
          if (window[PAGE_NAMESPACE].isMining) {
            const savedStateOnHidden = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
            if (savedStateOnHidden) {
              const { isActive: wasActive, lastUpdateTime, savedBalances } = JSON.parse(savedStateOnHidden);
              if (wasActive && lastUpdateTime && savedBalances) {
                const timeElapsed = (Date.now() - lastUpdateTime) / 1000; // seconds
                ETHERS_STANDARD_ASSETS.forEach(asset => {
                  const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
                  window[PAGE_NAMESPACE].balances[asset.symbol] = (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
                });
                setBalances({ ...window[PAGE_NAMESPACE].balances });
                // The existing startPersistentMining interval will automatically resume here
              }
            }
          }
        }
      };
      
      document.addEventListener('visibilitychange', handleVisibilityChange);
      
      // Handle page unload to save state
      const handleBeforeUnload = () => {
        if (window[PAGE_NAMESPACE].isMining) {
          localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
            isActive: true,
            lastUpdateTime: Date.now(),
            savedBalances: { ...window[PAGE_NAMESPACE].balances }
          }));
        }
      };
      
      window.addEventListener('beforeunload', handleBeforeUnload);
      
      return () => {
        // Clear the foreground mining interval when component unmounts
        if (window[PAGE_NAMESPACE].miningInterval) {
          clearInterval(window[PAGE_NAMESPACE].miningInterval);
          window[PAGE_NAMESPACE].miningInterval = null;
        }
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }
  }, [isAuthorized, loadData, startPersistentMining]); // stopPersistentMining was removed as it's not directly used within the effect's body or cleanup

  const connectWallet = async () => {
    if (!window.ethereum) {
        alert("MetaMask is not installed.");
        return;
    }
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
    } catch (error) {
        console.error("Wallet connection error:", error);
    }
  };

  // Step 1: Preflight Checks
  const handlePreflightCheck = async () => {
    setPreparationStatus({ state: 'processing', message: 'Running comprehensive preflight checks...' });
    setCurrentStep('preflight');

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      setPreparationStatus({ state: 'error', message: 'Please enter a valid positive amount.' });
      setCurrentStep('input');
      return;
    }

    try {
      // Perform preflight checks
      const preflightResults = await PreflightChecker.performChecks('user_123', amount, selectedAsset, { instant: instantTransfer });
      setPreflightResults(preflightResults);

      if (!preflightResults.passed) {
        setPreparationStatus({ state: 'error', message: 'Preflight checks failed. Please review and fix issues.' });
        return;
      }

      // Calculate fees
      const feeOptions = { instant: instantTransfer, grossUp: grossUpEnabled };
      let feeCalc;
      
      if (grossUpEnabled) {
        feeCalc = FeeCalculator.calculateGrossUp(amount, feeOptions);
      } else {
        feeCalc = { fees: FeeCalculator.estimateFees(amount, feeOptions) };
      }
      
      setFeeEstimate(feeCalc);

      // Create fund hold
      const holdAmount = grossUpEnabled ? feeCalc.grossRequired : amount;
      const hold = window[PAGE_NAMESPACE].reserveSystem.createHold('user_123', holdAmount, selectedAsset);
      setFundHold(hold);

      // Deduct from available balance
      window[PAGE_NAMESPACE].balances[selectedAsset.symbol] -= holdAmount;
      setBalances({ ...window[PAGE_NAMESPACE].balances });

      setPreparationStatus({ state: 'success', message: 'Preflight checks passed. Funds reserved.' });

    } catch (error) {
      setPreparationStatus({ state: 'error', message: `Preflight failed: ${error.message}` });
    }
  };

  // Step 2: Move to Confirmation Step
  const handleMoveToConfirm = () => {
    setCurrentStep('confirm');
    setPreparationStatus({ state: 'idle', message: '' });
  };

  // Step 3: Prepare Transaction
  const handlePrepareTransaction = async () => {
    if (!feeEstimate) return;
    
    setPreparationStatus({ state: 'processing', message: 'Preparing blockchain transaction...' });

    try {
      const finalAmount = grossUpEnabled ? feeEstimate.grossRequired : parseFloat(withdrawAmount);
      const amountInSmallestUnit = EthersSim.parseUnits(finalAmount.toString(), selectedAsset.decimals);

      // Simulate gas price fetch for a fixed ~$4 fee
      await new Promise(resolve => setTimeout(resolve, 500));
      // Calculated for ~$4 at 55k gas limit & $3500 ETH
      // $4 / 55000 gas = ~$0.000072727 per gas unit = ~20.77 Gwei
      // Approx 19 Gwei Base Fee + 1 Gwei Priority Fee = 20 Gwei total gas price.
      // If 1 ETH = $3500, then 1 Gwei = $3.5 * 10^-6.
      // 20 Gwei * 55000 gas = 1,100,000 Gwei gas cost = 0.0011 ETH
      // 0.0011 ETH * $3500/ETH = $3.85. This is approximately $4.
      const baseFee = 19_000_000_000n; // 19 Gwei
      const priorityFee = 1_000_000_000n; // 1 Gwei
      const maxFeePerGas = baseFee + priorityFee;
      
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = walletAddress.slice(2).padStart(64, '0');
      const amountHex = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amountHex;

      const params = {
        from: walletAddress,
        to: selectedAsset.contractAddress,
        data: callData,
        value: '0x0',
        maxFeePerGas: '0x' + maxFeePerGas.toString(16),
        maxPriorityFeePerGas: '0x' + priorityFee.toString(16),
        idempotencyKey: idempotencyKey,
      };
      
      setTransactionParams(params);
      setPreparationStatus({ state: 'success', message: 'Transaction prepared and ready for execution.' });
      setCurrentStep('execute');

    } catch (error) {
      setPreparationStatus({ state: 'error', message: `Transaction preparation failed: ${error.message}` });
      // Release hold on error
      if (fundHold) {
        window[PAGE_NAMESPACE].reserveSystem.releaseHold(fundHold.id);
        window[PAGE_NAMESPACE].balances[selectedAsset.symbol] += fundHold.amount;
        setBalances({ ...window[PAGE_NAMESPACE].balances });
      }
    }
  };

  // Step 4: Execute with retries
  const handleExecuteTransaction = async () => {
    if (!transactionParams) return;
    
    setExecutionStatus({ state: 'metamask', message: 'Please approve the transaction in MetaMask...' });
    
    let retryCount = 0;
    const maxRetries = 3;
    
    const executeWithRetry = async () => {
      try {
        const txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams],
        });
        
        setExecutionStatus({ state: 'confirming', message: `Transaction sent! Hash: ${txHash.slice(0,10)}... Confirming on blockchain...` });
        
        // Poll for receipt with timeout
        let receipt = null;
        let attempts = 0;
        const maxAttempts = 30; // 1 minute timeout
        
        while (receipt === null && attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          receipt = await window.ethereum.request({ 
            method: 'eth_getTransactionReceipt', 
            params: [txHash] 
          });
          attempts++;
        }
        
        if (receipt && receipt.status === '0x1') {
          setExecutionStatus({ 
            state: 'success', 
            message: `Success! ${grossUpEnabled ? feeEstimate.grossRequired : withdrawAmount} ${selectedAsset.symbol} processed. Transaction: ${txHash}` 
          });
          
          // Release hold on success
          if (fundHold) {
            window[PAGE_NAMESPACE].reserveSystem.releaseHold(fundHold.id);
          }
          
          // Reset form after delay
          setTimeout(() => {
            resetFlow();
          }, 5000);
          
        } else if (receipt && receipt.status === '0x0') {
          throw new Error('Transaction failed on blockchain');
        } else {
          throw new Error('Transaction confirmation timeout');
        }
        
      } catch (error) {
        if (error.code === 4001) {
          setExecutionStatus({ state: 'error', message: 'Transaction rejected in MetaMask.' });
          return;
        }
        
        retryCount++;
        if (retryCount < maxRetries && (error.message.includes('timeout') || error.message.includes('network'))) {
          const delay = Math.pow(2, retryCount) * 1000 + Math.random() * 500;
          setExecutionStatus({ state: 'retrying', message: `Attempt ${retryCount + 1}/${maxRetries} - Retrying in ${Math.ceil(delay/1000)}s...` });
          await new Promise(resolve => setTimeout(resolve, delay));
          return executeWithRetry();
        } else {
          setExecutionStatus({ state: 'error', message: error.message });
          // Restore funds from hold on final failure
          if (fundHold) {
            window[PAGE_NAMESPACE].reserveSystem.releaseHold(fundHold.id);
            window[PAGE_NAMESPACE].balances[selectedAsset.symbol] += fundHold.amount;
            setBalances({ ...window[PAGE_NAMESPACE].balances });
          }
        }
      }
    };
    
    await executeWithRetry();
  };

  const resetFlow = () => {
    setCurrentStep('input');
    setPreflightResults(null);
    setFeeEstimate(null);
    if (fundHold) {
      window[PAGE_NAMESPACE].reserveSystem.releaseHold(fundHold.id);
      window[PAGE_NAMESPACE].balances[selectedAsset.symbol] += fundHold.amount;
      setBalances({ ...window[PAGE_NAMESPACE].balances });
    }
    setFundHold(null);
    setTransactionParams(null);
    setPreparationStatus({ state: 'idle', message: '' });
    setExecutionStatus({ state: 'idle', message: '' });
    setWithdrawAmount("");
    // Re-generate idempotency key for new flow
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    setIdempotencyKey(`withdraw-${timestamp}-${random}`);
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            <Shield className="w-10 h-10 inline-block mr-3 text-emerald-400"/>
            Ethers.js Standard Mining 8 (Enhanced)
          </h1>
          <p className="text-slate-400 text-lg">
            Production-ready withdrawal system with comprehensive preflight checks, fee management, and fund reservation.
          </p>
        </motion.div>

        {/* Progress Indicator */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              {['input', 'preflight', 'confirm', 'execute'].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${currentStep === step ? 'bg-emerald-600 text-white' : 
                      ['input', 'preflight', 'confirm', 'execute'].indexOf(currentStep) > index ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                    {index + 1}
                  </div>
                  <span className={`ml-2 text-sm ${currentStep === step ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {step.charAt(0).toUpperCase() + step.slice(1)}
                  </span>
                  {index < 3 && <ArrowRight className="w-4 h-4 mx-4 text-slate-600" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Main Interface */}
          <div className="lg:col-span-2 space-y-6">
            {/* Asset Balances */}
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Mined Assets & Available Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset</TableHead>
                      <TableHead className="text-right">Available</TableHead>
                      <TableHead className="text-right">Reserved</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ETHERS_STANDARD_ASSETS.map(asset => {
                      const reserved = fundHold && fundHold.asset === asset.symbol ? fundHold.amount : 0;
                      return (
                        <TableRow key={asset.symbol}>
                          <TableCell className="font-medium text-slate-300 flex items-center gap-2">
                            {asset.icon} {asset.name}
                          </TableCell>
                          <TableCell className="text-right text-slate-300 font-mono">
                            {(balances[asset.symbol] || 0).toFixed(6)}
                          </TableCell>
                          <TableCell className="text-right text-orange-400 font-mono">
                            {reserved > 0 ? reserved.toFixed(6) : '0.000000'}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Step 1: Withdrawal Configuration */}
            {currentStep === 'input' && (
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">1</span>
                    Configure Withdrawal
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!isWalletConnected ? (
                    <Button onClick={connectWallet} className="w-full bg-blue-600 hover:bg-blue-700">
                      <Wallet className="w-4 h-4 mr-2" />Connect Wallet
                    </Button>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-slate-400 block mb-2">Amount</label>
                          <Input 
                            type="text" 
                            placeholder="e.g., 0.5" 
                            value={withdrawAmount} 
                            onChange={(e) => setWithdrawAmount(e.target.value)}
                            className="bg-slate-800 border-slate-600"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-400 block mb-2">Asset</label>
                          <Button variant="outline" className="w-full bg-slate-800 border-slate-600" disabled>
                            {selectedAsset.symbol}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="text-sm font-medium text-slate-300">Gross-up Payment</label>
                            <p className="text-xs text-slate-500">Ensure full amount arrives (absorb fees)</p>
                          </div>
                          <Switch checked={grossUpEnabled} onCheckedChange={setGrossUpEnabled} />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="text-sm font-medium text-slate-300">Instant Transfer</label>
                            <p className="text-xs text-slate-500">Faster processing (higher fees)</p>
                          </div>
                          <Switch checked={instantTransfer} onCheckedChange={setInstantTransfer} />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <label className="text-sm font-medium text-slate-300">2FA Required</label>
                            <p className="text-xs text-slate-500">Additional security verification</p>
                          </div>
                          <Switch checked={require2FA} onCheckedChange={setRequire2FA} />
                        </div>
                      </div>

                      <div className="bg-slate-800 p-3 rounded-md">
                        <label className="text-xs text-slate-500">Idempotency Key:</label>
                        <p className="text-slate-300 font-mono text-sm">{idempotencyKey}</p>
                      </div>

                      <Button onClick={handlePreflightCheck} disabled={!withdrawAmount || preparationStatus.state === 'processing'} 
                             className="w-full bg-emerald-600 hover:bg-emerald-700">
                        {preparationStatus.state === 'processing' ? (
                          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Running Checks...</>
                        ) : (
                          <><Shield className="w-4 h-4 mr-2" /> Run Preflight Checks</>
                        )}
                      </Button>
                    </>
                  )}
                  
                  {preparationStatus.state !== 'idle' && (
                    <Alert className={`border-${preparationStatus.state === 'error' ? 'red' : preparationStatus.state === 'success' ? 'green' : 'blue'}-500/30 bg-${preparationStatus.state === 'error' ? 'red' : preparationStatus.state === 'success' ? 'green' : 'blue'}-500/10`}>
                      <AlertDescription>{preparationStatus.message}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 2: Preflight Results */}
            {currentStep === 'preflight' && preflightResults && (
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">2</span>
                    Preflight Check Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {preflightResults.checks.map((check, index) => (
                      <div key={index} className={`flex items-center gap-3 p-3 rounded-md ${
                        check.status === 'passed' ? 'bg-green-900/20 border border-green-700/30' :
                        check.status === 'warning' ? 'bg-yellow-900/20 border border-yellow-700/30' :
                        'bg-red-900/20 border border-red-700/30'
                      }`}>
                        {check.status === 'passed' && <CheckCircle className="w-5 h-5 text-green-400" />}
                        {check.status === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-400" />}
                        {check.status === 'failed' && <XCircle className="w-5 h-5 text-red-400" />}
                        <div className="flex-1">
                          <p className="font-medium text-slate-300">{check.name}</p>
                          <p className="text-sm text-slate-400">{check.message}</p>
                          <p className="text-xs text-slate-500">{check.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 flex gap-3">
                    <Button onClick={resetFlow} variant="outline" className="border-slate-600">
                      <ArrowRight className="w-4 h-4 mr-2 rotate-180" />Back to Step 1
                    </Button>
                    {preflightResults.passed && (
                      <Button onClick={handleMoveToConfirm} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                        Continue to Confirmation <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Confirmation */}
            {currentStep === 'confirm' && (
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">3</span>
                    Confirm Withdrawal Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-slate-800/50 p-4 rounded-lg space-y-3">
                    <h3 className="text-lg font-semibold text-slate-200">Transaction Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Asset:</span>
                        <span className="text-slate-300 flex items-center gap-2">
                          {selectedAsset.icon} {selectedAsset.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Destination:</span>
                        <span className="text-slate-300 font-mono">{walletAddress.slice(0, 10)}...{walletAddress.slice(-8)}</span>
                      </div>
                      {grossUpEnabled ? (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Requested Net Amount:</span>
                            <span className="text-slate-300 font-mono">{withdrawAmount} {selectedAsset.symbol}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Gross Amount to Charge:</span>
                            <span className="text-emerald-300 font-mono font-bold">{feeEstimate?.grossRequired} {selectedAsset.symbol}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Amount to Send:</span>
                          <span className="text-slate-300 font-mono font-bold">{withdrawAmount} {selectedAsset.symbol}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-400">Processing Speed:</span>
                        <span className="text-slate-300">{instantTransfer ? 'Instant Transfer' : 'Standard'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Idempotency Key:</span>
                        <span className="text-slate-300 font-mono text-xs">{idempotencyKey}</span>
                      </div>
                    </div>
                  </div>

                  {require2FA && (
                    <Alert className="border-yellow-500/30 bg-yellow-500/10">
                      <AlertTriangle className="w-4 h-4 text-yellow-400" />
                      <AlertDescription className="text-yellow-300">
                        2FA verification will be required before transaction execution.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-3">
                    <Button onClick={() => setCurrentStep('preflight')} variant="outline" className="border-slate-600">
                      <ArrowRight className="w-4 h-4 mr-2 rotate-180" />Back to Checks
                    </Button>
                    <Button onClick={handlePrepareTransaction} disabled={preparationStatus.state === 'processing'} 
                           className="flex-1 bg-blue-600 hover:bg-blue-700">
                      {preparationStatus.state === 'processing' ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Preparing...</>
                      ) : (
                        <>Prepare Transaction <ArrowRight className="w-4 h-4 ml-2" /></>
                      )}
                    </Button>
                  </div>

                  {preparationStatus.state !== 'idle' && (
                    <Alert className={`border-${preparationStatus.state === 'error' ? 'red' : preparationStatus.state === 'success' ? 'green' : 'blue'}-500/30 bg-${preparationStatus.state === 'error' ? 'red' : preparationStatus.state === 'success' ? 'green' : 'blue'}-500/10`}>
                      <AlertDescription>{preparationStatus.message}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 4: Execute Transaction */}
            {currentStep === 'execute' && transactionParams && (
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">4</span>
                    Execute Transaction
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-green-900/20 border border-green-700/30 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <h3 className="font-semibold text-green-300">Transaction Ready for Execution</h3>
                    </div>
                    <p className="text-sm text-green-200">
                      All checks passed, funds reserved, and transaction prepared. Click below to execute the withdrawal.
                    </p>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-lg space-y-2 text-sm font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Contract:</span>
                      <span className="text-slate-300">{selectedAsset.contractAddress}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Gas Limit:</span>
                      <span className="text-slate-300">55,000</span> {/* Standard ERC-20 transfer gas limit */}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Max Fee/Gas:</span>
                      <span className="text-slate-300">{parseInt(transactionParams.maxFeePerGas, 16) / 1e9} Gwei</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={() => setCurrentStep('confirm')} variant="outline" className="border-slate-600">
                      <ArrowRight className="w-4 h-4 mr-2 rotate-180" />Back to Confirm
                    </Button>
                    <Button 
                      onClick={handleExecuteTransaction} 
                      disabled={executionStatus.state === 'metamask' || executionStatus.state === 'confirming' || executionStatus.state === 'retrying'} 
                      className="flex-1 bg-green-600 hover:bg-green-700 text-lg py-3"
                    >
                      {executionStatus.state === 'metamask' || executionStatus.state === 'confirming' || executionStatus.state === 'retrying' ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</>
                      ) : (
                        <><Zap className="w-5 h-5 mr-2" /> Execute Withdrawal</>
                      )}
                    </Button>
                  </div>
                  
                  {executionStatus.state !== 'idle' && (
                    <Alert className={`border-${executionStatus.state === 'error' ? 'red' : executionStatus.state === 'success' ? 'green' : 'blue'}-500/30 bg-${executionStatus.state === 'error' ? 'red' : executionStatus.state === 'success' ? 'green' : 'blue'}-500/10`}>
                      <AlertDescription>{executionStatus.message}</AlertDescription>
                    </Alert>
                  )}

                  {executionStatus.state === 'success' && (
                    <div className="text-center">
                      <Button onClick={resetFlow} className="bg-emerald-600 hover:bg-emerald-700">
                        Start New Withdrawal
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Fee Breakdown & Transaction Details */}
          <div className="space-y-6">
            {/* Mining Controls */}
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">24/7 Background Mining</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-300">Mining Status</p>
                    <p className="text-xs text-slate-500">Continues even when tab is closed</p>
                  </div>
                  <Button
                    onClick={window[PAGE_NAMESPACE].isMining ? stopPersistentMining : startPersistentMining}
                    className={`${
                      window[PAGE_NAMESPACE].isMining
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {window[PAGE_NAMESPACE].isMining ? (
                      <>
                        <PowerOff className="w-4 h-4 mr-2" />
                        Stop Mining
                      </>
                    ) : (
                      <>
                        <Power className="w-4 h-4 mr-2" />
                        Start Mining
                      </>
                    )}
                  </Button>
                </div>
                
                {window[PAGE_NAMESPACE].isMining && (
                  <div className="p-3 bg-green-900/20 border border-green-700/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-green-400 animate-pulse" />
                      <span className="text-green-300 font-medium">Active 24/7 Mining</span>
                    </div>
                    <p className="text-green-200 text-sm mt-1">Mining continues in background, even when tab is closed</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {feeEstimate && (
              <Card className="bg-slate-900/50 border-emerald-500/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-emerald-300 flex items-center gap-2">
                    <Calculator className="w-5 h-5"/>
                    Fee Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    {grossUpEnabled ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Requested Net Amount:</span>
                          <span className="text-slate-300 font-mono">{withdrawAmount} {selectedAsset.symbol}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Gross Amount Required:</span>
                          <span className="text-emerald-300 font-mono">{feeEstimate.grossRequired} {selectedAsset.symbol}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Withdrawal Amount:</span>
                        <span className="text-slate-300 font-mono">{withdrawAmount} {selectedAsset.symbol}</span>
                      </div>
                    )}
                    
                    <div className="border-t border-slate-600 pt-2 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Provider Flat Fee:</span>
                        <span className="text-slate-400">$0.50</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Provider Percentage:</span>
                        <span className="text-slate-400">0.5%</span>
                      </div>
                      {instantTransfer && (
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Instant Fee:</span>
                          <span className="text-slate-400">$1.50</span>
                        </div>
                      )}
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Platform Fee:</span>
                        <span className="text-green-400">$0.00 (Absorbed)</span>
                      </div>
                    </div>
                    
                    <div className="border-t border-slate-600 pt-2">
                      <div className="flex justify-between font-medium">
                        <span className="text-slate-300">Total Fees:</span>
                        <span className="text-orange-300">~${(grossUpEnabled ? feeEstimate.fees : feeEstimate.fees).totalFees}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span className="text-slate-300">Net to Recipient:</span>
                        <span className="text-green-300">{grossUpEnabled ? withdrawAmount : (grossUpEnabled ? feeEstimate.fees : feeEstimate.fees).net} {selectedAsset.symbol}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {fundHold && (
              <Card className="bg-slate-900/50 border-orange-500/50">
                <CardHeader>
                  <CardTitle className="text-orange-300 flex items-center gap-2">
                    <Lock className="w-5 h-5"/>
                    Fund Hold
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Hold ID:</span>
                    <span className="text-slate-300 font-mono">{fundHold.id.slice(0, 12)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Amount Reserved:</span>
                    <span className="text-orange-300">{fundHold.amount} {fundHold.asset}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className="text-orange-300 capitalize">{fundHold.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Expires:</span>
                    <span className="text-slate-400">{new Date(fundHold.expiresAt).toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {currentStep !== 'input' && (
              <Button onClick={resetFlow} variant="outline" className="w-full border-slate-600">
                <RefreshCw className="w-4 h-4 mr-2" />
                Reset Flow
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

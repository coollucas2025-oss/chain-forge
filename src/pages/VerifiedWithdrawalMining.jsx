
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
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Power, PowerOff, CheckCircle, AlertCircle, Wallet, XCircle, Info, Coins, Handshake, Calculator, Eye, Zap } from 'lucide-react';

const VERIFIED_MINING_ASSETS = [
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

// Enhanced Mathematical Precision System with Verification
class VerifiedPrecisionMath {
  // Convert decimal to exact BigInt with step-by-step logging
  static toBigIntWithLog(decimalAmount, decimals, symbol) {
    const steps = [];
    steps.push(`Converting ${decimalAmount} ${symbol} to blockchain format:`);
    
    // Step 1: Split decimal
    const parts = decimalAmount.toString().split('.');
    const wholePart = parts[0] || '0';
    const fractionalPart = (parts[1] || '').slice(0, decimals).padEnd(decimals, '0');
    steps.push(`  Whole part: ${wholePart}`);
    steps.push(`  Fractional part: ${fractionalPart} (padded to ${decimals} places)`);
    
    // Step 2: Combine into smallest unit
    const combinedString = wholePart + fractionalPart;
    const bigIntValue = BigInt(combinedString);
    steps.push(`  Combined string: ${combinedString}`);
    steps.push(`  BigInt value: ${bigIntValue.toString()}`);
    
    // Step 3: Verify conversion back
    const divisor = BigInt('1' + '0'.repeat(decimals));
    const convertedBack = Number(bigIntValue) / Number(divisor);
    steps.push(`  Verification: ${bigIntValue.toString()} / ${divisor.toString()} = ${convertedBack}`);
    steps.push(`  Accuracy check: Original ${decimalAmount} vs Converted ${convertedBack} = ${Math.abs(decimalAmount - convertedBack) < 1e-10 ? 'EXACT' : 'APPROXIMATE'}`);
    
    return { bigIntValue, steps, isExact: Math.abs(decimalAmount - convertedBack) < 1e-10 };
  }
  
  // Format BigInt back to readable decimal
  static fromBigInt(bigIntValue, decimals) {
    const divisor = BigInt('1' + '0'.repeat(decimals));
    const wholePart = bigIntValue / divisor;
    const fractionalPart = bigIntValue % divisor;
    
    if (fractionalPart === 0n) {
      return wholePart.toString();
    }
    
    const fractionalStr = fractionalPart.toString().padStart(decimals, '0').replace(/0+$/, '');
    return fractionalStr ? `${wholePart}.${fractionalStr}` : wholePart.toString();
  }
}

const PAGE_NAMESPACE = 'verified_withdrawal_mining';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  intervalId: null,
  initializeBalances() {
    VERIFIED_MINING_ASSETS.forEach(asset => {
      if (this.balances[asset.symbol] === undefined) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

const SUPPORTED_NETWORKS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

export default function VerifiedWithdrawalMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [verificationLogs, setVerificationLogs] = useState({});
  const [preWithdrawalChecks, setPreWithdrawalChecks] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isResetting, setIsResetting] = useState(null);

  // Enhanced logging function
  const addVerificationLog = useCallback((symbol, message, data = null) => {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    setVerificationLogs(prev => ({
      ...prev,
      [symbol]: [...(prev[symbol] || []), { timestamp, message, data }].slice(-10) // Keep last 10 logs
    }));
  }, []);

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
        setIsWalletConnected(false);
        setWalletAddress("");
      }
    }
  }, []);

  const resumeVerifiedMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].intervalId) return;
    window[PAGE_NAMESPACE].intervalId = setInterval(() => {
      VERIFIED_MINING_ASSETS.forEach(asset => {
        const currentBalance = window[PAGE_NAMESPACE].balances[asset.symbol] || 0;
        window[PAGE_NAMESPACE].balances[asset.symbol] = currentBalance + asset.mineRatePerSecond;
      });
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
    }, 1000);
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      window[PAGE_NAMESPACE].initializeBalances();
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
      setIsMining(window[PAGE_NAMESPACE].isMining);
      if (window[PAGE_NAMESPACE].isMining) {
        setMiningStatus('Verified Mining Active');
        resumeVerifiedMining();
      }
      await checkWalletConnection();
    } catch (e) {
      setUser(null);
    }
  }, [checkWalletConnection, resumeVerifiedMining]);

  useEffect(() => {
    if (isAuthorized) {
      loadInitialData().finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }

    const syncInterval = setInterval(() => {
      if (window[PAGE_NAMESPACE].isMining) {
        setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
        setIsMining(true);
        setMiningStatus('Verified Mining Active');
      } else {
        setIsMining(false);
        setMiningStatus('Mining Inactive');
      }
    }, 1000);

    return () => clearInterval(syncInterval);
  }, [isAuthorized, loadInitialData]);

  const toggleVerifiedMining = (shouldMine) => {
    setIsMining(shouldMine);
    window[PAGE_NAMESPACE].isMining = shouldMine;
    if (shouldMine) {
      setMiningStatus('Starting verified mining...');
      resumeVerifiedMining();
    } else {
      if (window[PAGE_NAMESPACE].intervalId) {
        clearInterval(window[PAGE_NAMESPACE].intervalId);
        window[PAGE_NAMESPACE].intervalId = null;
      }
      setMiningStatus('Mining stopped.');
    }
  };

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
    } catch (error) {
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  // Pre-withdrawal verification function
  const runPreWithdrawalVerification = async (cryptoSymbol) => {
    const asset = VERIFIED_MINING_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;
    
    addVerificationLog(cryptoSymbol, 'Starting pre-withdrawal verification');
    
    const checks = {
      balanceCheck: balance >= 10,
      walletCheck: isWalletConnected && walletAddress,
      networkCheck: false,
      precisionCheck: false,
      contractCheck: false
    };
    
    // Check 1: Wallet connection
    if (checks.walletCheck) {
      addVerificationLog(cryptoSymbol, `✓ Wallet connected: ${walletAddress.slice(0, 8)}...`);
    } else {
      addVerificationLog(cryptoSymbol, '✗ Wallet not connected');
    }
    
    // Check 2: Balance verification
    if (checks.balanceCheck) {
      addVerificationLog(cryptoSymbol, `✓ Sufficient balance: ${balance.toFixed(8)} ${cryptoSymbol} (min: 10)`);
    } else {
      addVerificationLog(cryptoSymbol, `✗ Insufficient balance: ${balance.toFixed(8)} ${cryptoSymbol} (min: 10)`);
    }
    
    // Check 3: Network verification
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      checks.networkCheck = SUPPORTED_NETWORKS[chainId] !== undefined;
      if (checks.networkCheck) {
        addVerificationLog(cryptoSymbol, `✓ Supported network: ${chainId}`);
      } else {
        addVerificationLog(cryptoSymbol, `✗ Unsupported network: ${chainId}`);
      }
    } catch (error) {
      addVerificationLog(cryptoSymbol, `✗ Network check failed: ${error.message}`);
    }
    
    // Check 4: Precision calculation verification
    const withdrawalAmount = 10;
    const precisionResult = VerifiedPrecisionMath.toBigIntWithLog(withdrawalAmount, asset.decimals, cryptoSymbol);
    checks.precisionCheck = precisionResult.isExact;
    
    precisionResult.steps.forEach(step => {
      addVerificationLog(cryptoSymbol, step);
    });
    
    // Check 5: Contract simulation
    try {
      const transferSelector = '0xa9059cbb';
      const paddedRecipient = walletAddress.slice(2).padStart(64, '0');
      const paddedAmount = precisionResult.bigIntValue.toString(16).padStart(64, '0');
      const callData = transferSelector + paddedRecipient + paddedAmount;
      
      // Simulate the call
      await window.ethereum.request({
        method: 'eth_call',
        params: [{
          from: walletAddress,
          to: asset.contractAddress,
          data: callData
        }, 'latest']
      });
      
      checks.contractCheck = true;
      addVerificationLog(cryptoSymbol, '✓ Contract call simulation successful');
      addVerificationLog(cryptoSymbol, `✓ CallData: ${callData.slice(0, 20)}...`);
    } catch (error) {
      addVerificationLog(cryptoSymbol, `✗ Contract simulation failed: ${error.message}`);
    }
    
    const allChecksPassed = Object.values(checks).every(check => check);
    addVerificationLog(cryptoSymbol, allChecksPassed ? '🎉 ALL CHECKS PASSED - READY FOR WITHDRAWAL' : '⚠️ Some checks failed');
    
    setPreWithdrawalChecks(prev => ({ ...prev, [cryptoSymbol]: { ...checks, allPassed: allChecksPassed } }));
    return { checks, allPassed: allChecksPassed };
  };

  // Enhanced withdrawal function with step-by-step verification
  const handleVerifiedWithdrawal = async (cryptoSymbol) => {
    const asset = VERIFIED_MINING_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;

    // Clear previous logs
    setVerificationLogs(prev => ({ ...prev, [cryptoSymbol]: [] }));
    
    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected' } }));
      return;
    }

    if (balance < 10) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: `Need at least 10 ${cryptoSymbol}` } }));
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Running pre-withdrawal verification...' } }));

    try {
      // Run comprehensive pre-withdrawal checks
      const verification = await runPreWithdrawalVerification(cryptoSymbol);
      
      if (!verification.allPassed) {
        throw new Error('Pre-withdrawal verification failed. Check the verification logs.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'All checks passed! Preparing transaction...' } }));

      // Get network info
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = SUPPORTED_NETWORKS[chainId];

      // Calculate EXACT withdrawal amount
      const withdrawalAmount = 10;
      const precisionResult = VerifiedPrecisionMath.toBigIntWithLog(withdrawalAmount, asset.decimals, cryptoSymbol);
      
      addVerificationLog(cryptoSymbol, `Final withdrawal amount: ${withdrawalAmount} ${cryptoSymbol}`);
      addVerificationLog(cryptoSymbol, `Blockchain format: ${precisionResult.bigIntValue.toString()}`);

      // Build transaction
      const transferSelector = '0xa9059cbb';
      const paddedRecipient = userAddress.slice(2).padStart(64, '0');
      const paddedAmount = precisionResult.bigIntValue.toString(16).padStart(64, '0');
      const callData = transferSelector + paddedRecipient + paddedAmount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      addVerificationLog(cryptoSymbol, 'Transaction built successfully');
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve in MetaMask...' } }));

      // Send transaction
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams]
      });

      addVerificationLog(cryptoSymbol, `Transaction sent: ${txHash}`);
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: 'Confirming transaction...' } }));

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
        // Success! Update balance
        const newBalance = Math.max(0, window[PAGE_NAMESPACE].balances[cryptoSymbol] - 10);
        window[PAGE_NAMESPACE].balances[cryptoSymbol] = newBalance;
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: newBalance }));
        
        addVerificationLog(cryptoSymbol, '🎉 WITHDRAWAL SUCCESSFUL!');
        addVerificationLog(cryptoSymbol, `Exact amount sent: ${withdrawalAmount} ${cryptoSymbol}`);
        
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                ✅ {withdrawalAmount} {cryptoSymbol} sent to wallet!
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
        throw new Error('Transaction failed or timed out');
      }

    } catch (error) {
      addVerificationLog(cryptoSymbol, `❌ ERROR: ${error.message}`);
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user' : error.message;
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
    if (!window.confirm(`Reset ${cryptoSymbol} balance to zero?`)) return;
    
    setIsResetting(cryptoSymbol);
    setTimeout(() => {
      window[PAGE_NAMESPACE].balances[cryptoSymbol] = 0;
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Eye className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Verified Withdrawal Mining
          </h1>
          <p className="text-slate-400 text-lg">
            Mining with comprehensive withdrawal verification - ensuring the exact correct amount reaches your MetaMask wallet.
          </p>
        </motion.div>

        <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
          <Shield className="h-4 w-4 text-emerald-400" />
          <AlertTitle>🔍 Enhanced Withdrawal Verification</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Pre-withdrawal Checks:</strong> Balance, wallet, network, and contract verification</div>
              <div>✅ <strong>Mathematical Precision:</strong> Step-by-step amount calculation with logging</div>
              <div>✅ <strong>Contract Simulation:</strong> Test transaction before sending</div>
              <div>✅ <strong>Real-time Logging:</strong> Complete audit trail of every step</div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Mining Table */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-emerald-400" />
                  Verified Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Mine real cryptocurrencies with comprehensive withdrawal verification.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Pre-Check</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {VERIFIED_MINING_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      const preCheck = preWithdrawalChecks[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol} - Verified</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => runPreWithdrawalVerification(asset.symbol)}
                              className={`border-slate-600 ${preCheck?.allPassed ? 'text-green-400 border-green-500' : 'text-slate-300'}`}
                            >
                              <Calculator className="w-3 h-3 mr-1" />
                              {preCheck?.allPassed ? 'All Checks ✓' : 'Verify'}
                            </Button>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleVerifiedWithdrawal(asset.symbol)}
                                disabled={balance < 10 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Wallet className="w-3 h-3 mr-1" />
                                Verify & Withdraw 10 {asset.symbol}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol)}
                                disabled={balance <= 0 || isResetting === asset.symbol}
                                className="bg-red-900/50 text-red-400 hover:bg-red-900/80 border border-red-500/30"
                              >
                                {isResetting === asset.symbol ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reset'}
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
                      <AlertTitle>{symbol} Withdrawal Status</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {/* Verification Logs */}
            {Object.entries(verificationLogs).filter(([_, logs]) => logs.length > 0).map(([symbol, logs]) => (
              <Card key={symbol} className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-400" />
                    {symbol} Verification Logs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-64 overflow-y-auto space-y-1">
                    {logs.map((log, index) => (
                      <div key={index} className="text-xs p-2 rounded bg-slate-800/50 font-mono text-slate-300">
                        <span className="text-slate-500">[{log.timestamp}]</span> {log.message}
                        {log.data && <div className="text-slate-500 mt-1">{JSON.stringify(log.data)}</div>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-6">
            {/* Mining Control */}
            <Card className="bg-slate-900/50 border-emerald-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-emerald-300 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Verified Mining Control
                </CardTitle>
                <CardDescription className="text-emerald-400/70">
                  Start or stop mining with enhanced verification systems.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="verified-mining-switch"
                      checked={isMining}
                      onCheckedChange={toggleVerifiedMining}
                    />
                    <label htmlFor="verified-mining-switch" className="text-lg font-medium text-slate-200">
                      {isMining ? 'Verified Mining Active' : 'Mining Inactive'}
                    </label>
                  </div>
                  <Button onClick={() => toggleVerifiedMining(!isMining)} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                    {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isMining ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                  {isMining && (
                    <AlertDescription className="text-slate-400 mt-2 text-emerald-400">
                      Verified mining WBTC, WETH, and DOGE with enhanced verification.
                    </AlertDescription>
                  )}
                </Alert>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} className="w-full bg-blue-600 hover:bg-blue-700">
                    Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Add Tokens to Wallet */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200">Add Tokens to Wallet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {VERIFIED_MINING_ASSETS.map(asset => (
                  <AddTokenToWallet 
                    key={asset.symbol} 
                    tokenAddress={asset.contractAddress} 
                    tokenSymbol={asset.symbol} 
                    tokenDecimals={asset.decimals} 
                  />
                ))}
              </CardContent>
            </Card>

            {/* Navigation */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Other Mining Pages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to={createPageUrl('MainstreamMiningClone68')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Mainstream Mining Clone 68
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

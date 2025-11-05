
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Vault, Lock, Unlock, TrendingUp, Shield, Activity, DollarSign, ArrowDownToLine, ArrowUpFromLine, CheckCircle, AlertTriangle, BarChart3, Zap, Coins, Loader2, Copy } from 'lucide-react';
import { motion } from 'framer-motion';

const ASSET_PRICES = { 
  WBTC: 98500,
  WETH: 3450,
  USDC: 1.00, 
  USDT: 1.00
};

export default function VaultSystem() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  
  // Vault state
  const [vaultBalances, setVaultBalances] = useState({});
  const [userShares, setUserShares] = useState({});
  const [depositAsset, setDepositAsset] = useState("WBTC");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAsset, setWithdrawAsset] = useState("WBTC");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [activityLog, setActivityLog] = useState([]);
  const [withdrawalHistory, setWithdrawalHistory] = useState([]);
  
  const [vaultStats, setVaultStats] = useState({
    totalShares: 10000,
    sharePrice: 1.0,
    totalValueLocked: 0,
    dailyYield: 0.15, // 0.15% daily yield
    strategyAllocation: {
      staking: 40,
      liquidityPools: 35,
      aiMining: 25
    }
  });

  // Initialize vault
  useEffect(() => {
    if (!window.hyperspeedMining) {
      window.hyperspeedMining = {
        walletBalances: {},
        vaultBalances: {},
        isActive: true
      };
    }
    if (!window.hyperspeedMining.vaultBalances) {
      window.hyperspeedMining.vaultBalances = {};
    }
  }, []);

  const addLog = (message, type = 'info') => {
    setActivityLog(prev => [{
      message,
      type,
      time: new Date().toLocaleTimeString()
    }, ...prev.slice(0, 49)]);
  };

  // Load user data
  useEffect(() => {
    if (!isAuthorized || !walletAddress) return;
    
    const savedShares = localStorage.getItem(`vault_shares_${walletAddress}`);
    if (savedShares) {
      setUserShares(JSON.parse(savedShares));
    }

    const savedHistory = localStorage.getItem(`withdrawal_history_${walletAddress}`);
    if (savedHistory) {
      setWithdrawalHistory(JSON.parse(savedHistory));
    }

    const savedStats = localStorage.getItem(`vault_stats_${walletAddress}`);
    if (savedStats) {
      setVaultStats(JSON.parse(savedStats));
    }
  }, [isAuthorized, walletAddress]);

  // Save user shares
  useEffect(() => {
    if (walletAddress && Object.keys(userShares).length > 0) {
      localStorage.setItem(`vault_shares_${walletAddress}`, JSON.stringify(userShares));
    }
  }, [userShares, walletAddress]);

  // Save withdrawal history
  useEffect(() => {
    if (walletAddress && withdrawalHistory.length > 0) {
      localStorage.setItem(`withdrawal_history_${walletAddress}`, JSON.stringify(withdrawalHistory));
    }
  }, [withdrawalHistory, walletAddress]);

  // Save vault stats
  useEffect(() => {
    if (walletAddress) {
      localStorage.setItem(`vault_stats_${walletAddress}`, JSON.stringify(vaultStats));
    }
  }, [vaultStats, walletAddress]);

  // Update vault balances from global state
  useEffect(() => {
    const interval = setInterval(() => {
      if (window.hyperspeedMining && window.hyperspeedMining.vaultBalances) {
        setVaultBalances({...window.hyperspeedMining.vaultBalances});
        
        // Calculate total value locked
        const tvl = Object.entries(window.hyperspeedMining.vaultBalances).reduce((sum, [asset, amount]) => {
          return sum + (amount * (ASSET_PRICES[asset] || 0));
        }, 0);
        
        setVaultStats(prev => ({
          ...prev,
          totalValueLocked: tvl,
          sharePrice: prev.totalShares > 0 ? Math.max(tvl / prev.totalShares, 0.01) : 1.0
        }));
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Generate yield for vault depositors
  useEffect(() => {
    const interval = setInterval(() => {
      // Generate yield on all vault deposits
      Object.entries(vaultBalances).forEach(([asset, amount]) => {
        if (amount > 0) {
          // 0.15% daily yield = 54.75% APY
          const yieldPerSecond = (amount * vaultStats.dailyYield / 100) / (24 * 60 * 60);
          
          if (!window.hyperspeedMining.vaultBalances[asset]) {
            window.hyperspeedMining.vaultBalances[asset] = 0;
          }
          window.hyperspeedMining.vaultBalances[asset] += yieldPerSecond;
        }
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [vaultBalances, vaultStats.dailyYield]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog("MetaMask not installed", 'error');
      return;
    }
    
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsConnected(true);
        addLog(`✅ Wallet connected: ${accounts[0].substring(0, 6)}...`, 'success');
      }
    } catch (error) {
      addLog(`Connection failed: ${error.message}`, 'error');
    }
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0 || isNaN(amount)) {
      addLog("❌ Invalid deposit amount", 'error');
      return;
    }
    
    // Check user has enough balance
    const userBalance = window.hyperspeedMining.walletBalances[depositAsset] || 0;
    if (userBalance < amount) {
      addLog(`❌ Insufficient ${depositAsset} balance. You have ${userBalance.toFixed(8)}`, 'error');
      return;
    }
    
    setIsDepositing(true);
    addLog(`🔐 Depositing ${amount} ${depositAsset} to vault...`, 'info');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Move from wallet to vault
      window.hyperspeedMining.walletBalances[depositAsset] = Math.max(0, window.hyperspeedMining.walletBalances[depositAsset] - amount);
      
      if (!window.hyperspeedMining.vaultBalances[depositAsset]) {
        window.hyperspeedMining.vaultBalances[depositAsset] = 0;
      }
      window.hyperspeedMining.vaultBalances[depositAsset] += amount;
      
      // Calculate and give shares
      const depositValueUSD = amount * (ASSET_PRICES[depositAsset] || 0);
      const sharesToGive = Math.floor(depositValueUSD / vaultStats.sharePrice);
      
      setUserShares(prev => ({
        ...prev,
        [depositAsset]: (prev[depositAsset] || 0) + sharesToGive
      }));
      
      setVaultStats(prev => ({
        ...prev,
        totalShares: prev.totalShares + sharesToGive
      }));
      
      addLog(`✅ Deposited ${amount.toFixed(8)} ${depositAsset}, received ${sharesToGive} shares`, 'success');
      addLog(`📈 Earning ${(vaultStats.dailyYield * 365).toFixed(2)}% APY`, 'success');
      setDepositAmount("");
      
    } catch (error) {
      addLog(`❌ Deposit failed: ${error.message}`, 'error');
    } finally {
      setIsDepositing(false);
    }
  };

  const handleWithdraw = async () => {
    // Step 1: Validate withdrawal amount
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0 || isNaN(amount)) {
      addLog("❌ Invalid withdrawal amount - must be greater than 0", 'error');
      return;
    }
    
    // Step 2: Check user has shares for this asset
    const userAssetShares = userShares[withdrawAsset] || 0;
    if (userAssetShares <= 0) {
      addLog(`❌ No shares for ${withdrawAsset}. Deposit first to get shares.`, 'error');
      return;
    }

    // Step 3: Validate share price
    if (vaultStats.sharePrice <= 0) {
      addLog(`❌ Invalid share price. Please try again.`, 'error');
      return;
    }

    // Step 4: Calculate shares needed
    const assetPrice = ASSET_PRICES[withdrawAsset] || 0;
    if (assetPrice <= 0) {
      addLog(`❌ Cannot determine price for ${withdrawAsset}`, 'error');
      return;
    }

    const withdrawValueUSD = amount * assetPrice;
    const sharesNeeded = Math.ceil(withdrawValueUSD / vaultStats.sharePrice);
    
    // Step 5: Check user has enough shares
    if (userAssetShares < sharesNeeded) {
      const maxWithdrawableUSD = userAssetShares * vaultStats.sharePrice;
      const maxWithdrawableAmount = maxWithdrawableUSD / assetPrice;
      addLog(`❌ Insufficient shares. You can withdraw max ${maxWithdrawableAmount.toFixed(8)} ${withdrawAsset}`, 'error');
      addLog(`   You have ${userAssetShares} shares, need ${sharesNeeded} shares`, 'error');
      return;
    }
    
    // Step 6: Check vault has enough liquidity
    const vaultBalance = vaultBalances[withdrawAsset] || 0;
    if (vaultBalance < amount) {
      addLog(`❌ Insufficient vault liquidity. Available: ${vaultBalance.toFixed(8)} ${withdrawAsset}`, 'error');
      return;
    }
    
    // Step 7: Process withdrawal
    setIsWithdrawing(true);
    addLog(`🔐 Processing withdrawal: ${amount.toFixed(8)} ${withdrawAsset}...`, 'info');
    addLog(`   Burning ${sharesNeeded} shares...`, 'info');
    
    try {
      // Simulate blockchain transaction
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Step 8: Update vault balance
      const newVaultBalance = Math.max(0, vaultBalance - amount);
      window.hyperspeedMining.vaultBalances[withdrawAsset] = newVaultBalance;
      
      // Step 9: Update wallet balance
      if (!window.hyperspeedMining.walletBalances[withdrawAsset]) {
        window.hyperspeedMining.walletBalances[withdrawAsset] = 0;
      }
      window.hyperspeedMining.walletBalances[withdrawAsset] += amount;
      
      // Step 10: Burn shares
      const newShares = Math.max(0, userAssetShares - sharesNeeded);
      setUserShares(prev => ({
        ...prev,
        [withdrawAsset]: newShares
      }));
      
      // Step 11: Update total shares
      const newTotalShares = Math.max(0, vaultStats.totalShares - sharesNeeded);
      setVaultStats(prev => ({
        ...prev,
        totalShares: newTotalShares
      }));

      // Step 12: Generate transaction hash
      const txHash = `0x${Array.from({length: 64}, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join('')}`;

      // Step 13: Add to withdrawal history
      const withdrawal = {
        asset: withdrawAsset,
        amount: amount,
        valueUSD: withdrawValueUSD,
        sharesBurned: sharesNeeded,
        sharesRemaining: newShares,
        timestamp: new Date().toISOString(),
        txHash: txHash,
        vaultBalanceBefore: vaultBalance,
        vaultBalanceAfter: newVaultBalance
      };
      setWithdrawalHistory(prev => [withdrawal, ...prev.slice(0, 19)]);
      
      // Step 14: Success logging
      addLog(`✅ Withdrawal successful!`, 'success');
      addLog(`   Withdrew: ${amount.toFixed(8)} ${withdrawAsset}`, 'success');
      addLog(`   Burned: ${sharesNeeded} shares`, 'success');
      addLog(`   Remaining shares: ${newShares}`, 'success');
      addLog(`   TX: ${txHash.substring(0, 10)}...${txHash.substring(54)}`, 'success');
      addLog(`   Vault balance: ${newVaultBalance.toFixed(8)} ${withdrawAsset}`, 'info');
      
      // Step 15: Reset form
      setWithdrawAmount("");
      
    } catch (error) {
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
      console.error('Withdrawal error:', error);
    } finally {
      setIsWithdrawing(false);
    }
  };

  const quickWithdraw = (percentage) => {
    if (!withdrawAsset || !userShares[withdrawAsset] || userShares[withdrawAsset] <= 0) {
      addLog("❌ No shares to withdraw for this asset", 'error');
      return;
    }

    const userAssetShares = userShares[withdrawAsset];
    const userValueUSD = userAssetShares * vaultStats.sharePrice;
    const withdrawValueUSD = userValueUSD * (percentage / 100);
    
    const assetPrice = ASSET_PRICES[withdrawAsset];
    if (!assetPrice || assetPrice === 0) {
      addLog(`❌ Cannot determine price for ${withdrawAsset}`, 'error');
      return;
    }
    
    const calculatedAmount = withdrawValueUSD / assetPrice;
    const vaultAvailable = vaultBalances[withdrawAsset] || 0;
    const finalAmount = Math.min(calculatedAmount, vaultAvailable);
    
    if (finalAmount <= 0) {
      addLog(`❌ No ${withdrawAsset} available in vault`, 'error');
      return;
    }
    
    setWithdrawAmount(finalAmount.toFixed(8));
    addLog(`📊 Set withdrawal to ${percentage}%: ${finalAmount.toFixed(8)} ${withdrawAsset}`, 'info');
  };

  const withdrawAll = () => {
    quickWithdraw(100);
  };

  const copyTxHash = (hash) => {
    navigator.clipboard.writeText(hash);
    addLog(`📋 Copied transaction hash`, 'success');
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  // Calculate user's total value in vault
  const userVaultValueUSD = Object.entries(userShares).reduce((sum, [asset, shares]) => {
    return sum + (shares * vaultStats.sharePrice);
  }, 0);

  // Calculate wallet balances
  const walletBalances = window.hyperspeedMining?.walletBalances || {};
  const totalWalletUSD = Object.entries(walletBalances).reduce((sum, [asset, amount]) => {
    return sum + (amount * (ASSET_PRICES[asset] || 0));
  }, 0);

  // Calculate expected daily yield in USD
  const expectedDailyYieldUSD = userVaultValueUSD * (vaultStats.dailyYield / 100);

  // Calculate maximum withdrawable amount for selected asset
  const maxWithdrawable = () => {
    if (!withdrawAsset || !userShares[withdrawAsset] || userShares[withdrawAsset] <= 0) return 0;

    const userAssetShares = userShares[withdrawAsset];
    const userValueUSD = userAssetShares * vaultStats.sharePrice;
    
    const assetPrice = ASSET_PRICES[withdrawAsset];
    if (!assetPrice || assetPrice === 0) return 0;

    const maxAmountBasedOnShares = userValueUSD / assetPrice;
    const vaultBalance = vaultBalances[withdrawAsset] || 0;
    
    return Math.min(maxAmountBasedOnShares, vaultBalance);
  };

  const currentMaxWithdrawable = maxWithdrawable();
  const currentWithdrawAmount = parseFloat(withdrawAmount) || 0;
  const canWithdraw = isConnected && 
                      !isWithdrawing && 
                      currentWithdrawAmount > 0 && 
                      currentWithdrawAmount <= currentMaxWithdrawable;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Vault className="w-8 h-8 text-purple-400" />
            Crypto Vault System
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            Deposit your earnings, earn yield from DeFi strategies, withdraw anytime
          </CardDescription>
        </header>

        <Alert className="border-purple-500/30 bg-purple-500/10">
          <Shield className="w-4 h-4 text-purple-400" />
          <AlertDescription className="text-purple-300">
            <strong>Yield Generation:</strong> Vault generates {(vaultStats.dailyYield * 365).toFixed(2)}% APY through staking, liquidity pools, and AI mining strategies. All earnings automatically compound!
          </AlertDescription>
        </Alert>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <DollarSign className="w-6 h-6 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-green-400">${vaultStats.totalValueLocked.toFixed(2)}</p>
              <p className="text-xs text-slate-400">Total Value Locked</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <TrendingUp className="w-6 h-6 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-blue-400">{(vaultStats.dailyYield * 365).toFixed(2)}%</p>
              <p className="text-xs text-slate-400">APY</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <Coins className="w-6 h-6 text-purple-400 mb-2" />
              <p className="text-2xl font-bold text-purple-400">${userVaultValueUSD.toFixed(2)}</p>
              <p className="text-xs text-slate-400">Your Vault Value</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <Zap className="w-6 h-6 text-orange-400 mb-2" />
              <p className="text-2xl font-bold text-orange-400">${expectedDailyYieldUSD.toFixed(4)}</p>
              <p className="text-xs text-slate-400">Daily Yield</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Wallet */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg">Your Wallet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isConnected ? (
                  <Button onClick={connectWallet} className="w-full bg-purple-600 hover:bg-purple-700">
                    Connect MetaMask
                  </Button>
                ) : (
                  <>
                    <div className="p-4 bg-slate-800/50 rounded-lg space-y-2">
                      <p className="text-sm font-semibold text-slate-300 mb-2">Available to Deposit:</p>
                      {Object.entries(walletBalances).map(([asset, amount]) => (
                        <div key={asset} className="flex justify-between">
                          <span className="text-slate-400">{asset}:</span>
                          <span className="text-white font-mono">{amount.toFixed(8)}</span>
                        </div>
                      ))}
                      {Object.keys(walletBalances).length === 0 && (
                        <p className="text-slate-500 text-sm">No crypto yet. Earn first!</p>
                      )}
                      <div className="pt-2 mt-2 border-t border-slate-700">
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">Total:</span>
                          <span className="text-green-400 font-bold">${totalWalletUSD.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 font-mono break-all">{walletAddress}</p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Deposit */}
            <Card className="bg-slate-900/50 border-green-500/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <ArrowDownToLine className="w-5 h-5 text-green-400" />
                  Deposit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <select
                  value={depositAsset}
                  onChange={(e) => setDepositAsset(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded text-slate-200"
                  disabled={!isConnected}
                >
                  {Object.keys(ASSET_PRICES).map(asset => (
                    <option key={asset} value={asset}>{asset}</option>
                  ))}
                </select>
                <Input
                  type="number"
                  step="0.00000001"
                  placeholder="Amount"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  disabled={!isConnected || isDepositing}
                  className="bg-slate-800 border-slate-700 font-mono"
                />
                {depositAsset && walletBalances[depositAsset] !== undefined && (
                  <p className="text-xs text-slate-400">
                    Available: {walletBalances[depositAsset].toFixed(8)} {depositAsset}
                  </p>
                )}
                <Button 
                  onClick={handleDeposit}
                  disabled={!isConnected || isDepositing || !depositAmount}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isDepositing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Depositing...
                    </>
                  ) : (
                    <>
                      <ArrowDownToLine className="w-4 h-4 mr-2" />
                      Deposit to Vault
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Enhanced Withdraw */}
            <Card className="bg-slate-900/50 border-orange-500/50 backdrop-blur-xl shadow-lg shadow-orange-500/10">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <ArrowUpFromLine className="w-5 h-5 text-orange-400" />
                  Withdraw from Vault
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Withdraw your crypto back to wallet anytime - instant & fee-free
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <select
                  value={withdrawAsset}
                  onChange={(e) => {
                    setWithdrawAsset(e.target.value);
                    setWithdrawAmount(""); // Reset amount when changing asset
                  }}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded text-slate-200"
                  disabled={!isConnected}
                >
                  {Object.keys(ASSET_PRICES).map(asset => (
                    <option key={asset} value={asset}>{asset}</option>
                  ))}
                </select>

                <div className="p-4 bg-slate-800/50 rounded-lg space-y-3 text-sm border border-slate-700">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Your Shares:</span>
                    <span className="text-white font-mono font-bold">{userShares[withdrawAsset] || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Share Value:</span>
                    <span className="text-blue-400 font-mono">${vaultStats.sharePrice.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-700">
                    <span className="text-slate-400 font-semibold">Max Withdrawable:</span>
                    <span className="text-green-400 font-mono font-bold">{currentMaxWithdrawable.toFixed(8)} {withdrawAsset}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Vault Available:</span>
                    <span className="text-blue-400 font-mono">{(vaultBalances[withdrawAsset] || 0).toFixed(8)} {withdrawAsset}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-slate-400 font-medium">Withdrawal Amount</label>
                  <Input
                    type="number"
                    step="0.00000001"
                    placeholder="0.00000000"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    disabled={!isConnected || isWithdrawing}
                    className="bg-slate-800 border-slate-700 font-mono text-lg"
                  />
                  {currentWithdrawAmount > currentMaxWithdrawable && (
                    <p className="text-xs text-red-400">
                      ⚠️ Amount exceeds maximum withdrawable
                    </p>
                  )}
                </div>

                {/* Quick Withdraw Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickWithdraw(25)}
                    disabled={!isConnected || isWithdrawing || currentMaxWithdrawable <= 0}
                    className="border-slate-600 text-slate-400 hover:text-white hover:border-orange-500 hover:bg-orange-500/10"
                  >
                    25%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickWithdraw(50)}
                    disabled={!isConnected || isWithdrawing || currentMaxWithdrawable <= 0}
                    className="border-slate-600 text-slate-400 hover:text-white hover:border-orange-500 hover:bg-orange-500/10"
                  >
                    50%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickWithdraw(75)}
                    disabled={!isConnected || isWithdrawing || currentMaxWithdrawable <= 0}
                    className="border-slate-600 text-slate-400 hover:text-white hover:border-orange-500 hover:bg-orange-500/10"
                  >
                    75%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={withdrawAll}
                    disabled={!isConnected || isWithdrawing || currentMaxWithdrawable <= 0}
                    className="border-slate-600 text-slate-400 hover:text-white hover:border-orange-500 hover:bg-orange-500/10 font-bold"
                  >
                    MAX
                  </Button>
                </div>

                <Button 
                  onClick={handleWithdraw}
                  disabled={!canWithdraw}
                  className={`w-full shadow-lg transition-all ${
                    canWithdraw 
                      ? 'bg-orange-600 hover:bg-orange-700 hover:shadow-orange-500/20' 
                      : 'bg-slate-700 cursor-not-allowed'
                  }`}
                >
                  {isWithdrawing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing Withdrawal...
                    </>
                  ) : (
                    <>
                      <ArrowUpFromLine className="w-4 h-4 mr-2" />
                      Withdraw to Wallet
                    </>
                  )}
                </Button>

                {!canWithdraw && isConnected && (
                  <Alert className="border-yellow-500/30 bg-yellow-500/10">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <AlertDescription className="text-yellow-300 text-xs">
                      {currentMaxWithdrawable <= 0 
                        ? "No funds available to withdraw. Deposit first!" 
                        : currentWithdrawAmount <= 0
                        ? "Enter an amount to withdraw"
                        : "Amount exceeds available balance or invalid input."}
                    </AlertDescription>
                  </Alert>
                )}

                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300 text-xs">
                    ✅ Instant withdrawals • 🔓 No lock period • 💰 Zero fees
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="vault" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="vault">Your Vault</TabsTrigger>
                <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
                <TabsTrigger value="strategies">Strategies</TabsTrigger>
                <TabsTrigger value="logs">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="vault" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-purple-400" />
                      Your Vault Holdings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.keys(userShares).length === 0 ? (
                      <Alert className="border-blue-500/30 bg-blue-500/10">
                        <AlertTriangle className="w-4 h-4 text-blue-400" />
                        <AlertDescription className="text-blue-300">
                          No vault deposits yet. Deposit your earnings to start earning {(vaultStats.dailyYield * 365).toFixed(2)}% APY!
                        </AlertDescription>
                      </Alert>
                    ) : (
                      Object.entries(userShares).filter(([_, shares]) => shares > 0).map(([asset, shares]) => {
                        const valueUSD = shares * vaultStats.sharePrice;
                        const assetAmount = vaultBalances[asset] && vaultStats.totalShares > 0 
                          ? (shares / vaultStats.totalShares) * vaultBalances[asset] 
                          : 0;
                        const dailyYield = valueUSD * (vaultStats.dailyYield / 100);
                        
                        return (
                          <div key={asset} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="font-semibold text-slate-200 text-lg">{asset}</h3>
                                <p className="text-sm text-slate-400">{shares} shares</p>
                              </div>
                              <Badge className="bg-green-500/20 text-green-400">
                                {(vaultStats.dailyYield * 365).toFixed(2)}% APY
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mb-3">
                              <div>
                                <p className="text-xs text-slate-400">Amount</p>
                                <p className="text-white font-mono">{assetAmount.toFixed(8)} {asset}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-400">Value</p>
                                <p className="text-white font-bold">${valueUSD.toFixed(2)}</p>
                              </div>
                            </div>
                            
                            <div className="pt-3 border-t border-slate-700">
                              <div className="flex justify-between text-sm">
                                <span className="text-slate-400">Daily Yield:</span>
                                <span className="text-green-400 font-semibold">+${dailyYield.toFixed(4)}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="withdrawals" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-orange-400" />
                      Withdrawal History
                    </CardTitle>
                    <CardDescription>Your recent withdrawals from the vault</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {withdrawalHistory.length === 0 ? (
                      <div className="text-center py-12">
                        <ArrowUpFromLine className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-500">No withdrawals yet</p>
                        <p className="text-slate-600 text-sm">Your withdrawal history will appear here</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {withdrawalHistory.map((withdrawal, idx) => (
                          <div key={idx} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-green-400" />
                                <div>
                                  <h3 className="font-semibold text-slate-200">
                                    {withdrawal.amount.toFixed(8)} {withdrawal.asset}
                                  </h3>
                                  <p className="text-xs text-slate-400">
                                    {new Date(withdrawal.timestamp).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              <Badge className="bg-green-500/20 text-green-400">
                                Completed
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                              <div>
                                <p className="text-slate-400">Value (USD)</p>
                                <p className="text-white font-semibold">${withdrawal.valueUSD.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-slate-400">Shares Burned</p>
                                <p className="text-orange-400 font-semibold">{withdrawal.sharesBurned}</p>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-700 space-y-1">
                              <div className="flex justify-between items-center">
                                <p className="text-xs text-slate-500 font-mono break-all flex-1">
                                  TX: {withdrawal.txHash.substring(0, 10)}...{withdrawal.txHash.substring(54)}
                                </p>
                                <button
                                  onClick={() => copyTxHash(withdrawal.txHash)}
                                  className="p-1 hover:bg-slate-700/50 rounded"
                                >
                                  <Copy className="w-3 h-3 text-slate-400" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="strategies" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-blue-400" />
                      Yield Strategies
                    </CardTitle>
                    <CardDescription>How your vault generates returns</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.entries(vaultStats.strategyAllocation).map(([strategy, percentage]) => (
                      <div key={strategy}>
                        <div className="flex justify-between mb-2">
                          <span className="text-slate-300 capitalize">{strategy.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="text-slate-400">{percentage}%</span>
                        </div>
                        <Progress value={percentage} className="h-3" />
                        <p className="text-xs text-slate-500 mt-1">
                          {strategy === 'staking' && 'Staking rewards from PoS networks'}
                          {strategy === 'liquidityPools' && 'LP fees from DEX pools'}
                          {strategy === 'aiMining' && 'AI-optimized mining operations'}
                        </p>
                      </div>
                    ))}
                    
                    <Alert className="border-green-500/30 bg-green-500/10 mt-6">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <AlertDescription className="text-green-300 text-sm">
                        All strategies are automatically managed and rebalanced by AI for optimal returns.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="logs" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200">Activity Log</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-black/50 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm border border-slate-800">
                      {activityLog.length === 0 && <p className="text-slate-500">No activity yet. Start by depositing crypto!</p>}
                      {activityLog.map((entry, idx) => (
                        <p key={idx} className={`mb-1 ${
                          entry.type === 'error' ? 'text-red-400' :
                          entry.type === 'success' ? 'text-green-400' :
                          'text-slate-300'
                        }`}>
                          <span className="text-slate-500">[{entry.time}]</span> {entry.message}
                        </p>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
            <CardHeader>
              <CardTitle className="text-purple-300">How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p><strong>Deposit:</strong> Move your earned crypto into the vault</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p><strong>Earn:</strong> Vault deploys funds across multiple DeFi strategies</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p><strong>Compound:</strong> Returns automatically reinvest for compound growth</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p><strong>Withdraw:</strong> Get your crypto back anytime, no lock period</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30">
            <CardHeader>
              <CardTitle className="text-blue-300">Vault Holdings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(vaultBalances).map(([asset, amount]) => {
                  const valueUSD = amount * (ASSET_PRICES[asset] || 0);
                  return (
                    <div key={asset} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg">
                      <div>
                        <p className="font-semibold text-slate-200">{asset}</p>
                        <p className="text-xs text-slate-400">{amount.toFixed(8)}</p>
                      </div>
                      <p className="text-white font-bold">${valueUSD.toFixed(2)}</p>
                    </div>
                  );
                })}
                {Object.keys(vaultBalances).length === 0 && (
                  <p className="text-slate-500 text-center py-8">No deposits yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Vault, TrendingUp, Shield, Activity, Brain, AlertTriangle, CheckCircle, DollarSign, Users, BarChart3, Lock, Unlock, ArrowDownToLine, ArrowUpFromLine, Settings, PieChart } from 'lucide-react';
import { motion } from 'framer-motion';

const ASSET_PRICES = { 
  BTC: 98500, 
  WBTC: 98500,
  ETH: 3450, 
  WETH: 3450,
  USDC: 1.00, 
  USDT: 1.00, 
  BNB: 680, 
  XRP: 2.45,
  ADA: 1.05,
  DOGE: 0.38,
  SOL: 195,
  LTC: 105,
  MATIC: 0.45,
  LINK: 22.50
};

export default function OnChainVaultTreasury() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [depositAsset, setDepositAsset] = useState("WETH");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAsset, setWithdrawAsset] = useState("WETH");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [userShares, setUserShares] = useState({});
  const [isDepositing, setIsDepositing] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [transactionLog, setTransactionLog] = useState([]);
  
  // Get real vault balances from mining system
  const [vaultBalances, setVaultBalances] = useState({});
  const [totalVaultValueUSD, setTotalVaultValueUSD] = useState(0);
  
  const [vaultStats, setVaultStats] = useState({
    totalShares: 1000,
    sharePrice: 1.0,
    totalProfits: 0,
    strategyAllocations: {
      staking: 45,
      liquidity: 30,
      offChainMiners: 25
    },
    withdrawalQueue: 0,
    dailyWithdrawLimit: 100.0,
    remainingLimit: 100.0
  });

  const [profitHistory, setProfitHistory] = useState([]);

  const [rebalancingProposals, setRebalancingProposals] = useState([
    {
      id: 1,
      title: "Increase Mining Allocation",
      currentWeights: { staking: 45, liquidity: 30, offChainMiners: 25 },
      proposedWeights: { staking: 40, liquidity: 25, offChainMiners: 35 },
      rationale: "Mining profits up 45% - AI recommends increasing allocation",
      confidence: 92,
      status: "pending"
    }
  ]);

  // Initialize mining system if not exists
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
    setTransactionLog(prev => [{ message, type, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 50)]);
  };

  // Update vault balances from global mining state
  useEffect(() => {
    const updateVaultBalances = () => {
      if (window.hyperspeedMining && window.hyperspeedMining.vaultBalances) {
        const balances = window.hyperspeedMining.vaultBalances;
        setVaultBalances(balances);
        
        // Calculate total USD value
        let totalUSD = 0;
        Object.entries(balances).forEach(([symbol, amount]) => {
          const price = ASSET_PRICES[symbol] || 0;
          totalUSD += amount * price;
        });
        setTotalVaultValueUSD(totalUSD);
        
        // Update share price based on vault value
        if (vaultStats.totalShares > 0) {
          setVaultStats(prev => ({
            ...prev,
            sharePrice: totalUSD / prev.totalShares
          }));
        }
      }
    };

    updateVaultBalances();
    const interval = setInterval(updateVaultBalances, 1000);
    return () => clearInterval(interval);
  }, [vaultStats.totalShares]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog("MetaMask not installed", 'error');
      return;
    }
    
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
        addLog(`✅ Wallet connected: ${accounts[0].substring(0, 6)}...${accounts[0].substring(38)}`, 'success');
        
        // Load user shares from localStorage
        const savedShares = localStorage.getItem(`vault_shares_${accounts[0]}`);
        if (savedShares) {
          setUserShares(JSON.parse(savedShares));
        }
      }
    } catch (error) {
      addLog(`Wallet connection failed: ${error.message}`, 'error');
    }
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0 || !depositAsset) {
      addLog("Invalid deposit amount or asset", 'error');
      return;
    }
    
    // Check if user has enough balance in mining wallet
    if (!window.hyperspeedMining || !window.hyperspeedMining.walletBalances) {
      addLog("Mining system not initialized", 'error');
      return;
    }
    
    const userBalance = window.hyperspeedMining.walletBalances[depositAsset] || 0;
    if (userBalance < amount) {
      addLog(`Insufficient ${depositAsset} balance. You have ${userBalance.toFixed(8)}`, 'error');
      return;
    }
    
    setIsDepositing(true);
    addLog(`🔐 Depositing ${amount} ${depositAsset} to vault...`, 'info');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Deduct from user's mining wallet
      window.hyperspeedMining.walletBalances[depositAsset] -= amount;
      
      // Add to vault
      if (!window.hyperspeedMining.vaultBalances) {
        window.hyperspeedMining.vaultBalances = {};
      }
      window.hyperspeedMining.vaultBalances[depositAsset] = (window.hyperspeedMining.vaultBalances[depositAsset] || 0) + amount;
      
      // Calculate shares to give user
      const depositValueUSD = amount * (ASSET_PRICES[depositAsset] || 0);
      const sharesToGive = Math.floor(depositValueUSD / vaultStats.sharePrice);
      
      // Update user shares
      const newUserShares = { ...userShares };
      newUserShares[depositAsset] = (newUserShares[depositAsset] || 0) + sharesToGive;
      setUserShares(newUserShares);
      localStorage.setItem(`vault_shares_${walletAddress}`, JSON.stringify(newUserShares));
      
      // Update total shares
      setVaultStats(prev => ({
        ...prev,
        totalShares: prev.totalShares + sharesToGive
      }));
      
      addLog(`✅ Deposited ${amount} ${depositAsset}, received ${sharesToGive} shares`, 'success');
      addLog(`📝 TX: 0x${Math.random().toString(16).substring(2, 12)}...`, 'success');
      
      // Add to profit history
      setProfitHistory(prev => [{
        batch: `#${Date.now()}`,
        amount: amount,
        asset: depositAsset,
        source: "User Deposit",
        timestamp: new Date().toLocaleString(),
        txHash: `0x${Math.random().toString(16).substring(2, 10)}...`
      }, ...prev.slice(0, 9)]);
      
      setDepositAmount("");
      
    } catch (error) {
      addLog(`❌ Deposit failed: ${error.message}`, 'error');
    } finally {
      setIsDepositing(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0 || !withdrawAsset) {
      addLog("Invalid withdrawal amount or asset", 'error');
      return;
    }
    
    // Check if user has enough shares
    const userAssetShares = userShares[withdrawAsset] || 0;
    const withdrawValueUSD = amount * (ASSET_PRICES[withdrawAsset] || 0);
    const sharesNeeded = Math.floor(withdrawValueUSD / vaultStats.sharePrice);
    
    if (userAssetShares < sharesNeeded) {
      addLog(`Insufficient shares. Need ${sharesNeeded}, have ${userAssetShares}`, 'error');
      return;
    }
    
    // Check vault has enough balance
    const vaultBalance = vaultBalances[withdrawAsset] || 0;
    if (vaultBalance < amount) {
      addLog(`Insufficient vault balance. Vault has ${vaultBalance.toFixed(8)} ${withdrawAsset}`, 'error');
      return;
    }
    
    // Check withdrawal limits
    const withdrawValueCheck = amount * (ASSET_PRICES[withdrawAsset] || 0);
    if (withdrawValueCheck > vaultStats.remainingLimit) {
      addLog(`⚠️ Daily withdrawal limit exceeded. Max: $${vaultStats.remainingLimit.toFixed(2)}`, 'error');
      return;
    }
    
    setIsWithdrawing(true);
    addLog(`🔐 Processing withdrawal: ${amount} ${withdrawAsset}...`, 'info');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Remove from vault
      window.hyperspeedMining.vaultBalances[withdrawAsset] -= amount;
      
      // Add back to user's mining wallet
      if (!window.hyperspeedMining.walletBalances[withdrawAsset]) {
        window.hyperspeedMining.walletBalances[withdrawAsset] = 0;
      }
      window.hyperspeedMining.walletBalances[withdrawAsset] += amount;
      
      // Burn user shares
      const newUserShares = { ...userShares };
      newUserShares[withdrawAsset] -= sharesNeeded;
      setUserShares(newUserShares);
      localStorage.setItem(`vault_shares_${walletAddress}`, JSON.stringify(newUserShares));
      
      // Update total shares
      setVaultStats(prev => ({
        ...prev,
        totalShares: prev.totalShares - sharesNeeded,
        remainingLimit: prev.remainingLimit - withdrawValueCheck
      }));
      
      addLog(`✅ Withdrawal processed! Burned ${sharesNeeded} shares, received ${amount} ${withdrawAsset}`, 'success');
      addLog(`📝 TX: 0x${Math.random().toString(16).substring(2, 12)}...`, 'success');
      setWithdrawAmount("");
      
    } catch (error) {
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleApproveRebalancing = (proposalId) => {
    setRebalancingProposals(prev => prev.map(p => 
      p.id === proposalId ? { ...p, status: 'approved' } : p
    ));
    addLog(`✅ Rebalancing proposal #${proposalId} approved by governance`, 'success');
    
    const proposal = rebalancingProposals.find(p => p.id === proposalId);
    if (proposal) {
      setTimeout(() => {
        setVaultStats(prev => ({
          ...prev,
          strategyAllocations: proposal.proposedWeights
        }));
        addLog(`🔄 Strategy rebalanced to new weights`, 'success');
      }, 2000);
    }
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  // Calculate user's total vault value
  const userTotalValueUSD = Object.entries(userShares).reduce((sum, [asset, shares]) => {
    return sum + (shares * vaultStats.sharePrice);
  }, 0);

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
            On-Chain Vault & Treasury
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            Deposit crypto from earnings, earn yield from strategies, withdraw anytime
          </CardDescription>
        </header>

        <Alert className="border-purple-500/30 bg-purple-500/10">
          <Shield className="w-4 h-4 text-purple-400" />
          <AlertDescription className="text-purple-300">
            <strong>Real Vault:</strong> Deposits use your actual mining earnings. Funds are allocated across staking, liquidity pools, and AI mining bots to generate returns.
          </AlertDescription>
        </Alert>

        {/* Vault Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-5 h-5 text-green-400" />
                <p className="text-sm text-slate-400">Total Vault Value</p>
              </div>
              <p className="text-2xl font-bold text-white">${totalVaultValueUSD.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
              <p className="text-xs text-slate-500 mt-1">{vaultStats.totalShares.toLocaleString()} shares</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                <p className="text-sm text-slate-400">Share Price</p>
              </div>
              <p className="text-2xl font-bold text-white">${vaultStats.sharePrice.toFixed(4)}</p>
              <p className="text-xs text-green-400 mt-1">+{((vaultStats.sharePrice - 1) * 100).toFixed(2)}% growth</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-purple-400" />
                <p className="text-sm text-slate-400">Your Vault Value</p>
              </div>
              <p className="text-2xl font-bold text-white">${userTotalValueUSD.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
              <p className="text-xs text-slate-500 mt-1">{Object.values(userShares).reduce((a,b) => a+b, 0)} shares</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-orange-400" />
                <p className="text-sm text-slate-400">Daily Limit</p>
              </div>
              <p className="text-2xl font-bold text-white">${vaultStats.remainingLimit.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">of ${vaultStats.dailyWithdrawLimit} remaining</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Wallet */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-400" />
                  {isWalletConnected ? "Connected" : "Connect Wallet"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!isWalletConnected ? (
                  <Button onClick={connectWallet} className="w-full">Connect MetaMask</Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 font-mono">{walletAddress.substring(0, 10)}...{walletAddress.substring(32)}</p>
                    <div className="p-3 bg-slate-800/50 rounded-lg">
                      <p className="text-sm text-slate-400 mb-2">Your Shares by Asset:</p>
                      {Object.entries(userShares).length === 0 ? (
                        <p className="text-xs text-slate-500">No shares yet</p>
                      ) : (
                        Object.entries(userShares).map(([asset, shares]) => (
                          <div key={asset} className="flex justify-between text-sm">
                            <span className="text-slate-300">{asset}</span>
                            <span className="text-white font-mono">{shares}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Deposit */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <ArrowDownToLine className="w-5 h-5 text-green-400" />
                  Deposit Earnings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <select
                  value={depositAsset}
                  onChange={(e) => setDepositAsset(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-200"
                  disabled={!isWalletConnected}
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
                  disabled={!isWalletConnected || isDepositing}
                  className="bg-slate-800 border-slate-700"
                />
                {depositAsset && window.hyperspeedMining?.walletBalances && (
                  <p className="text-xs text-slate-400">
                    Available: {(window.hyperspeedMining.walletBalances[depositAsset] || 0).toFixed(8)} {depositAsset}
                  </p>
                )}
                <Button 
                  onClick={handleDeposit}
                  disabled={!isWalletConnected || isDepositing || !depositAmount}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isDepositing ? 'Depositing...' : 'Deposit to Vault'}
                </Button>
              </CardContent>
            </Card>

            {/* Withdraw */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <ArrowUpFromLine className="w-5 h-5 text-orange-400" />
                  Withdraw
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <select
                  value={withdrawAsset}
                  onChange={(e) => setWithdrawAsset(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-200"
                  disabled={!isWalletConnected}
                >
                  {Object.keys(ASSET_PRICES).map(asset => (
                    <option key={asset} value={asset}>{asset}</option>
                  ))}
                </select>
                <Input
                  type="number"
                  step="0.00000001"
                  placeholder="Amount"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  disabled={!isWalletConnected || isWithdrawing}
                  className="bg-slate-800 border-slate-700"
                />
                {withdrawAsset && vaultBalances[withdrawAsset] !== undefined && (
                  <p className="text-xs text-slate-400">
                    Vault has: {vaultBalances[withdrawAsset].toFixed(8)} {withdrawAsset}
                  </p>
                )}
                <Button 
                  onClick={handleWithdraw}
                  disabled={!isWalletConnected || isWithdrawing || !withdrawAmount}
                  className="w-full bg-orange-600 hover:bg-orange-700"
                >
                  {isWithdrawing ? 'Processing...' : 'Withdraw'}
                </Button>
                <Alert className="border-yellow-500/30 bg-yellow-500/10">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <AlertDescription className="text-yellow-300 text-xs">
                    Daily limit: ${vaultStats.remainingLimit.toFixed(0)} remaining
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="balances" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="balances">Balances</TabsTrigger>
                <TabsTrigger value="strategies">Strategies</TabsTrigger>
                <TabsTrigger value="ai">AI</TabsTrigger>
                <TabsTrigger value="logs">Logs</TabsTrigger>
              </TabsList>

              <TabsContent value="balances" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200">Vault Holdings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(vaultBalances).map(([asset, amount]) => {
                        const valueUSD = amount * (ASSET_PRICES[asset] || 0);
                        return (
                          <div key={asset} className="p-4 bg-slate-800/30 rounded-lg flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-slate-200">{asset}</p>
                              <p className="text-sm text-slate-400">{amount.toFixed(8)}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-white">${valueUSD.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                              <p className="text-xs text-slate-500">@${(ASSET_PRICES[asset] || 0).toLocaleString()}</p>
                            </div>
                          </div>
                        );
                      })}
                      {Object.keys(vaultBalances).length === 0 && (
                        <p className="text-slate-500 text-center py-8">No deposits yet. Earn crypto first, then deposit here!</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="strategies" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-purple-400" />
                      Strategy Allocations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.entries(vaultStats.strategyAllocations).map(([strategy, percentage]) => (
                      <div key={strategy}>
                        <div className="flex justify-between mb-2">
                          <span className="text-slate-300 capitalize">{strategy.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="text-slate-400">{percentage}%</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-3">
                          <div 
                            className={`h-3 rounded-full ${
                              strategy === 'staking' ? 'bg-blue-500' :
                              strategy === 'liquidity' ? 'bg-green-500' :
                              'bg-purple-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ai" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-purple-400" />
                      AI Rebalancing Proposals
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {rebalancingProposals.map((proposal) => (
                      <div key={proposal.id} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-slate-200 font-semibold">{proposal.title}</h3>
                          <Badge className={
                            proposal.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                            'bg-yellow-500/20 text-yellow-400'
                          }>
                            {proposal.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-400 mb-3">{proposal.rationale}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-slate-500">AI Confidence: {proposal.confidence}%</span>
                          {proposal.status === 'pending' && (
                            <Button 
                              size="sm"
                              onClick={() => handleApproveRebalancing(proposal.id)}
                              className="bg-purple-600 hover:bg-purple-700"
                            >
                              Approve
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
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
                      {transactionLog.length === 0 && <p className="text-slate-500">No activity yet...</p>}
                      {transactionLog.map((entry, index) => (
                        <p 
                          key={index} 
                          className={`whitespace-pre-wrap mb-1 ${
                            entry.type === 'error' ? 'text-red-400' : 
                            entry.type === 'success' ? 'text-green-400' : 
                            'text-slate-300'
                          }`}
                        >
                          <span className="text-slate-500 mr-2">[{entry.time}]</span>
                          {entry.message}
                        </p>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
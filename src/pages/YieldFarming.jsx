
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import SecureTransfer from '../components/wallet/SecureTransfer';
import StakingWithdrawal from '../components/staking/StakingWithdrawal'; // New import
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Tractor, TrendingUp, DollarSign, Zap, Loader2, CheckCircle, AlertCircle, Wallet, ExternalLink, Sprout } from 'lucide-react';

const FARMING_POOLS = [
  {
    name: 'ETH-USDC LP',
    pair: 'ETH/USDC',
    apy: '245%',
    tvl: '$4.2M',
    dailyRewards: '1,250 FARM',
    poolShare: '0.15%',
    userLiquidity: 2400,
    pendingRewards: 15.7,
    risk: 'Medium',
    platform: 'ChainForge DEX',
    color: 'from-blue-500 to-green-500'
  },
  {
    name: 'BTC-ETH LP',
    pair: 'BTC/ETH',
    apy: '189%',
    tvl: '$2.8M',
    dailyRewards: '850 FARM',
    poolShare: '0.22%',
    userLiquidity: 3200,
    pendingRewards: 23.1,
    risk: 'Low',
    platform: 'ChainForge DEX',
    color: 'from-orange-500 to-blue-500'
  },
  {
    name: 'DEFI-USDT LP',
    pair: 'DEFI/USDT',
    apy: '320%',
    tvl: '$1.1M',
    dailyRewards: '2,100 FARM',
    poolShare: '0.45%',
    userLiquidity: 850,
    pendingRewards: 8.3,
    risk: 'High',
    platform: 'ChainForge DEX',
    color: 'from-purple-500 to-pink-500'
  },
  {
    name: 'STABLE-POOL',
    pair: 'USDC/USDT/DAI',
    apy: '95%',
    tvl: '$6.5M',
    dailyRewards: '500 FARM',
    poolShare: '0.08%',
    userLiquidity: 5600,
    pendingRewards: 42.6,
    risk: 'Very Low',
    platform: 'Curve Finance',
    color: 'from-green-500 to-emerald-500'
  }
];

export default function YieldFarming() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [farmingStatuses, setFarmingStatuses] = useState({});
  const [addLiquidityAmounts, setAddLiquidityAmounts] = useState({});
  const [removeLiquidityAmounts, setRemoveLiquidityAmounts] = useState({});
  const [totalFarmValue, setTotalFarmValue] = useState(12050);
  const [totalPendingRewards, setTotalPendingRewards] = useState(89.7);
  const [totalDailyEarnings, setTotalDailyEarnings] = useState(124.3);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        await checkWalletConnection();
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        }
      } catch (error) {
        console.log("No wallet connected:", error);
      }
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
    } catch (error) {
      console.error("Wallet connection error:", error);
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  const handleAddLiquidity = async (pool) => {
    const amount = parseFloat(addLiquidityAmounts[pool.name] || 0);
    if (amount <= 0) return;

    setFarmingStatuses(prev => ({
      ...prev,
      [`add_${pool.name}`]: {
        type: 'processing',
        message: 'Adding liquidity to farming pool...'
      }
    }));

    // Simulate adding liquidity
    setTimeout(() => {
      setFarmingStatuses(prev => ({
        ...prev,
        [`add_${pool.name}`]: {
          type: 'success',
          message: `Successfully added $${amount} liquidity to ${pool.pair} pool`
        }
      }));

      setAddLiquidityAmounts(prev => ({ ...prev, [pool.name]: '' }));
      setTotalFarmValue(prev => prev + amount);

      setTimeout(() => {
        setFarmingStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[`add_${pool.name}`];
          return newStatuses;
        });
      }, 5000);
    }, 2000);
  };

  const handleRemoveLiquidity = async (pool) => {
    const amount = parseFloat(removeLiquidityAmounts[pool.name] || 0);
    if (amount <= 0 || amount > pool.userLiquidity) return;

    setFarmingStatuses(prev => ({
      ...prev,
      [`remove_${pool.name}`]: {
        type: 'processing',
        message: 'Removing liquidity from farming pool...'
      }
    }));

    // Simulate removing liquidity
    setTimeout(() => {
      setFarmingStatuses(prev => ({
        ...prev,
        [`remove_${pool.name}`]: {
          type: 'success',
          message: `Successfully removed $${amount} liquidity from ${pool.pair} pool`
        }
      }));

      setRemoveLiquidityAmounts(prev => ({ ...prev, [pool.name]: '' }));
      setTotalFarmValue(prev => prev - amount);

      setTimeout(() => {
        setFarmingStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[`remove_${pool.name}`];
          return newStatuses;
        });
      }, 5000);
    }, 2000);
  };

  const handleClaimRewards = async (pool) => {
    setFarmingStatuses(prev => ({
      ...prev,
      [`claim_${pool.name}`]: {
        type: 'processing',
        message: 'Claiming farming rewards...'
      }
    }));

    // Simulate claiming rewards
    setTimeout(() => {
      setFarmingStatuses(prev => ({
        ...prev,
        [`claim_${pool.name}`]: {
          type: 'success',
          message: `Successfully claimed ${pool.pendingRewards} FARM tokens`
        }
      }));

      setTotalPendingRewards(prev => prev - pool.pendingRewards);

      setTimeout(() => {
        setFarmingStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[`claim_${pool.name}`];
          return newStatuses;
        });
      }, 1500);
    }, 1500);
  };

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'Very Low': return 'text-green-400 border-green-500/20';
      case 'Low': return 'text-blue-400 border-blue-500/20';
      case 'Medium': return 'text-yellow-400 border-yellow-500/20';
      case 'High': return 'text-red-400 border-red-500/20';
      default: return 'text-slate-400 border-slate-500/20';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-purple-400" />
      </div>
    );
  }

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-300 bg-clip-text text-transparent mb-2">
            <Tractor className="w-10 h-10 inline-block mr-2" /> Yield Farming
          </h1>
          <p className="text-slate-400 text-lg">
            Provide liquidity to earn trading fees plus high-yield farming rewards. Maximize your DeFi earnings.
          </p>
        </motion.div>

        <Alert className="border-purple-500/30 bg-purple-500/10 text-purple-300">
          <Sprout className="h-4 w-4 text-purple-400" />
          <AlertTitle>🚜 High-Yield Farming Platform</AlertTitle>
          <AlertDescription>
            Earn up to 320% APY by providing liquidity to our optimized farming pools. Rewards paid in FARM tokens with instant claiming.
          </AlertDescription>
        </Alert>

        {/* Stats Dashboard */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-400">${totalFarmValue.toLocaleString()}</p>
                  <p className="text-sm text-slate-400">Total Farm Value</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-400">{totalPendingRewards.toFixed(1)}</p>
                  <p className="text-sm text-slate-400">Pending FARM</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-blue-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-400">${totalDailyEarnings.toFixed(1)}</p>
                  <p className="text-sm text-slate-400">Daily Earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Wallet Connection */}
            {!isWalletConnected && (
              <Card className="bg-slate-900/50 border-yellow-500/30 backdrop-blur-xl">
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-semibold text-yellow-400 mb-4">Connect Your Wallet</h3>
                  <p className="text-slate-400 mb-4">Connect your MetaMask wallet to start yield farming</p>
                  <Button onClick={connectWallet} className="bg-purple-600 hover:bg-purple-700">
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Farming Pools */}
            {FARMING_POOLS.map((pool, index) => (
              <motion.div
                key={pool.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-slate-200 flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${pool.color}`}></div>
                          {pool.name}
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          {pool.platform} • {pool.pair}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold bg-gradient-to-r ${pool.color} bg-clip-text text-transparent`}>
                          {pool.apy}
                        </p>
                        <p className="text-xs text-slate-400">APY</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Pool Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-slate-400">TVL</p>
                        <p className="font-semibold text-slate-200">{pool.tvl}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Your Liquidity</p>
                        <p className="font-semibold text-slate-200">${pool.userLiquidity}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Pending Rewards</p>
                        <p className="font-semibold text-green-400">{pool.pendingRewards} FARM</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Risk Level</p>
                        <Badge variant="outline" className={getRiskColor(pool.risk)}>
                          {pool.risk}
                        </Badge>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid md:grid-cols-3 gap-4">
                      {/* Add Liquidity */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Add Liquidity</label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Amount USD"
                            value={addLiquidityAmounts[pool.name] || ''}
                            onChange={(e) => setAddLiquidityAmounts(prev => ({ ...prev, [pool.name]: e.target.value }))}
                            className="bg-slate-800 border-slate-600 text-slate-200"
                            disabled={!isWalletConnected}
                          />
                          <Button
                            size="sm"
                            onClick={() => handleAddLiquidity(pool)}
                            disabled={!isWalletConnected || !addLiquidityAmounts[pool.name]}
                            className={`bg-gradient-to-r ${pool.color} hover:opacity-80`}
                          >
                            Add
                          </Button>
                        </div>
                      </div>

                      {/* Remove Liquidity */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Remove Liquidity</label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Amount USD"
                            value={removeLiquidityAmounts[pool.name] || ''}
                            onChange={(e) => setRemoveLiquidityAmounts(prev => ({ ...prev, [pool.name]: e.target.value }))}
                            className="bg-slate-800 border-slate-600 text-slate-200"
                            disabled={!isWalletConnected}
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRemoveLiquidity(pool)}
                            disabled={!isWalletConnected || !removeLiquidityAmounts[pool.name]}
                            className="border-slate-600 hover:bg-slate-800"
                          >
                            Remove
                          </Button>
                        </div>
                      </div>

                      {/* Claim Rewards */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Claim Rewards</label>
                        <Button
                          onClick={() => handleClaimRewards(pool)}
                          disabled={!isWalletConnected || pool.pendingRewards === 0}
                          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                        >
                          <TrendingUp className="w-4 h-4 mr-2" />
                          Claim {pool.pendingRewards} FARM
                        </Button>
                      </div>
                    </div>

                    {/* Status Messages */}
                    {Object.entries(farmingStatuses).map(([key, status]) => 
                      key.includes(pool.name) && (
                        <Alert 
                          key={key}
                          className={`${
                            status.type === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                            status.type === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                            'border-blue-500/30 bg-blue-500/10 text-blue-300'
                          }`}
                        >
                          {status.type === 'processing' ? <Loader2 className="h-4 w-4 animate-spin" /> :
                           status.type === 'success' ? <CheckCircle className="h-4 w-4" /> :
                           <AlertCircle className="h-4 w-4" />}
                          <AlertDescription>{status.message}</AlertDescription>
                        </Alert>
                      )
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <StakingWithdrawal />
            {/* Secure Transfer Add-on */}
            <SecureTransfer />

            {/* MetaMask Portfolio Integration */}
            <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/20 border-green-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-green-300 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  MetaMask Portfolio Integration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400 text-sm">
                  Track your yield farming positions and FARM token rewards.
                </p>
                <a 
                  href="https://portfolio.metamask.io/?metamaskEntry=ext_portfolio_button&metametricsId=0xd52d55f5d463b04d946ca3bbfc869ac948e6f17bfc4c66b9cefe2d12760b476c&metricsEnabled=true&marketingEnabled=true"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open MetaMask Portfolio
                  </Button>
                </a>
                <div className="text-xs text-slate-500 text-center">
                  View LP tokens and farming rewards
                </div>
              </CardContent>
            </Card>

            {/* Farming Tips */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg">Farming Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Diversify Risk</p>
                      <p className="text-xs text-slate-400">Spread across multiple pools</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Claim Regularly</p>
                      <p className="text-xs text-slate-400">Compound your FARM rewards</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Monitor APY</p>
                      <p className="text-xs text-slate-400">Rates change with pool activity</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Impermanent Loss</p>
                      <p className="text-xs text-slate-400">Consider price volatility risks</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

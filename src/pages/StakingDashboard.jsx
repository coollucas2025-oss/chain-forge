
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, TrendingUp, Lock, Shield, Zap, DollarSign, Clock, Activity, ExternalLink, ArrowRight } from 'lucide-react';
import StakingWithdrawal from '../components/staking/StakingWithdrawal';
import SecureTransfer from '../components/wallet/SecureTransfer';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

const STAKING_POOLS = [
  {
    name: 'High-Yield BTC Pool',
    symbol: 'BTC',
    apy: '125%',
    tvl: '$2.4M',
    minStake: '0.01',
    lockPeriod: '30 days',
    risk: 'Medium',
    status: 'Active',
    color: 'from-orange-500 to-amber-500'
  },
  {
    name: 'ETH Liquid Staking',
    symbol: 'ETH',
    apy: '89%',
    tvl: '$1.8M',
    minStake: '0.1',
    lockPeriod: 'None',
    risk: 'Low',
    status: 'Active',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    name: 'DeFi Governance Pool',
    symbol: 'DEFI',
    apy: '250%',
    tvl: '$850K',
    minStake: '100',
    lockPeriod: '90 days',
    risk: 'High',
    status: 'Active',
    color: 'from-purple-500 to-pink-500'
  },
  {
    name: 'Stablecoin Vault',
    symbol: 'USDC',
    apy: '45%',
    tvl: '$3.2M',
    minStake: '50',
    lockPeriod: '7 days',
    risk: 'Very Low',
    status: 'Active',
    color: 'from-green-500 to-emerald-500'
  },
  {
    name: 'Yield Farming Pool',
    symbol: 'FARM',
    apy: '180%',
    tvl: '$1.2M',
    minStake: '25',
    lockPeriod: '60 days',
    risk: 'High',
    status: 'Active',
    color: 'from-yellow-500 to-orange-500'
  },
  {
    name: 'Cross-Chain Bridge',
    symbol: 'BRIDGE',
    apy: '95%',
    tvl: '$650K',
    minStake: '10',
    lockPeriod: '45 days',
    risk: 'Medium',
    status: 'New',
    color: 'from-indigo-500 to-purple-500'
  }
];

export default function StakingDashboard() {
  const [user, setUser] = useState(null);
  const [totalStaked, setTotalStaked] = useState(125400);
  const [totalRewards, setTotalRewards] = useState(8750);
  const [activeStakes, setActiveStakes] = useState(4);
  const [isLoading, setIsLoading] = useState(true);
  const [log, setLog] = useState([]);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const addLog = useCallback((message) => {
    setLog(prev => [...prev, message]);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'Very Low': return 'text-green-400 border-green-500/20';
      case 'Low': return 'text-blue-400 border-blue-500/20';
      case 'Medium': return 'text-yellow-400 border-yellow-500/20';
      case 'High': return 'text-red-400 border-red-500/20';
      default: return 'text-slate-400 border-slate-500/20';
    }
  };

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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Coins className="w-10 h-10 inline-block mr-2" /> Staking Dashboard
          </h1>
          <p className="text-slate-400 text-lg">
            Maximize your crypto earnings with high-yield staking pools and liquid staking solutions.
          </p>
        </motion.div>

        <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
          <Shield className="h-4 w-4 text-green-400" />
          <AlertTitle>🔒 Secure DeFi Staking Platform</AlertTitle>
          <AlertDescription>
            All staking pools are secured by multi-signature wallets and audited smart contracts. Earn up to 250% APY on your cryptocurrency holdings.
          </AlertDescription>
        </Alert>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-400">${totalStaked.toLocaleString()}</p>
                  <p className="text-sm text-slate-400">Total Staked</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-blue-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-400">${totalRewards.toLocaleString()}</p>
                  <p className="text-sm text-slate-400">Total Rewards</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-400">{activeStakes}</p>
                  <p className="text-sm text-slate-400">Active Stakes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-900/20 to-amber-900/20 border-orange-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-400">156%</p>
                  <p className="text-sm text-slate-400">Avg APY</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Staking Pools */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Lock className="w-5 h-5 text-green-400" />
              Available Staking Pools
            </CardTitle>
            <CardDescription className="text-slate-400">
              Choose from our high-yield staking pools with various risk levels and lock periods.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-2 gap-4">
              {STAKING_POOLS.map((pool, index) => (
                <motion.div
                  key={pool.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-slate-800/50 border-slate-600 hover:border-slate-500 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-slate-200">{pool.name}</h3>
                          <p className="text-slate-400 text-sm">{pool.symbol}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold bg-gradient-to-r ${pool.color} bg-clip-text text-transparent`}>
                            {pool.apy}
                          </p>
                          <p className="text-xs text-slate-400">APY</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-slate-400">TVL</p>
                          <p className="font-semibold text-slate-200">{pool.tvl}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Min Stake</p>
                          <p className="font-semibold text-slate-200">{pool.minStake} {pool.symbol}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Lock Period</p>
                          <p className="font-semibold text-slate-200">{pool.lockPeriod}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Risk Level</p>
                          <Badge variant="outline" className={getRiskColor(pool.risk)}>
                            {pool.risk}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <Badge 
                          variant="outline" 
                          className={pool.status === 'New' ? 'border-purple-500/20 text-purple-400' : 'border-green-500/20 text-green-400'}
                        >
                          {pool.status}
                        </Badge>
                        <Link to={createPageUrl('LiquidStaking')}>
                          <Button size="sm" className={`bg-gradient-to-r ${pool.color} hover:opacity-80`}>
                            Stake Now
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Components */}
        <div className="grid md:grid-cols-2 gap-8">
          <StakingWithdrawal />
          <SecureTransfer />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Link to={createPageUrl('YieldFarming')}>
            <Card className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-500/30 backdrop-blur-xl hover:border-purple-400/50 transition-all duration-300 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-xl bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-purple-400 mb-2">Yield Farming</h3>
                <p className="text-slate-400 text-sm">Provide liquidity and earn trading fees plus farming rewards</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('LiquidStaking')}>
            <Card className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-blue-500/30 backdrop-blur-xl hover:border-blue-400/50 transition-all duration-300 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-xl bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-blue-400 mb-2">Liquid Staking</h3>
                <p className="text-slate-400 text-sm">Stake without locking funds and maintain liquidity</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('StakingRewards')}>
            <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/30 backdrop-blur-xl hover:border-green-400/50 transition-all duration-300 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-xl bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-green-400 mb-2">Rewards Center</h3>
                <p className="text-slate-400 text-sm">Track and claim your staking rewards from all pools</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}

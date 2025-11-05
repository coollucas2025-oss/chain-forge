
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import SecureTransfer from '../components/wallet/SecureTransfer';
import StakingWithdrawal from '../components/staking/StakingWithdrawal';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Gift, DollarSign, TrendingUp, Clock, Loader2, CheckCircle, ExternalLink, Zap } from 'lucide-react';

const REWARDS_DATA = [
  {
    pool: 'ETH Liquid Staking',
    token: 'stETH',
    earned: 2.45,
    value: 8640,
    apy: '89%',
    lastClaim: '2 days ago',
    status: 'Claimable',
    rewardToken: 'ETH'
  },
  {
    pool: 'BTC High-Yield Pool',
    token: 'stBTC',
    earned: 0.128,
    value: 8640,
    apy: '125%',
    lastClaim: '1 day ago',
    status: 'Claimable',
    rewardToken: 'BTC'
  },
  {
    pool: 'USDC Stable Vault',
    token: 'stUSDC',
    earned: 145.60,
    value: 145.60,
    apy: '45%',
    lastClaim: '3 hours ago',
    status: 'Claimable',
    rewardToken: 'USDC'
  },
  {
    pool: 'ETH-USDC LP Farm',
    token: 'LP-ETH-USDC',
    earned: 47.2,
    value: 2360,
    apy: '245%',
    lastClaim: '5 hours ago',
    status: 'Claimable',
    rewardToken: 'FARM'
  },
  {
    pool: 'DeFi Governance Pool',
    token: 'gDEFI',
    earned: 89.4,
    value: 4470,
    apy: '250%',
    lastClaim: '1 hour ago',
    status: 'Locked',
    lockEnds: '2024-02-15',
    rewardToken: 'DEFI'
  }
];

export default function StakingRewards() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [claimingStatuses, setClaimingStatuses] = useState({});
  const [totalRewardsValue, setTotalRewardsValue] = useState(24265.60);
  const [claimableRewards, setClaimableRewards] = useState(4);
  const [monthlyEarnings, setMonthlyEarnings] = useState(3420);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  useEffect(() => {
    if (!isAuthorized) return; // Only fetch data if authorized

    const fetchData = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        await checkWalletConnection();
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        // A small delay to show loader for a moment, even if data loads quickly
        setTimeout(() => {
          setIsLoading(false);
        }, 1500);
      }
    };
    fetchData();
  }, [isAuthorized]);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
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
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      setIsWalletConnected(true);
    } catch (error) {
      console.error("Wallet connection error:", error);
    }
  };

  const handleClaimRewards = async (poolIndex, pool) => {
    if (!isWalletConnected) return;

    setClaimingStatuses(prev => ({
      ...prev,
      [poolIndex]: { type: 'processing', message: 'Processing claim transaction...' }
    }));

    // Simulate claiming process
    setTimeout(() => {
      setClaimingStatuses(prev => ({
        ...prev,
        [poolIndex]: { 
          type: 'success', 
          message: `Successfully claimed ${pool.earned} ${pool.rewardToken} rewards!` 
        }
      }));

      // Update total rewards
      setTotalRewardsValue(prev => prev - pool.value);
      setClaimableRewards(prev => prev - 1);

      // Clear status after 5 seconds
      setTimeout(() => {
        setClaimingStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[poolIndex];
          return newStatuses;
        });
      }, 5000);
    }, 2000);
  };

  const handleClaimAll = async () => {
    if (!isWalletConnected) return;

    const claimableRewardsData = REWARDS_DATA.filter(reward => reward.status === 'Claimable');
    
    setClaimingStatuses({ all: { type: 'processing', message: `Claiming rewards from ${claimableRewardsData.length} pools...` }});

    // Simulate claiming all
    setTimeout(() => {
      const totalClaimedValue = claimableRewardsData.reduce((sum, reward) => sum + reward.value, 0);
      
      setClaimingStatuses({
        all: { 
          type: 'success', 
          message: `Successfully claimed $${totalClaimedValue.toLocaleString()} in rewards from all pools!` 
        }
      });

      setTotalRewardsValue(prev => prev - totalClaimedValue);
      setClaimableRewards(0);

      setTimeout(() => {
        setClaimingStatuses({});
      }, 5000);
    }, 3000);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Gift className="w-10 h-10 inline-block mr-2" /> Staking Rewards Center
          </h1>
          <p className="text-slate-400 text-lg">
            Track and claim your staking rewards from all pools. Maximize your earnings with automated compounding.
          </p>
        </motion.div>

        <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
          <Gift className="h-4 w-4 text-green-400" />
          <AlertTitle>💰 Rewards Ready for Claim</AlertTitle>
          <AlertDescription>
            You have ${totalRewardsValue.toLocaleString()} in claimable rewards across {claimableRewards} pools. Claim now to start earning compound interest.
          </AlertDescription>
        </Alert>

        {/* Stats Dashboard */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-400">${totalRewardsValue.toLocaleString()}</p>
                  <p className="text-sm text-slate-400">Total Rewards Value</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-blue-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-400">{claimableRewards}</p>
                  <p className="text-sm text-slate-400">Claimable Pools</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-500/30 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-400">${monthlyEarnings.toLocaleString()}</p>
                  <p className="text-sm text-slate-400">Monthly Earnings</p>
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
                  <p className="text-slate-400 mb-4">Connect your MetaMask wallet to claim your staking rewards</p>
                  <Button onClick={connectWallet} className="bg-green-600 hover:bg-green-700">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Claim All Button */}
            {isWalletConnected && claimableRewards > 0 && (
              <Card className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border-green-500/30 backdrop-blur-xl">
                <CardContent className="p-6 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-green-400">Claim All Rewards</h3>
                    <p className="text-slate-400">Claim ${totalRewardsValue.toLocaleString()} from {claimableRewards} pools in one transaction</p>
                  </div>
                  <Button 
                    onClick={handleClaimAll}
                    disabled={Object.keys(claimingStatuses).length > 0}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    {claimingStatuses.all?.type === 'processing' ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Gift className="w-4 h-4 mr-2" />
                    )}
                    Claim All Rewards
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Global Claiming Status */}
            {claimingStatuses.all && (
              <Alert className={`${
                claimingStatuses.all.type === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                'border-blue-500/30 bg-blue-500/10 text-blue-300'
              }`}>
                {claimingStatuses.all.type === 'processing' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                <AlertTitle>Batch Claiming</AlertTitle>
                <AlertDescription>{claimingStatuses.all.message}</AlertDescription>
              </Alert>
            )}

            {/* Rewards Table */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200">Your Staking Rewards</CardTitle>
                <CardDescription className="text-slate-400">
                  Track and claim rewards from all your staking positions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Pool</TableHead>
                      <TableHead className="text-slate-400 text-right">Rewards Earned</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400">Status</TableHead>
                      <TableHead className="text-slate-400 text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REWARDS_DATA.map((reward, index) => (
                      <TableRow key={reward.pool} className="border-slate-700">
                        <TableCell className="font-medium text-slate-200">
                          <div>
                            <div>{reward.pool}</div>
                            <div className="text-sm text-slate-400">APY: {reward.apy}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="text-slate-200 font-mono">
                            {reward.earned} {reward.rewardToken}
                          </div>
                          <div className="text-xs text-slate-400">
                            Last claim: {reward.lastClaim}
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-green-400 font-semibold">
                          ${reward.value.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={reward.status === 'Claimable' ? 'border-green-500/20 text-green-400' : 'border-yellow-500/20 text-yellow-400'}
                          >
                            {reward.status}
                          </Badge>
                          {reward.lockEnds && (
                            <div className="text-xs text-slate-400 mt-1">
                              Unlocks: {reward.lockEnds}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            size="sm"
                            onClick={() => handleClaimRewards(index, reward)}
                            disabled={reward.status !== 'Claimable' || !isWalletConnected || claimingStatuses[index]}
                            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50"
                          >
                            {claimingStatuses[index]?.type === 'processing' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Gift className="w-4 h-4" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Individual Claiming Statuses */}
                {Object.entries(claimingStatuses).map(([index, status]) => 
                  index !== 'all' && (
                    <Alert 
                      key={index}
                      className={`mt-4 ${
                        status.type === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                        status.type === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      {status.type === 'processing' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                      <AlertTitle>Reward Claiming</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>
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
                  Track your claimed rewards and staking positions in MetaMask Portfolio.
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
                  View all your staking rewards and tokens
                </div>
              </CardContent>
            </Card>

            {/* Auto-Compound Settings */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  Auto-Compound Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Auto-Claim</p>
                      <p className="text-xs text-slate-400">Claim rewards automatically</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-green-500/20 text-green-400">
                      Enable
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Auto-Compound</p>
                      <p className="text-xs text-slate-400">Reinvest rewards automatically</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-blue-500/20 text-blue-400">
                      Setup
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Gas Optimization</p>
                      <p className="text-xs text-slate-400">Batch claims to save gas</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-purple-500/20 text-purple-400">
                      Active
                    </Button>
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


import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { motion, AnimatePresence } from 'framer-motion';
import SecureTransfer from '../components/wallet/SecureTransfer';
import StakingWithdrawal from '../components/staking/StakingWithdrawal';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Activity, Zap, DollarSign, TrendingUp, Loader2, CheckCircle, AlertCircle, Wallet, ExternalLink, Droplets } from 'lucide-react';

const LIQUID_STAKING_ASSETS = [
  {
    symbol: 'ETH',
    name: 'Ethereum',
    apy: '89%',
    liquidToken: 'stETH',
    minStake: 0.1,
    maxStake: 1000,
    totalStaked: '2.4M ETH',
    currentPrice: 3521.84,
    icon: <span className="text-2xl text-blue-400">Ξ</span>
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    apy: '125%',
    liquidToken: 'stBTC',
    minStake: 0.01,
    maxStake: 50,
    totalStaked: '850 BTC',
    currentPrice: 67485.32,
    icon: <span className="text-2xl text-orange-400">₿</span>
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    apy: '45%',
    liquidToken: 'stUSDC',
    minStake: 50,
    maxStake: 100000,
    totalStaked: '3.2M USDC',
    currentPrice: 1.00,
    icon: <DollarSign className="w-6 h-6 text-green-500" />
  }
];

export default function LiquidStaking() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stakeAmounts, setStakeAmounts] = useState({});
  const [unstakeAmounts, setUnstakeAmounts] = useState({});
  const [isStaking, setIsStaking] = useState(false);
  const [stakingStatuses, setStakingStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [userBalances, setUserBalances] = useState({
    ETH: 5.2,
    BTC: 0.15,
    USDC: 2500,
    stETH: 2.1,
    stBTC: 0.08,
    stUSDC: 1200
  });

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

  const handleStake = async (asset) => {
    const amount = parseFloat(stakeAmounts[asset.symbol] || 0);
    if (amount < asset.minStake || amount > asset.maxStake) {
      setStakingStatuses(prev => ({
        ...prev,
        [asset.symbol]: {
          type: 'error',
          message: `Amount must be between ${asset.minStake} and ${asset.maxStake} ${asset.symbol}`
        }
      }));
      return;
    }

    setIsStaking(true);
    setStakingStatuses(prev => ({
      ...prev,
      [asset.symbol]: {
        type: 'processing',
        message: 'Processing liquid staking transaction...'
      }
    }));

    // Simulate staking process
    setTimeout(() => {
      // Update balances
      setUserBalances(prev => ({
        ...prev,
        [asset.symbol]: prev[asset.symbol] - amount,
        [asset.liquidToken]: (prev[asset.liquidToken] || 0) + amount
      }));

      setStakingStatuses(prev => ({
        ...prev,
        [asset.symbol]: {
          type: 'success',
          message: `Successfully staked ${amount} ${asset.symbol} and received ${amount} ${asset.liquidToken}`
        }
      }));

      setStakeAmounts(prev => ({ ...prev, [asset.symbol]: '' }));
      setIsStaking(false);

      // Clear status after 5 seconds
      setTimeout(() => {
        setStakingStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[asset.symbol];
          return newStatuses;
        });
      }, 5000);
    }, 2000);
  };

  const handleUnstake = async (asset) => {
    const amount = parseFloat(unstakeAmounts[asset.symbol] || 0);
    const liquidBalance = userBalances[asset.liquidToken] || 0;

    if (amount > liquidBalance) {
      setStakingStatuses(prev => ({
        ...prev,
        [`unstake_${asset.symbol}`]: {
          type: 'error',
          message: `Insufficient ${asset.liquidToken} balance`
        }
      }));
      return;
    }

    setIsStaking(true);
    setStakingStatuses(prev => ({
      ...prev,
      [`unstake_${asset.symbol}`]: {
        type: 'processing',
        message: 'Processing unstaking transaction...'
      }
    }));

    // Simulate unstaking process
    setTimeout(() => {
      // Update balances
      setUserBalances(prev => ({
        ...prev,
        [asset.symbol]: (prev[asset.symbol] || 0) + amount,
        [asset.liquidToken]: prev[asset.liquidToken] - amount
      }));

      setStakingStatuses(prev => ({
        ...prev,
        [`unstake_${asset.symbol}`]: {
          type: 'success',
          message: `Successfully unstaked ${amount} ${asset.liquidToken} and received ${amount} ${asset.symbol}`
        }
      }));

      setUnstakeAmounts(prev => ({ ...prev, [asset.symbol]: '' }));
      setIsStaking(false);

      // Clear status after 5 seconds
      setTimeout(() => {
        setStakingStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[`unstake_${asset.symbol}`];
          return newStatuses;
        });
      }, 5000);
    }, 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-blue-400" />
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Droplets className="w-10 h-10 inline-block mr-2" /> Liquid Staking
          </h1>
          <p className="text-slate-400 text-lg">
            Stake your crypto and maintain liquidity with liquid staking tokens. Earn rewards while staying flexible.
          </p>
        </motion.div>

        <Alert className="border-blue-500/30 bg-blue-500/10 text-blue-300">
          <Activity className="h-4 w-4 text-blue-400" />
          <AlertTitle>🌊 Liquid Staking Benefits</AlertTitle>
          <AlertDescription>
            Receive liquid staking tokens instantly, maintain trading flexibility, and earn staking rewards simultaneously. No lock-up periods required.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Wallet Connection */}
            {!isWalletConnected && (
              <Card className="bg-slate-900/50 border-yellow-500/30 backdrop-blur-xl">
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-semibold text-yellow-400 mb-4">Connect Your Wallet</h3>
                  <p className="text-slate-400 mb-4">Connect your MetaMask wallet to start liquid staking</p>
                  <Button onClick={connectWallet} className="bg-blue-600 hover:bg-blue-700">
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Liquid Staking Assets */}
            {LIQUID_STAKING_ASSETS.map((asset) => (
              <Card key={asset.symbol} className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-3">
                    {asset.icon}
                    <div>
                      <div>{asset.name} Liquid Staking</div>
                      <div className="text-sm font-normal text-slate-400">
                        Earn {asset.apy} APY • Get {asset.liquidToken} tokens
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Asset Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-400">{asset.apy}</p>
                      <p className="text-xs text-slate-400">Current APY</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-300">{asset.totalStaked}</p>
                      <p className="text-xs text-slate-400">Total Staked</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-400">{asset.liquidToken}</p>
                      <p className="text-xs text-slate-400">Liquid Token</p>
                    </div>
                  </div>

                  {/* User Balances */}
                  <div className="grid grid-cols-2 gap-4 p-4 bg-slate-800/50 rounded-lg">
                    <div>
                      <p className="text-sm text-slate-400">{asset.symbol} Balance</p>
                      <p className="font-semibold text-slate-200">{userBalances[asset.symbol]?.toFixed(4)} {asset.symbol}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">{asset.liquidToken} Balance</p>
                      <p className="font-semibold text-blue-400">{userBalances[asset.liquidToken]?.toFixed(4)} {asset.liquidToken}</p>
                    </div>
                  </div>

                  {/* Staking Interface */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Stake */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-slate-200">Stake {asset.symbol}</h4>
                      <div className="space-y-3">
                        <Input
                          type="number"
                          placeholder={`Min: ${asset.minStake} ${asset.symbol}`}
                          value={stakeAmounts[asset.symbol] || ''}
                          onChange={(e) => setStakeAmounts(prev => ({ ...prev, [asset.symbol]: e.target.value }))}
                          className="bg-slate-800 border-slate-600 text-slate-200"
                          disabled={isStaking || !isWalletConnected}
                        />
                        <Button
                          onClick={() => handleStake(asset)}
                          disabled={isStaking || !isWalletConnected || !stakeAmounts[asset.symbol]}
                          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                        >
                          {isStaking ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                          Stake & Get {asset.liquidToken}
                        </Button>
                      </div>
                    </div>

                    {/* Unstake */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-slate-200">Unstake {asset.liquidToken}</h4>
                      <div className="space-y-3">
                        <Input
                          type="number"
                          placeholder={`Available: ${userBalances[asset.liquidToken]?.toFixed(4)}`}
                          value={unstakeAmounts[asset.symbol] || ''}
                          onChange={(e) => setUnstakeAmounts(prev => ({ ...prev, [asset.symbol]: e.target.value }))}
                          className="bg-slate-800 border-slate-600 text-slate-200"
                          disabled={isStaking || !isWalletConnected}
                        />
                        <Button
                          onClick={() => handleUnstake(asset)}
                          disabled={isStaking || !isWalletConnected || !unstakeAmounts[asset.symbol]}
                          className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                        >
                          {isStaking ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <TrendingUp className="w-4 h-4 mr-2" />}
                          Unstake to {asset.symbol}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Status Messages */}
                  {stakingStatuses[asset.symbol] && (
                    <Alert className={`${
                      stakingStatuses[asset.symbol].type === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                      stakingStatuses[asset.symbol].type === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                      'border-blue-500/30 bg-blue-500/10 text-blue-300'
                    }`}>
                      {stakingStatuses[asset.symbol].type === 'processing' ? <Loader2 className="h-4 w-4 animate-spin" /> :
                       stakingStatuses[asset.symbol].type === 'success' ? <CheckCircle className="h-4 w-4" /> :
                       <AlertCircle className="h-4 w-4" />}
                      <AlertDescription>{stakingStatuses[asset.symbol].message}</AlertDescription>
                    </Alert>
                  )}

                  {stakingStatuses[`unstake_${asset.symbol}`] && (
                    <Alert className={`${
                      stakingStatuses[`unstake_${asset.symbol}`].type === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                      stakingStatuses[`unstake_${asset.symbol}`].type === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                      'border-blue-500/30 bg-blue-500/10 text-blue-300'
                    }`}>
                      {stakingStatuses[`unstake_${asset.symbol}`].type === 'processing' ? <Loader2 className="h-4 w-4 animate-spin" /> :
                       stakingStatuses[`unstake_${asset.symbol}`].type === 'success' ? <CheckCircle className="h-4 w-4" /> :
                       <AlertCircle className="h-4 w-4" />}
                      <AlertDescription>{stakingStatuses[`unstake_${asset.symbol}`].message}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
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
                  Track your liquid staking positions and rewards in MetaMask Portfolio.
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
                  View your liquid staking tokens and accumulated rewards
                </div>
              </CardContent>
            </Card>

            {/* Liquid Staking Benefits */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg">Why Liquid Staking?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Maintain Liquidity</p>
                      <p className="text-xs text-slate-400">Trade your staked assets anytime</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Instant Staking</p>
                      <p className="text-xs text-slate-400">No waiting periods or lock-ups</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">Compound Rewards</p>
                      <p className="text-xs text-slate-400">Earn on your liquid staking tokens</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">DeFi Integration</p>
                      <p className="text-xs text-slate-400">Use in other DeFi protocols</p>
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

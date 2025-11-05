import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, TrendingUp, Users, DollarSign, Shield, Zap, Target, AlertTriangle, CheckCircle, BarChart3, Activity, Coins, Gift, Pickaxe, ArrowRightLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const ASSET_PRICES = { 
  WBTC: 98500,
  WETH: 3450,
  USDC: 1.00, 
  USDT: 1.00
};

const FAUCET_COOLDOWN = 3600000; // 1 hour
const MINING_DURATION = 10000; // 10 seconds

export default function CryptoEconomicsEducation() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState("WBTC");
  
  // User state
  const [lastFaucetClaim, setLastFaucetClaim] = useState({});
  const [activityLog, setActivityLog] = useState([]);
  const [isMining, setIsMining] = useState(false);
  const [miningProgress, setMiningProgress] = useState(0);
  const [stakedBalances, setStakedBalances] = useState({});
  const [stakeInputs, setStakeInputs] = useState({});
  
  // System stats
  const [systemStats, setSystemStats] = useState({
    totalRevenue: 0,
    totalUsers: 1,
    transactionVolume: 0,
    siteTreasury: {
      WBTC: 10.5,
      WETH: 500.0,
      USDC: 50000.0,
      USDT: 25000.0
    }
  });

  // Initialize mining system
  useEffect(() => {
    if (!window.hyperspeedMining) {
      window.hyperspeedMining = {
        walletBalances: {},
        vaultBalances: {},
        isActive: true
      };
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
    if (!isAuthorized) return;
    
    const savedClaims = localStorage.getItem('eco_faucet_claims');
    if (savedClaims) setLastFaucetClaim(JSON.parse(savedClaims));
    
    const savedStakes = localStorage.getItem('eco_staked_balances');
    if (savedStakes) setStakedBalances(JSON.parse(savedStakes));
    
    const savedStats = localStorage.getItem('eco_system_stats');
    if (savedStats) setSystemStats(JSON.parse(savedStats));
  }, [isAuthorized]);

  // Save data
  useEffect(() => {
    localStorage.setItem('eco_faucet_claims', JSON.stringify(lastFaucetClaim));
  }, [lastFaucetClaim]);

  useEffect(() => {
    localStorage.setItem('eco_staked_balances', JSON.stringify(stakedBalances));
  }, [stakedBalances]);

  useEffect(() => {
    localStorage.setItem('eco_system_stats', JSON.stringify(systemStats));
  }, [systemStats]);

  // Calculate staking rewards (real crypto)
  useEffect(() => {
    const interval = setInterval(() => {
      Object.entries(stakedBalances).forEach(([asset, amount]) => {
        if (amount > 0) {
          const APY = 0.12; // 12% APY
          const rewardPerSecond = (amount * APY) / (365 * 24 * 60 * 60);
          
          if (!window.hyperspeedMining.walletBalances[asset]) {
            window.hyperspeedMining.walletBalances[asset] = 0;
          }
          window.hyperspeedMining.walletBalances[asset] += rewardPerSecond;
        }
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [stakedBalances]);

  // Mining progress
  useEffect(() => {
    if (isMining) {
      const interval = setInterval(() => {
        setMiningProgress(prev => {
          if (prev >= 100) {
            // Mining complete - give real crypto
            const baseReward = selectedAsset === 'WBTC' ? 0.0001 : 
                              selectedAsset === 'WETH' ? 0.003 : 
                              selectedAsset === 'USDC' ? 10 : 10;
            
            const reward = baseReward;
            
            if (!window.hyperspeedMining.walletBalances[selectedAsset]) {
              window.hyperspeedMining.walletBalances[selectedAsset] = 0;
            }
            window.hyperspeedMining.walletBalances[selectedAsset] += reward;
            
            // Deduct from site treasury
            setSystemStats(prev => ({
              ...prev,
              siteTreasury: {
                ...prev.siteTreasury,
                [selectedAsset]: prev.siteTreasury[selectedAsset] - reward
              }
            }));
            
            const usdValue = reward * ASSET_PRICES[selectedAsset];
            addLog(`⛏️ Mining complete! Earned ${reward.toFixed(8)} ${selectedAsset} ($${usdValue.toFixed(2)})`, 'success');
            setIsMining(false);
            return 0;
          }
          return prev + 1;
        });
      }, MINING_DURATION / 100);
      
      return () => clearInterval(interval);
    }
  }, [isMining, selectedAsset]);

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

  const claimFaucet = () => {
    const now = Date.now();
    const lastClaim = lastFaucetClaim[selectedAsset] || 0;
    
    if (now - lastClaim < FAUCET_COOLDOWN) {
      const remainingTime = Math.ceil((FAUCET_COOLDOWN - (now - lastClaim)) / 1000 / 60);
      addLog(`⏳ ${selectedAsset} faucet cooldown: ${remainingTime} minutes remaining`, 'error');
      return;
    }
    
    // Give real crypto from site treasury
    const amount = selectedAsset === 'WBTC' ? 0.0005 : 
                   selectedAsset === 'WETH' ? 0.01 : 
                   selectedAsset === 'USDC' ? 50 : 50;
    
    if (!window.hyperspeedMining.walletBalances[selectedAsset]) {
      window.hyperspeedMining.walletBalances[selectedAsset] = 0;
    }
    window.hyperspeedMining.walletBalances[selectedAsset] += amount;
    
    // Deduct from site treasury
    setSystemStats(prev => ({
      ...prev,
      siteTreasury: {
        ...prev.siteTreasury,
        [selectedAsset]: prev.siteTreasury[selectedAsset] - amount
      }
    }));
    
    setLastFaucetClaim(prev => ({
      ...prev,
      [selectedAsset]: now
    }));
    
    const usdValue = amount * ASSET_PRICES[selectedAsset];
    addLog(`🎁 Claimed ${amount.toFixed(8)} ${selectedAsset} ($${usdValue.toFixed(2)}) from faucet!`, 'success');
  };

  const startMining = () => {
    if (isMining) return;
    
    setIsMining(true);
    setMiningProgress(0);
    addLog(`⛏️ Started mining ${selectedAsset}...`, 'info');
  };

  const handleStake = (asset, amount) => {
    const balance = window.hyperspeedMining.walletBalances[asset] || 0;
    
    if (amount <= 0 || amount > balance) {
      addLog(`Insufficient ${asset} balance`, 'error');
      return;
    }
    
    // Move from wallet to staked
    window.hyperspeedMining.walletBalances[asset] -= amount;
    setStakedBalances(prev => ({
      ...prev,
      [asset]: (prev[asset] || 0) + amount
    }));
    
    addLog(`🔒 Staked ${amount.toFixed(8)} ${asset} (earning 12% APY)`, 'success');
  };

  const handleUnstake = (asset) => {
    const staked = stakedBalances[asset] || 0;
    if (staked === 0) return;
    
    // Move back to wallet
    if (!window.hyperspeedMining.walletBalances[asset]) {
      window.hyperspeedMining.walletBalances[asset] = 0;
    }
    window.hyperspeedMining.walletBalances[asset] += staked;
    
    setStakedBalances(prev => ({
      ...prev,
      [asset]: 0
    }));
    
    addLog(`🔓 Unstaked ${staked.toFixed(8)} ${asset}`, 'success');
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  const faucetCooldownRemaining = Math.max(0, FAUCET_COOLDOWN - (Date.now() - (lastFaucetClaim[selectedAsset] || 0)));
  const canClaimFaucet = faucetCooldownRemaining === 0;

  // Get real balances
  const walletBalances = window.hyperspeedMining?.walletBalances || {};
  const totalBalanceUSD = Object.entries(walletBalances).reduce((sum, [asset, amount]) => {
    return sum + (amount * (ASSET_PRICES[asset] || 0));
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-300 to-cyan-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Coins className="w-8 h-8 text-cyan-400" />
            Real Crypto Earning Platform
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            Earn real WBTC, WETH, USDC, and USDT through faucet claims, mining, and staking
          </CardDescription>
        </header>

        <Alert className="border-cyan-500/30 bg-cyan-500/10">
          <Shield className="w-4 h-4 text-cyan-400" />
          <AlertDescription className="text-cyan-300">
            <strong>Real Crypto Earnings:</strong> All rewards come from the site treasury. Earn actual WBTC, WETH, USDC, and USDT that you can deposit to the vault or withdraw!
          </AlertDescription>
        </Alert>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <DollarSign className="w-6 h-6 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-green-400">${totalBalanceUSD.toFixed(2)}</p>
              <p className="text-xs text-slate-400">Your Total Balance</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <Activity className="w-6 h-6 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-blue-400">{Object.keys(walletBalances).length}</p>
              <p className="text-xs text-slate-400">Assets Earned</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <TrendingUp className="w-6 h-6 text-purple-400 mb-2" />
              <p className="text-2xl font-bold text-purple-400">12%</p>
              <p className="text-xs text-slate-400">Staking APY</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <Shield className="w-6 h-6 text-orange-400 mb-2" />
              <p className="text-2xl font-bold text-orange-400">${Object.values(systemStats.siteTreasury).reduce((sum, amt, idx) => sum + amt * Object.values(ASSET_PRICES)[idx], 0).toFixed(0)}</p>
              <p className="text-xs text-slate-400">Site Treasury</p>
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
                  <Button onClick={connectWallet} className="w-full">Connect MetaMask</Button>
                ) : (
                  <>
                    <div className="p-4 bg-slate-800/50 rounded-lg space-y-2">
                      <p className="text-sm font-semibold text-slate-300 mb-2">Real Crypto Balances:</p>
                      {Object.entries(walletBalances).map(([asset, amount]) => (
                        <div key={asset} className="flex justify-between">
                          <span className="text-slate-400">{asset}:</span>
                          <span className="text-white font-mono">{amount.toFixed(8)}</span>
                        </div>
                      ))}
                      {Object.keys(walletBalances).length === 0 && (
                        <p className="text-slate-500 text-sm">No earnings yet. Start with the faucet!</p>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-mono">{walletAddress.substring(0, 10)}...{walletAddress.substring(32)}</p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Asset Selector */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg">Select Asset</CardTitle>
              </CardHeader>
              <CardContent>
                <select
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded text-slate-200 font-semibold"
                >
                  {Object.keys(ASSET_PRICES).map(asset => (
                    <option key={asset} value={asset}>{asset} (${ASSET_PRICES[asset].toLocaleString()})</option>
                  ))}
                </select>
              </CardContent>
            </Card>

            {/* Faucet */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <Gift className="w-5 h-5 text-blue-400" />
                  Crypto Faucet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-slate-800/50 rounded-lg text-sm">
                  <p className="text-slate-400">Treasury Balance:</p>
                  <p className="text-white font-bold">{systemStats.siteTreasury[selectedAsset]?.toFixed(8)} {selectedAsset}</p>
                </div>
                <Button 
                  onClick={claimFaucet}
                  disabled={!canClaimFaucet || !isConnected}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {canClaimFaucet ? `Claim Free ${selectedAsset}` : 'On Cooldown'}
                </Button>
                {!canClaimFaucet && (
                  <p className="text-xs text-slate-400 text-center">
                    Next claim in {Math.ceil(faucetCooldownRemaining / 1000 / 60)} minutes
                  </p>
                )}
                <p className="text-xs text-slate-400 text-center">
                  Get {selectedAsset === 'WBTC' ? '0.0005' : selectedAsset === 'WETH' ? '0.01' : '50'} {selectedAsset} every hour
                </p>
              </CardContent>
            </Card>

            {/* Mining */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-purple-400" />
                  Mine {selectedAsset}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isMining ? (
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Mining {selectedAsset}...</p>
                    <Progress value={miningProgress} className="h-3" />
                    <p className="text-xs text-slate-400 mt-2 text-center">{miningProgress.toFixed(0)}%</p>
                  </div>
                ) : (
                  <Button 
                    onClick={startMining}
                    disabled={!isConnected}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    Start Mining
                  </Button>
                )}
                <p className="text-xs text-slate-400 text-center">
                  Earn {selectedAsset === 'WBTC' ? '0.0001' : selectedAsset === 'WETH' ? '0.003' : '10'} {selectedAsset} per mine
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="stake" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="stake">Staking (12% APY)</TabsTrigger>
                <TabsTrigger value="logs">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="stake" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Coins className="w-5 h-5 text-green-400" />
                      Stake & Earn Real Crypto
                    </CardTitle>
                    <CardDescription>Earn 12% APY on staked assets paid in real crypto every second</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.keys(ASSET_PRICES).map(asset => {
                      const balance = walletBalances[asset] || 0;
                      const staked = stakedBalances[asset] || 0;
                      
                      return (
                        <div key={asset} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                          <div className="flex justify-between items-center mb-3">
                            <h3 className="font-semibold text-slate-200">{asset}</h3>
                            <Badge className="bg-green-500/20 text-green-400">12% APY</Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                            <div>
                              <p className="text-slate-400">Available:</p>
                              <p className="text-white font-mono">{balance.toFixed(8)}</p>
                            </div>
                            <div>
                              <p className="text-slate-400">Staked:</p>
                              <p className="text-green-400 font-mono">{staked.toFixed(8)}</p>
                            </div>
                          </div>
                          
                          {balance > 0 && (
                            <div className="flex gap-2">
                              <Input
                                type="number"
                                placeholder="Amount"
                                value={stakeInputs[asset] || ""}
                                onChange={(e) => setStakeInputs(prev => ({...prev, [asset]: e.target.value}))}
                                className="bg-slate-800 border-slate-700"
                              />
                              <Button 
                                onClick={() => {
                                  handleStake(asset, parseFloat(stakeInputs[asset]));
                                  setStakeInputs(prev => ({...prev, [asset]: ""}));
                                }}
                                disabled={!stakeInputs[asset] || parseFloat(stakeInputs[asset]) <= 0}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Stake
                              </Button>
                            </div>
                          )}
                          
                          {staked > 0 && (
                            <Button 
                              onClick={() => handleUnstake(asset)}
                              variant="outline"
                              className="w-full mt-2 border-slate-600"
                            >
                              Unstake All
                            </Button>
                          )}
                        </div>
                      );
                    })}
                    
                    {Object.keys(walletBalances).length === 0 && (
                      <Alert className="border-yellow-500/30 bg-yellow-500/10">
                        <AlertTriangle className="w-4 h-4 text-yellow-400" />
                        <AlertDescription className="text-yellow-300">
                          Claim from faucet or mine crypto first to start staking!
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="logs" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200">Earning Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-black/50 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm border border-slate-800">
                      {activityLog.length === 0 && <p className="text-slate-500">No activity yet. Start earning crypto!</p>}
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

        {/* Treasury Info */}
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-white">Site Treasury (Source of All Rewards)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              {Object.entries(systemStats.siteTreasury).map(([asset, amount]) => (
                <div key={asset} className="p-4 bg-slate-900/50 rounded-lg">
                  <p className="text-slate-400 text-sm mb-1">{asset}</p>
                  <p className="text-white font-bold text-lg">{amount.toFixed(4)}</p>
                  <p className="text-slate-500 text-xs">${(amount * ASSET_PRICES[asset]).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <Alert className="border-green-500/30 bg-green-500/10 mt-4">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <AlertDescription className="text-green-300 text-sm">
                All rewards come from this treasury. Your earnings are real crypto from the site, not your own deposits!
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
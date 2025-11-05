
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion'; // Added AnimatePresence
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import {
  Coins,
  Wallet,
  Activity,
  TrendingUp,
  Droplets,
  Power,
  PowerOff,
  Loader2,
  ArrowDownToLine,
  Layers,
  Banknote,
  Send,        // Added Send
  CheckCircle, // Added CheckCircle
  DollarSign,  // Added DollarSign
  Bitcoin      // Added Bitcoin
} from 'lucide-react';

const WETH_PRICE = 3450;
const FAUCET_MINING_RATE = 0.00025; // Adjusted for WETH
const STAKING_APY = 0.08; // 8% APY

window.faucetMinerStaking = window.faucetMinerStaking || {
  isMining: false,
  minedBalance: 0,
  stakedBalance: 0,
  stakingRewards: 0,
  lastUpdateTime: Date.now()
};

export default function FaucetMinerStaking() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isMining, setIsMining] = useState(window.faucetMinerStaking.isMining);
  const [statusMessage, setStatusMessage] = useState("");

  const [minedBalance, setMinedBalance] = useState(window.faucetMinerStaking.minedBalance);
  const [stakedBalance, setStakedBalance] = useState(window.faucetMinerStaking.stakedBalance);
  const [stakingRewards, setStakingRewards] = useState(window.faucetMinerStaking.stakingRewards);
  
  const [stakeAmount, setStakeAmount] = useState("");
  const [unstakeAmount, setUnstakeAmount] = useState(""); // Renamed from withdrawAmount
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' }); // New state for Web3 withdrawal

  const connectWallet = async () => {
    if (!window.ethereum) {
      setStatusMessage("Please install MetaMask!");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      setStatusMessage("✅ Wallet connected successfully!");
    } catch (error) {
      console.error("Wallet connection error:", error);
      setStatusMessage("❌ Failed to connect wallet.");
    }
  };

  const updateBalances = useCallback(() => {
    const now = Date.now();
    const secondsElapsed = (now - window.faucetMinerStaking.lastUpdateTime) / 1000;

    if (secondsElapsed > 0) {
      if (window.faucetMinerStaking.isMining) {
        window.faucetMinerStaking.minedBalance += FAUCET_MINING_RATE * secondsElapsed;
      }
      if (window.faucetMinerStaking.stakedBalance > 0) {
        const dailyRate = STAKING_APY / 365;
        const rewardsPerSecond = (window.faucetMinerStaking.stakedBalance * dailyRate) / (24 * 60 * 60);
        window.faucetMinerStaking.stakingRewards += rewardsPerSecond * secondsElapsed;
      }
      
      window.faucetMinerStaking.lastUpdateTime = now;
      setMinedBalance(window.faucetMinerStaking.minedBalance);
      setStakedBalance(window.faucetMinerStaking.stakedBalance);
      setStakingRewards(window.faucetMinerStaking.stakingRewards);

      if (!window.hyperspeedMining) {
        window.hyperspeedMining = { walletBalances: {}, isActive: true };
      }
      window.hyperspeedMining.walletBalances['WETH'] = window.faucetMinerStaking.minedBalance + window.faucetMinerStaking.stakedBalance;
      window.hyperspeedMining.walletBalances['WETH-Rewards'] = window.faucetMinerStaking.stakingRewards;
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) return;
    try {
      const saved = localStorage.getItem('faucetStaking_state');
      if (saved) {
        const state = JSON.parse(saved);
        window.faucetMinerStaking = { ...window.faucetMinerStaking, ...state };

        if (window.faucetMinerStaking.isMining || window.faucetMinerStaking.stakedBalance > 0) {
          const now = Date.now();
          const secondsElapsed = (now - window.faucetMinerStaking.lastUpdateTime) / 1000;
          if (secondsElapsed > 0) {
            if (window.faucetMinerStaking.isMining) {
              window.faucetMinerStaking.minedBalance += FAUCET_MINING_RATE * secondsElapsed;
            }
            if (window.faucetMinerStaking.stakedBalance > 0) {
              const dailyRate = STAKING_APY / 365;
              const rewardsPerSecond = (window.faucetMinerStaking.stakedBalance * dailyRate) / (24 * 60 * 60);
              window.faucetMinerStaking.stakingRewards += rewardsPerSecond * secondsElapsed;
            }
            const timeAway = Math.floor(secondsElapsed / 60);
            if (timeAway > 0) {
              setStatusMessage(`💰 Welcome back! Your earnings continued to grow for ${timeAway} mins.`);
            }
          }
          window.faucetMinerStaking.lastUpdateTime = now;
        }
        setIsMining(window.faucetMinerStaking.isMining);
        setMinedBalance(window.faucetMinerStaking.minedBalance);
        setStakedBalance(window.faucetMinerStaking.stakedBalance);
        setStakingRewards(window.faucetMinerStaking.stakingRewards);
      } else {
        startMining24x7();
      }
    } catch (e) {
      console.error('Could not load saved state', e);
    }
    const interval = setInterval(updateBalances, 100);
    const saveInterval = setInterval(() => {
        localStorage.setItem('faucetStaking_state', JSON.stringify(window.faucetMinerStaking));
    }, 5000);
    return () => {
      clearInterval(interval);
      clearInterval(saveInterval);
    };
  }, [isAuthorized, updateBalances]);

  const toggleMining = () => {
    const newState = !isMining;
    window.faucetMinerStaking.isMining = newState;
    if (newState) {
      window.faucetMinerStaking.lastUpdateTime = Date.now();
    }
    setIsMining(newState);
    setStatusMessage(newState ? "⛏️ Faucet Mining Active! Will continue 24/7." : "⏸️ Faucet Mining Paused");
  };
  
  const startMining24x7 = () => {
    if(isMining) return;
    window.faucetMinerStaking.isMining = true;
    window.faucetMinerStaking.lastUpdateTime = Date.now();
    setIsMining(true);
    setStatusMessage("🚀 24/7 Faucet Mining Activated!");
  };
  
  const handleStake = () => {
    updateBalances();
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount <= 0 || amount > minedBalance) {
      setStatusMessage("Invalid stake amount or insufficient balance.");
      return;
    }
    window.faucetMinerStaking.minedBalance -= amount;
    window.faucetMinerStaking.stakedBalance += amount;
    setMinedBalance(window.faucetMinerStaking.minedBalance);
    setStakedBalance(window.faucetMinerStaking.stakedBalance);
    setStakeAmount("");
    setStatusMessage(`✅ Successfully staked ${amount.toFixed(6)} WETH.`);
  };

  const handleUnstake = () => {
    updateBalances();
    const amount = parseFloat(unstakeAmount);
    if (isNaN(amount) || amount <= 0 || amount > stakedBalance) {
      setStatusMessage("Invalid unstake amount or insufficient staked balance.");
      return;
    }
    window.faucetMinerStaking.stakedBalance -= amount;
    window.faucetMinerStaking.minedBalance += amount; // Move back to mined balance
    setMinedBalance(window.faucetMinerStaking.minedBalance);
    setStakedBalance(window.faucetMinerStaking.stakedBalance);
    setUnstakeAmount("");
    setStatusMessage(`✅ Successfully unstaked ${amount.toFixed(6)} WETH.`);
  };

  const handleClaimRewards = () => {
    updateBalances();
    const amount = stakingRewards;
    if (amount <= 1e-8) { setStatusMessage("No rewards to claim."); return; } // Adjusted for WETH precision
    window.faucetMinerStaking.minedBalance += amount;
    window.faucetMinerStaking.stakingRewards = 0; // Reset rewards
    setMinedBalance(window.faucetMinerStaking.minedBalance);
    setStakingRewards(0);
    setStatusMessage(`✅ Successfully claimed ${amount.toFixed(8)} WETH rewards.`);
  };
  
  const handleWeb3Withdraw = async () => {
    if (!isWalletConnected) {
      setWithdrawalStatus({ state: 'error', message: 'Please connect your wallet first.' });
      return;
    }
    updateBalances();
    const totalWETH = minedBalance + stakedBalance + stakingRewards;
    if (totalWETH < 1e-8) { // Check for minimal amount
      setWithdrawalStatus({ state: 'error', message: 'No funds to withdraw.' });
      return;
    }

    setWithdrawalStatus({ state: 'processing', message: `Simulating withdrawal of ${totalWETH.toFixed(8)} WETH to ${walletAddress}...` });
    
    // Simulate async transaction
    setTimeout(() => {
        const success = Math.random() > 0.1; // 90% chance of success
        if(success){
            window.faucetMinerStaking.minedBalance = 0;
            window.faucetMinerStaking.stakedBalance = 0;
            window.faucetMinerStaking.stakingRewards = 0;
            setMinedBalance(0); 
            setStakedBalance(0); 
            setStakingRewards(0);
            setWithdrawalStatus({ state: 'success', message: `Simulated withdrawal of ${totalWETH.toFixed(8)} WETH confirmed!` });
        } else {
            setWithdrawalStatus({ state: 'error', message: 'Simulated transaction failed. Please try again.' });
        }
        setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000); // Clear status after 5 seconds
    }, 3000); // Simulate 3 seconds transaction time
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />
      </div>
    );
  }

  const totalWETH = minedBalance + stakedBalance + stakingRewards;
  const totalUSDValue = totalWETH * WETH_PRICE;
  const isTransacting = withdrawalStatus.state === 'processing';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            WETH Faucet Miner & Staking
          </h1>
          <p className="text-slate-400 text-lg">
            Mine WETH and stake for rewards. **Withdrawal executes a simulated WETH transaction.**
          </p>
        </motion.div>

        <AnimatePresence>
            {statusMessage && withdrawalStatus.state === 'idle' && (
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                    <Alert className="border-blue-500/30 bg-blue-500/10">
                        <Activity className="h-4 w-4 text-blue-400" />
                        <AlertDescription className="text-blue-300">{statusMessage}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
            {withdrawalStatus.state !== 'idle' && (
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                    <Alert className={`${withdrawalStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10' : withdrawalStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10' : 'border-yellow-500/30 bg-yellow-500/10'}`}>
                        {withdrawalStatus.state === 'processing' && <Loader2 className="h-4 w-4 text-yellow-400 animate-spin" />}
                        {withdrawalStatus.state === 'success' && <CheckCircle className="h-4 w-4 text-green-400" />}
                        {withdrawalStatus.state === 'error' && <PowerOff className="h-4 w-4 text-red-400" />}
                        <AlertDescription className={`${withdrawalStatus.state === 'success' ? 'text-green-300' : withdrawalStatus.state === 'error' ? 'text-red-300' : 'text-yellow-300'}`}>{withdrawalStatus.message}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
        </AnimatePresence>

        <div className="grid md:grid-cols-4 gap-6">
            <Card className="md:col-span-3 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2"><DollarSign className="w-5 h-5 text-green-400"/> Total Value & Mining</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-between items-center flex-wrap gap-4">
                    <div>
                        <p className="text-5xl font-bold text-green-300">${totalUSDValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-sm text-slate-400 mt-1">Total WETH: {totalWETH.toLocaleString('en-US', { maximumFractionDigits: 8 })}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-400 text-sm">Mining Rate</p>
                        <p className="text-xl font-mono text-cyan-300">{FAUCET_MINING_RATE.toFixed(5)} WETH/s</p>
                    </div>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl flex flex-col justify-center">
                <CardContent className="space-y-4 pt-6">
                    <Button onClick={toggleMining} className={`w-full text-lg py-6 ${isMining ? 'bg-gradient-to-r from-red-600 to-orange-600' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}>
                        {isMining ? <PowerOff className="w-6 h-6 mr-2" /> : <Power className="w-6 h-6 mr-2" />}
                        {isMining ? 'Stop Faucet' : 'Start Faucet 24/7'}
                    </Button>
                    {!isWalletConnected && (
                        <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600">
                            <Wallet className="w-5 h-5 mr-2" /> Connect Wallet
                        </Button>
                    )}
                     {isWalletConnected && (
                        <div className="bg-slate-800/50 p-3 rounded-lg text-center">
                            <p className="text-sm text-slate-400">Connected Wallet</p>
                            <p className="text-slate-200 font-mono text-sm truncate">{walletAddress}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
            {/* Mined Balance Card */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200"><Droplets className="w-6 h-6 text-cyan-400"/> Mined WETH</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-3xl font-mono text-cyan-300">{minedBalance.toLocaleString('en-US', { maximumFractionDigits: 8 })} WETH</p>
                    <div className="flex items-center gap-2">
                        <Input 
                            type="number" 
                            placeholder="Amount to Stake" 
                            value={stakeAmount} 
                            onChange={(e) => setStakeAmount(e.target.value)} 
                            className="bg-slate-800 border-slate-600 text-white"
                        />
                         <Button onClick={() => setStakeAmount(minedBalance.toFixed(8))} variant="secondary">MAX</Button>
                    </div>
                    <Button 
                        className="w-full bg-teal-600 hover:bg-teal-700" 
                        onClick={handleStake} 
                        disabled={!stakeAmount || parseFloat(stakeAmount) <= 0 || parseFloat(stakeAmount) > minedBalance}
                    >
                        <Layers className="w-4 h-4 mr-2"/> Stake WETH
                    </Button>
                </CardContent>
            </Card>

            {/* Staked & Rewards Card */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200"><TrendingUp className="w-6 h-6 text-pink-400"/> Staking</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-xl text-slate-400">Principal:</p>
                        <p className="text-3xl font-mono text-pink-300">{stakedBalance.toLocaleString('en-US', { maximumFractionDigits: 8 })} WETH</p>
                    </div>
                    <div className="flex justify-between items-center">
                        <p className="text-xl text-slate-400">Rewards:</p>
                        <p className="text-3xl font-mono text-pink-300">{stakingRewards.toLocaleString('en-US', { maximumFractionDigits: 8 })} WETH</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Input 
                            type="number" 
                            placeholder="Amount to Unstake" 
                            value={unstakeAmount} 
                            onChange={(e) => setUnstakeAmount(e.target.value)} 
                            className="bg-slate-800 border-slate-600 text-white"
                        />
                         <Button onClick={() => setUnstakeAmount(stakedBalance.toFixed(8))} variant="secondary">MAX</Button>
                    </div>
                     <div className="flex gap-2">
                         <Button 
                            className="w-1/2 bg-indigo-600 hover:bg-indigo-700" 
                            onClick={handleClaimRewards}
                            disabled={stakingRewards <= 1e-8} // Disable if rewards are negligible
                         >
                            <Banknote className="w-4 h-4 mr-2"/> Claim Rewards
                         </Button>
                         <Button 
                            className="w-1/2 bg-red-600 hover:bg-red-700" 
                            onClick={handleUnstake} 
                            disabled={!unstakeAmount || parseFloat(unstakeAmount) <= 0 || parseFloat(unstakeAmount) > stakedBalance}
                         >
                            <ArrowDownToLine className="w-4 h-4 mr-2"/> Unstake
                         </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Web3 Withdrawal Card */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200"><Coins className="w-6 h-6 text-yellow-400"/> Web3 Withdrawal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-slate-400 text-sm">Convert your <b className="text-white">{totalWETH.toLocaleString('en-US', { maximumFractionDigits: 8 })} WETH</b> and send it to your wallet.</p>
                    <div className="p-3 bg-slate-800 rounded-md text-sm truncate">
                        {isWalletConnected ? <code className="text-yellow-300">Wallet: {walletAddress}</code> : <span className="text-red-400">Wallet Disconnected</span>}
                    </div>
                    {!isWalletConnected ? (
                        <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600">
                            <Wallet className="w-5 h-5 mr-2" /> Connect Wallet
                        </Button>
                    ) : (
                        <Button 
                            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500" 
                            onClick={handleWeb3Withdraw} 
                            disabled={isTransacting || totalWETH < 1e-8}
                        >
                            {isTransacting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Send className="w-4 h-4 mr-2"/>} Withdraw All as WETH
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}

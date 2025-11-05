
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import {
  Cpu, // Kept for representing processing/mining for WBTC
  Wallet,
  Activity,
  DollarSign,
  Zap,
  Power,
  PowerOff,
  Loader2,
  ArrowDownToLine,
  Gauge // Added for Hashrate display
} from 'lucide-react';

const WBTC_PRICE = 98500; // Price per WBTC
const MINING_DIFFICULTY = 1e7; // Higher number = harder to mine (e.g., 10 million)
const AVG_BLOCK_TIME_MS = 10000; // Average time to find a block in milliseconds (10 seconds)

window.powMining = window.powMining || {
  isMining: false,
  balance: 0,
  lastUpdateTime: Date.now()
};

export default function MiningEmissionProof() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isMining, setIsMining] = useState(window.powMining.isMining);
  const [statusMessage, setStatusMessage] = useState("");

  const [balance, setBalance] = useState(window.powMining.balance);

  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [currentHashrate, setCurrentHashrate] = useState(0); // New state for hashrate

  // Ref to hold the mining timeout so it can be cleared
  const miningTimeoutRef = useRef(null);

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

  const startMining = useCallback(() => {
    if (isMining) return; // Prevent starting if already mining

    setIsMining(true);
    setStatusMessage('🚀 Mining process initiated...');
    window.powMining.isMining = true; // Update global state
    window.powMining.lastUpdateTime = Date.now(); // Reset last update time

    // Simulate hashrate (random between 100 MH/s and 500 MH/s)
    const hashrate = (Math.random() * 400 + 100);
    setCurrentHashrate(hashrate);

    const mineBlock = () => {
      // Clear any previous timeout before setting a new one
      if (miningTimeoutRef.current) {
        clearTimeout(miningTimeoutRef.current);
      }

      // Simulate finding a block
      // Reward is inversely proportional to difficulty, adjusted by a random factor
      // Max(0.000001) to ensure a minimum reward
      const newReward = Math.max(0.000001, (Math.random() * 5 + 1) / MINING_DIFFICULTY);
      const newBalance = (window.powMining.balance || 0) + newReward;
      window.powMining.balance = newBalance;

      setBalance(newBalance);
      setStatusMessage(`✅ Block found! Reward: +${newReward.toFixed(8)} WBTC`);

      // Update global mining state for dashboard
      if (!window.hyperspeedMining) {
        window.hyperspeedMining = { walletBalances: {}, isActive: true };
      }
      window.hyperspeedMining.walletBalances['WBTC'] = newBalance; // Key changed to 'WBTC'

      // Schedule the next block based on AVG_BLOCK_TIME_MS with some randomness
      const nextBlockTime = AVG_BLOCK_TIME_MS - (AVG_BLOCK_TIME_MS * 0.2) + (Math.random() * AVG_BLOCK_TIME_MS * 0.4); // +/- 20%
      miningTimeoutRef.current = setTimeout(mineBlock, nextBlockTime);
    };

    mineBlock(); // Start the first block mining
  }, [isMining]); // Dependency: isMining state

  const stopMining = useCallback(() => {
    if (!isMining) return; // Prevent stopping if already stopped

    setIsMining(false);
    setStatusMessage("⏸️ WBTC Mining Paused.");
    window.powMining.isMining = false; // Update global state
    setCurrentHashrate(0); // Reset hashrate

    if (miningTimeoutRef.current) {
      clearTimeout(miningTimeoutRef.current);
      miningTimeoutRef.current = null;
    }
  }, [isMining]); // Dependency: isMining state

  useEffect(() => {
    if (!isAuthorized) return;

    try {
      const saved = localStorage.getItem('powMining_state'); // Changed localStorage key
      if (saved) {
        const state = JSON.parse(saved);
        window.powMining = { ...window.powMining, ...state }; // Update global state from saved

        // If mining was active when last closed, calculate earnings while away
        if (window.powMining.isMining) {
          const now = Date.now();
          const secondsElapsed = (now - window.powMining.lastUpdateTime) / 1000;
          // Simulate some blocks found while away, roughly proportional to time
          const estimatedBlocks = secondsElapsed / (AVG_BLOCK_TIME_MS / 1000);
          let offlineReward = 0;
          for (let i = 0; i < estimatedBlocks; i++) {
              offlineReward += Math.max(0.000001, (Math.random() * 5 + 1) / MINING_DIFFICULTY);
          }
          window.powMining.balance += offlineReward;
          if (offlineReward > 0) {
            setStatusMessage(`💰 Welcome back! Estimated +${offlineReward.toFixed(8)} WBTC mined while you were away.`);
          }
          window.powMining.lastUpdateTime = now; // Update timestamp
        }

        setIsMining(window.powMining.isMining);
        setBalance(window.powMining.balance);

        // If mining was active, immediately restart the simulation
        if (window.powMining.isMining) {
          startMining();
        } else {
            setCurrentHashrate(0); // Ensure hashrate is 0 if not mining
        }

      } else {
        // If no saved state, start mining by default
        startMining();
      }
    } catch (e) {
      console.error('Could not load saved state', e);
      // Fallback: if load fails, try to start mining
      startMining();
    }

    // Interval for saving state to localStorage
    const saveInterval = setInterval(() => {
      localStorage.setItem('powMining_state', JSON.stringify(window.powMining)); // Changed localStorage key
    }, 5000);

    return () => {
      clearInterval(saveInterval);
      // Ensure any running mining timeout is cleared on component unmount
      if (miningTimeoutRef.current) {
        clearTimeout(miningTimeoutRef.current);
      }
    };
  }, [isAuthorized, startMining]); // Depend on startMining to ensure it's up-to-date

  const toggleMining = () => {
    if (isMining) {
      stopMining();
    } else {
      startMining();
    }
  };

  const handleWithdraw = () => {
    if (!isWalletConnected) {
      setStatusMessage("Please connect your wallet first to withdraw.");
      return;
    }
    if (balance <= 0) {
      setStatusMessage('No WBTC balance to withdraw.');
      return;
    }

    setIsWithdrawing(true);
    setStatusMessage(`Simulating withdrawal of ${balance.toFixed(8)} WBTC...`);

    setTimeout(() => {
      // Simulate success
      setBalance(0);
      window.powMining.balance = 0; // Reset global balance
      if (window.hyperspeedMining) {
          window.hyperspeedMining.walletBalances['WBTC'] = 0; // Update hyperspeedMining balance
      }
      setIsWithdrawing(false);
      setStatusMessage(`✅ Withdrawal successful! ${balance.toFixed(8)} WBTC sent to your connected wallet.`);
    }, 2500); // Simulate network delay
  };

  const totalUSDValue = balance * WBTC_PRICE;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent mb-2">
            WBTC Mining Emission (PoW)
          </h1>
          <p className="text-slate-400 text-lg">
            A simplified Proof-of-Work mining simulation for WBTC rewards.
          </p>
        </motion.div>

        <AnimatePresence>
          {statusMessage && (
            <motion.div
              key="status-alert"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Alert className="border-blue-500/30 bg-blue-500/10">
                <Activity className="h-4 w-4 text-blue-400" />
                <AlertDescription className="text-blue-300">{statusMessage}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="lg:col-span-2 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <DollarSign className="w-6 h-6 text-green-400"/> Total Mined Value
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-5xl font-bold text-green-400">${totalUSDValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    <p className="text-lg text-slate-400 font-mono">{balance.toFixed(8)} WBTC</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Gauge className="w-6 h-6 text-yellow-400"/> Current Hashrate
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold text-yellow-400">{currentHashrate.toFixed(2)}</p>
                    <p className="text-lg text-slate-400 font-mono">MH/s</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Power className="w-5 h-5 text-green-400" /> Mining Controls
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Button onClick={toggleMining} className={`w-full text-lg py-6 ${isMining ? 'bg-gradient-to-r from-red-600 to-orange-600' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}>
                        {isMining ? <PowerOff className="w-6 h-6 mr-2" /> : <Zap className="w-6 h-6 mr-2" />}
                        {isMining ? 'Stop Mining' : 'Start 24/7 Mining'}
                    </Button>
                </CardContent>
            </Card>
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
             <Card className="lg:col-span-2 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Activity className="w-5 h-5 text-blue-400" /> Activity Log
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-slate-400 text-sm">Keep an eye on mining events and notifications here.</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Wallet className="w-6 h-6 text-cyan-400"/> Withdrawal
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <p className="text-sm text-slate-400">Withdraw your mined WBTC to your connected wallet.</p>
                   <div className="p-3 bg-slate-800 rounded-md text-sm truncate">
                       {isWalletConnected ? (
                           <p className="text-slate-200 font-mono text-sm truncate">{walletAddress}</p>
                       ) : (
                           <p className="text-slate-400">Wallet not connected</p>
                       )}
                   </div>
                    {isWalletConnected ? (
                         <Button
                            className="w-full bg-gradient-to-r from-green-600 to-teal-600"
                            onClick={handleWithdraw}
                            disabled={isWithdrawing || balance <= 0}
                        >
                            {isWithdrawing ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <ArrowDownToLine className="w-4 h-4 mr-2"/>}
                            Withdraw All WBTC ({balance.toFixed(8)})
                        </Button>
                    ) : (
                        <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600">
                            <Wallet className="w-5 h-5 mr-2" /> Connect Wallet
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

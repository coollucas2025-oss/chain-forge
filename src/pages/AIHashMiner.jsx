
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, Wallet, Bitcoin, Power, PowerOff, Loader2, ArrowDownToLine, Send, CheckCircle, Zap } from 'lucide-react';

// --- (START) NEW CONSTANTS ---
const WBTC_PRICE = 65000; // Example price for WBTC
const BASE_HASHRATE = 10e6; // 10 MH/s (MegaHashes per second)
// --- (END) NEW CONSTANTS ---

// Global state for mining simulation, accessible across the app
// This replaces the previous FAKE_BACKEND_STATE and related functions
if (typeof window.aiHashMiner === 'undefined') {
  window.aiHashMiner = {
    isMining: false,
    minedBalance: 0,
    aiLevel: 1, // Represents AI efficiency, higher level means better mining
    lastUpdateTime: Date.now(),
    // For hyperspeed mining integration
    hyperspeedMining: {
      walletBalances: {}, // Example: { 'WBTC': 0.123 }
      isActive: false,
    },
  };
}


export default function AIHashMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [minedBalance, setMinedBalance] = useState(window.aiHashMiner.minedBalance);
  const [isMining, setIsMining] = useState(window.aiHashMiner.isMining);
  const [aiLevel, setAiLevel] = useState(window.aiHashMiner.aiLevel);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' });
  const [statusMessage, setStatusMessage] = useState(''); // For notifications like "Block found!"

  // Reference for the mining interval
  const miningIntervalRef = useRef(null);

  // Derived state for current hashrate
  const currentHashrate = BASE_HASHRATE * Math.pow(aiLevel, 2);

  const updateBalance = useCallback(() => {
    const now = Date.now();
    const timeElapsed = (now - window.aiHashMiner.lastUpdateTime) / 1000; // in seconds

    if (window.aiHashMiner.isMining) {
      // Simulate mining operations
      // Hashrate represents the total hashes per second
      // More hashes = higher probability of finding a block
      // Simplistic model: every second, there's a chance to find a block
      // The chance scales with current hashrate.
      const blockChance = (currentHashrate / 1e10) * timeElapsed; // Adjusted probability for a block per interval

      if (Math.random() < blockChance) {
        const reward = 0.00000001 * aiLevel + Math.random() * (0.00000005 * aiLevel); // Small WBTC reward, scaled by AI level
        window.aiHashMiner.minedBalance += reward;
        setMinedBalance(window.aiHashMiner.minedBalance);
        setStatusMessage(`✅ Block found! Reward: +${reward.toFixed(8)} WBTC`);

        // Update global mining state for other pages (e.g., Hyperspeed mining)
        if (!window.hyperspeedMining) { // Ensure hyperspeedMining is initialized if it's the first time
          window.hyperspeedMining = { walletBalances: {}, isActive: true };
        }
        window.hyperspeedMining.walletBalances['WBTC'] = window.aiHashMiner.minedBalance; // This now directly updates hyperspeed mining balance
      }

      window.aiHashMiner.lastUpdateTime = now;
    }
  }, [aiLevel, currentHashrate]);

  // Effect for authorization, loading state, and initiating mining simulation
  useEffect(() => {
    if (!isAuthorized) return;

    // Load state from localStorage on mount
    try {
      const saved = localStorage.getItem('aiHashMinerState');
      if (saved) {
        const state = JSON.parse(saved);
        // Merge with current global state, prioritizing saved values
        window.aiHashMiner = { ...window.aiHashMiner, ...state };
        setMinedBalance(state.minedBalance || 0);
        setIsMining(state.isMining || false);
        setAiLevel(state.aiLevel || 1);
        // Ensure lastUpdateTime is updated to prevent huge initial block finds if page was closed for long
        window.aiHashMiner.lastUpdateTime = Date.now();
      }
    } catch (e) {
      console.error('Could not load saved state', e);
    }

    // Connect wallet on component mount
    connectWallet();

    // Start mining simulation loop
    miningIntervalRef.current = setInterval(() => {
      updateBalance();
      // Save state to localStorage every few seconds
      localStorage.setItem('aiHashMinerState', JSON.stringify({
        isMining: window.aiHashMiner.isMining,
        minedBalance: window.aiHashMiner.minedBalance,
        aiLevel: window.aiHashMiner.aiLevel,
      }));
    }, 1000); // Check and update every second

    // Cleanup interval on unmount
    return () => {
      if (miningIntervalRef.current) {
        clearInterval(miningIntervalRef.current);
      }
      // Save final state before unmount
      localStorage.setItem('aiHashMinerState', JSON.stringify({
        isMining: window.aiHashMiner.isMining,
        minedBalance: window.aiHashMiner.minedBalance,
        aiLevel: window.aiHashMiner.aiLevel,
      }));
    };
  }, [isAuthorized, updateBalance, connectWallet]);


  const connectWallet = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        setIsWalletConnected(true);
        setWalletAddress(accounts[0]);
      } else {
        setIsWalletConnected(false);
      }
    } catch (e) {
      console.error("Could not check wallet connection:", e);
      setIsWalletConnected(false);
    }
  }, []);

  const handleConnectWallet = async () => {
    if (!window.ethereum) {
      setWithdrawalStatus({ state: 'error', message: 'MetaMask is not installed!' });
      return;
    }
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      connectWallet();
    } catch (e) {
      console.error("Could not connect wallet:", e);
      setWithdrawalStatus({ state: 'error', message: 'Failed to connect wallet.' });
    }
  };

  const handleToggleMining = (shouldMine) => {
    window.aiHashMiner.isMining = shouldMine;
    setIsMining(shouldMine);
    if (!shouldMine) {
      setStatusMessage(''); // Clear block found message when stopping
    }
    // Update global hyperspeed mining state as well
    if (window.hyperspeedMining) {
      window.hyperspeedMining.isActive = shouldMine;
    }
  };

  const handleUpgradeAI = () => {
    setWithdrawalStatus({ state: 'processing', message: 'Upgrading AI model...' });
    setTimeout(() => {
      const newLevel = aiLevel + 1;
      window.aiHashMiner.aiLevel = newLevel;
      setAiLevel(newLevel);
      setWithdrawalStatus({ state: 'success', message: `AI upgraded to Level ${newLevel}! Hashrate significantly increased.` });
      setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 3000);
    }, 2000);
  };

  const handleWeb3Withdraw = async () => {
    const totalWBTC = minedBalance;
    if (totalWBTC < 1e-8) { // Minimum threshold for WBTC withdrawal
      setWithdrawalStatus({ state: 'error', message: 'No funds to withdraw.' });
      return;
    }

    setWithdrawalStatus({ state: 'processing', message: `Simulating withdrawal of ${totalWBTC.toFixed(8)} WBTC...` });
    setTimeout(() => {
      // Simulate success/failure
      const success = Math.random() > 0.1; // 90% chance of success
      if (success) {
        window.aiHashMiner.minedBalance = 0;
        setMinedBalance(0);
        setWithdrawalStatus({ state: 'success', message: `Simulated withdrawal of ${totalWBTC.toFixed(8)} WBTC confirmed!` });
        // Also clear hyperspeed mining balance
        if (window.hyperspeedMining) {
          window.hyperspeedMining.walletBalances['WBTC'] = 0;
        }
      } else {
        setWithdrawalStatus({ state: 'error', message: 'Simulated withdrawal failed. Please try again.' });
      }
      setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
    }, 3000); // Simulate network delay
  };

  const formatHashrate = (hashrate) => {
    if (hashrate >= 1e12) return `${(hashrate / 1e12).toFixed(2)} TH/s`;
    if (hashrate >= 1e9) return `${(hashrate / 1e9).toFixed(2)} GH/s`;
    if (hashrate >= 1e6) return `${(hashrate / 1e6).toFixed(2)} MH/s`;
    if (hashrate >= 1e3) return `${(hashrate / 1e3).toFixed(2)} KH/s`;
    return `${hashrate.toFixed(2)} H/s`;
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  const totalUSDValue = minedBalance * WBTC_PRICE;
  const isTransacting = withdrawalStatus.state !== 'idle' && withdrawalStatus.state !== 'success' && withdrawalStatus.state !== 'error';


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-black p-4 md:p-6 text-slate-100">
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent mb-2">
            AI Hash Miner (WBTC)
          </h1>
          <p className="text-slate-400 text-lg">
            Upgrade your AI to increase your hashrate and find more blocks.
          </p>
        </motion.div>
        <AnimatePresence>
          {(withdrawalStatus.message || statusMessage) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Alert className={
                withdrawalStatus.state === 'success' || statusMessage.startsWith('✅') ? 'border-green-500/30 bg-green-900/20 text-green-300' :
                  withdrawalStatus.state === 'error' ? 'border-red-500/30 bg-red-900/20 text-red-300' :
                    'border-blue-500/30 bg-blue-900/20 text-blue-300'
              }>
                {isTransacting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                <AlertDescription>{withdrawalStatus.message || statusMessage}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-200">
                <Bitcoin className="w-6 h-6 text-orange-400" /> Mined Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-mono text-orange-300">{minedBalance.toFixed(8)} WBTC</p>
              <p className="text-lg text-slate-400">~${totalUSDValue.toFixed(2)} USD</p>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-slate-200">
                <div className="flex items-center gap-2">
                  <Brain className="w-6 h-6 text-purple-400" /> AI Hashrate
                </div>
                <Badge variant="secondary" className="bg-gradient-to-r from-purple-400 to-pink-400 text-white shadow-md">
                  AI Level: {aiLevel}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xl font-medium text-slate-200">Current Hashrate:</span>
                <span className="text-2xl font-mono text-teal-300">{formatHashrate(currentHashrate)}</span>
              </div>
              <p className="text-sm text-slate-400">
                Your AI-powered rig processes data at {formatHashrate(currentHashrate)}.
                Higher AI levels significantly boost this rate.
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-200">
                <Zap className="w-6 h-6 text-yellow-400" /> AI Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-4">
              <Button
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={handleUpgradeAI}
                disabled={isTransacting}
              >
                {isTransacting && withdrawalStatus.state === 'processing' && withdrawalStatus.message.includes('Upgrading') ?
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Brain className="w-4 h-4 mr-2" />}
                Upgrade AI Model (Level {aiLevel + 1})
              </Button>
              {!isMining ? (
                <Button
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => handleToggleMining(true)}
                  disabled={isTransacting}
                >
                  <Power className="w-4 h-4 mr-2" /> Start Mining
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => handleToggleMining(false)}
                  disabled={isTransacting}
                >
                  <PowerOff className="w-4 h-4 mr-2" /> Stop Mining
                </Button>
              )}
            </CardContent>
            <CardContent>
              {isMining && (
                <div className="text-center text-sm text-green-400 p-2 bg-green-900/20 rounded-md">
                  Mining active. AI Level {aiLevel} boosting hashrate to {formatHashrate(currentHashrate)}.
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-200">
                <Wallet className="w-6 h-6 text-cyan-400" /> Withdrawal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-400">Withdraw your mined WBTC to your connected wallet.</p>
              <div className="p-3 bg-slate-800 rounded-md text-sm truncate flex items-center gap-2">
                {isWalletConnected ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Wallet Connected: {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-red-400" />
                    <span>Wallet Not Connected</span>
                  </>
                )}
              </div>
              {isWalletConnected ? (
                <Button className="w-full" onClick={handleWeb3Withdraw} disabled={isTransacting || minedBalance <= 0}>
                  {isTransacting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowDownToLine className="w-4 h-4 mr-2" />} Withdraw All WBTC
                </Button>
              ) : (
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleConnectWallet} disabled={isTransacting}>
                  Connect MetaMask
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

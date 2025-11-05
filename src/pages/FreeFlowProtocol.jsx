
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'; // Added AlertTitle
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion'; // Added AnimatePresence
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { 
  Trophy,
  Wallet,
  Activity,
  DollarSign,
  Power,
  PowerOff,
  Award,
  Loader2,
  ArrowDownToLine,
  Send,        // Added Send
  AlertTriangle, // Added AlertTriangle
  Bitcoin,     // Re-added Bitcoin for display
  Coins        // Re-added Coins for display
} from 'lucide-react';

// New constants for prices and earning rates
const WETH_PRICE = 3450;
const WBTC_PRICE = 98500;
const BASE_EARNING_RATE_WETH = 0.0001;
const BASE_EARNING_RATE_WBTC = 0.0000005;

// Global protocol state
window.freeFlowProtocol = window.freeFlowProtocol || {
  isEarning: false, // Renamed from isMining
  earnedBalance: 0, // Simplified to a single earned balance
  activeAsset: 'weth', // New: currently selected asset to earn
  lastUpdateTime: Date.now(),
};

export default function FreeFlowProtocol() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isEarning, setIsEarning] = useState(window.freeFlowProtocol.isEarning); // Renamed from isMining
  const [statusMessage, setStatusMessage] = useState("");
  
  const [activeAsset, setActiveAsset] = useState(window.freeFlowProtocol.activeAsset); // New state for active asset
  const [earnedBalance, setEarnedBalance] = useState(window.freeFlowProtocol.earnedBalance); // New state for earned balance
  
  // New state for withdrawal status
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' });

  // Connect wallet function (remains largely the same)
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

  // Update balance function (refactored for single asset)
  const updateBalance = useCallback(() => {
    if (!window.freeFlowProtocol.isEarning) return;

    const now = Date.now();
    const secondsElapsed = (now - window.freeFlowProtocol.lastUpdateTime) / 1000;
    
    if (secondsElapsed > 0) {
      let earningRate = activeAsset === 'weth' ? BASE_EARNING_RATE_WETH : BASE_EARNING_RATE_WBTC;
      
      window.freeFlowProtocol.earnedBalance += earningRate * secondsElapsed;
      window.freeFlowProtocol.lastUpdateTime = now;
      setEarnedBalance(window.freeFlowProtocol.earnedBalance);

      // Update global mining state for dashboard (Hyperspeed Mining)
      if (!window.hyperspeedMining) window.hyperspeedMining = { walletBalances: {}, isActive: true };
      const symbol = activeAsset === 'weth' ? 'WETH' : 'WBTC';
      // Clear other asset if activeAsset changed
      if (symbol === 'WETH') {
          delete window.hyperspeedMining.walletBalances['WBTC'];
      } else {
          delete window.hyperspeedMining.walletBalances['WETH'];
      }
      window.hyperspeedMining.walletBalances[symbol] = window.freeFlowProtocol.earnedBalance;
    }
  }, [activeAsset]);

  // Effect for initialization and periodic updates
  useEffect(() => {
    if (!isAuthorized) return;
    try {
      const saved = localStorage.getItem('freeFlowProtocol_state');
      if (saved) {
        const state = JSON.parse(saved);
        // Ensure state keys are correctly mapped
        window.freeFlowProtocol = { 
          ...window.freeFlowProtocol, 
          ...state,
          isEarning: state.isEarning !== undefined ? state.isEarning : state.isMining || false, // Backward compatibility
          activeAsset: state.activeAsset || 'weth',
          earnedBalance: state.earnedBalance !== undefined ? state.earnedBalance : (state.balances && state.balances[state.activeAsset || 'weth']) || 0
        };

        setActiveAsset(window.freeFlowProtocol.activeAsset);
        
        if (window.freeFlowProtocol.isEarning) {
          const now = Date.now();
          const secondsElapsed = (now - window.freeFlowProtocol.lastUpdateTime) / 1000;
          
          const earningRate = window.freeFlowProtocol.activeAsset === 'weth' ? BASE_EARNING_RATE_WETH : BASE_EARNING_RATE_WBTC;
          
          if (secondsElapsed > 0) {
            window.freeFlowProtocol.earnedBalance += earningRate * secondsElapsed;
            const timeAway = Math.floor(secondsElapsed / 60);
            setStatusMessage(`💰 Welcome back! Your assets continued to grow while you were away for ${timeAway} mins.`);
          }
          window.freeFlowProtocol.lastUpdateTime = now;
        }
        setIsEarning(window.freeFlowProtocol.isEarning);
        setEarnedBalance(window.freeFlowProtocol.earnedBalance);
      } else {
        startEarning24x7(); // Start earning if no saved state
      }
    } catch (e) {
      console.error('Could not load saved state', e);
    }
    const interval = setInterval(updateBalance, 100);
    const saveInterval = setInterval(() => {
        localStorage.setItem('freeFlowProtocol_state', JSON.stringify(window.freeFlowProtocol));
    }, 5000);
    return () => {
      clearInterval(interval);
      clearInterval(saveInterval);
    };
  }, [isAuthorized, updateBalance]);

  // Toggle earning function (renamed from toggleMining)
  const toggleEarning = () => {
    const newState = !isEarning;
    window.freeFlowProtocol.isEarning = newState;
    if (newState) {
      window.freeFlowProtocol.lastUpdateTime = Date.now();
    }
    setIsEarning(newState);
    setStatusMessage(newState ? "⛏️ Premium Protocol Earning Active! Will continue 24/7." : "⏸️ Premium Earning Paused");
  };

  // Start earning function (renamed from startMining24x7)
  const startEarning24x7 = () => {
    if (isEarning) return;
    window.freeFlowProtocol.isEarning = true;
    window.freeFlowProtocol.lastUpdateTime = Date.now();
    setIsEarning(true);
    setStatusMessage("🚀 24/7 Premium Earning Activated!");
  };

  // Handle asset change (new function)
  const handleAssetChange = (asset) => {
    // Only allow changing asset if earning is paused and earned balance is zero
    if (isEarning || earnedBalance > 0) {
      setStatusMessage("Please pause earning and withdraw all funds before switching assets.");
      return;
    }
    window.freeFlowProtocol.activeAsset = asset;
    setActiveAsset(asset);
    setStatusMessage(`Switched to earning ${asset.toUpperCase()}.`);
  };
  
  // Handle Web3 withdrawal (refactored from handleWithdraw)
  const handleWeb3Withdraw = async () => {
    if (!isWalletConnected) {
      setWithdrawalStatus({ state: 'error', message: 'Please connect your wallet first.' });
      return;
    }
    if (withdrawalStatus.state === 'processing') return; // Prevent double click

    const totalToWithdraw = earnedBalance;
    const symbol = activeAsset === 'weth' ? 'WETH' : 'WBTC';

    if (totalToWithdraw < 1e-8) { // Smallest amount check, e.g., 0.00000001
      setWithdrawalStatus({ state: 'error', message: 'No funds to withdraw.' });
      return;
    }

    setWithdrawalStatus({ state: 'processing', message: `Simulating withdrawal of ${totalToWithdraw.toFixed(8)} ${symbol} to ${walletAddress}...` });
    
    // Simulate a network delay and success/failure
    setTimeout(() => {
        const success = Math.random() > 0.1; // 90% chance of success for simulation
        if (success) {
            window.freeFlowProtocol.earnedBalance = 0; // Reset balance after withdrawal
            setEarnedBalance(0);
            setWithdrawalStatus({ state: 'success', message: `Simulated withdrawal of ${totalToWithdraw.toFixed(8)} ${symbol} confirmed! Tx: 0x... (simulated)` });
        } else {
            setWithdrawalStatus({ state: 'error', message: 'Simulated withdrawal failed. Please try again.' });
        }
        // Clear status after some time
        setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
    }, 3000); // 3 seconds simulation time
  };

  const currentPrice = activeAsset === 'weth' ? WETH_PRICE : WBTC_PRICE;
  const currentSymbol = activeAsset === 'weth' ? 'WETH' : 'WBTC';
  const totalUSDValue = earnedBalance * currentPrice;
  const isTransacting = withdrawalStatus.state !== 'idle' && withdrawalStatus.state !== 'success' && withdrawalStatus.state !== 'error';

  // Render password prompt if not authorized
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200 bg-clip-text text-transparent mb-2">
            FreeFlow Protocol
          </h1>
          <p className="text-slate-400 text-lg">
            A dynamic protocol for earning either WBTC or WETH.
          </p>
        </motion.div>

        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-4"
            >
              <Alert className="border-blue-500/30 bg-blue-500/10">
                <Activity className="h-4 w-4 text-blue-400" />
                <AlertDescription className="text-blue-300">{statusMessage}</AlertDescription>
              </Alert>
            </motion.div>
          )}
          {withdrawalStatus.state !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-4"
            >
              <Alert 
                variant={withdrawalStatus.state === 'error' ? 'destructive' : 'default'} 
                className={withdrawalStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10' : withdrawalStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10' : 'border-yellow-500/30 bg-yellow-500/10'}
              >
                {withdrawalStatus.state === 'error' ? <AlertTriangle className="h-4 w-4 text-red-400" /> : <Loader2 className="h-4 w-4 text-yellow-400 animate-spin" />}
                <AlertTitle className={withdrawalStatus.state === 'success' ? 'text-green-300' : withdrawalStatus.state === 'error' ? 'text-red-300' : 'text-yellow-300'}>
                  {withdrawalStatus.state === 'processing' ? 'Withdrawal in Progress' : 
                   withdrawalStatus.state === 'success' ? 'Withdrawal Successful!' : 
                   'Withdrawal Failed'}
                </AlertTitle>
                <AlertDescription className={withdrawalStatus.state === 'success' ? 'text-green-300' : withdrawalStatus.state === 'error' ? 'text-red-300' : 'text-yellow-300'}>
                  {withdrawalStatus.message}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <Tabs defaultValue="weth" value={activeAsset} onValueChange={handleAssetChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                <TabsTrigger value="weth" className="flex items-center gap-2 data-[state=active]:bg-slate-700 data-[state=active]:text-white">
                    <Coins className="w-5 h-5 text-purple-400"/> Earn WETH
                </TabsTrigger>
                <TabsTrigger value="wbtc" className="flex items-center gap-2 data-[state=active]:bg-slate-700 data-[state=active]:text-white">
                    <Bitcoin className="w-5 h-5 text-orange-400"/> Earn WBTC
                </TabsTrigger>
            </TabsList>
            <TabsContent value="weth">
                <div className="grid md:grid-cols-2 gap-6 mt-6">
                    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                        <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200">Total Earned</CardTitle></CardHeader>
                        <CardContent>
                            <p className="text-4xl font-mono text-purple-300">{earnedBalance.toFixed(8)} WETH</p>
                            <p className="text-lg text-slate-400">~${totalUSDValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                        <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200">Earning Rate</CardTitle></CardHeader>
                        <CardContent>
                            <p className="text-3xl font-mono text-purple-300">{BASE_EARNING_RATE_WETH}</p>
                            <p className="text-sm text-slate-400">WETH / second</p>
                        </CardContent>
                    </Card>
                </div>
            </TabsContent>
            <TabsContent value="wbtc">
                <div className="grid md:grid-cols-2 gap-6 mt-6">
                    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                        <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200">Total Earned</CardTitle></CardHeader>
                        <CardContent>
                            <p className="text-4xl font-mono text-orange-300">{earnedBalance.toFixed(8)} WBTC</p>
                            <p className="text-lg text-slate-400">~${totalUSDValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                        <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200">Earning Rate</CardTitle></CardHeader>
                        <CardContent>
                            <p className="text-3xl font-mono text-orange-300">{BASE_EARNING_RATE_WBTC.toExponential(1)}</p>
                            <p className="text-sm text-slate-400">WBTC / second</p>
                        </CardContent>
                    </Card>
                </div>
            </TabsContent>
        </Tabs>

        {/* Top Row: Control, Wallet */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Earning Control */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                {isEarning ? <Power className="w-5 h-5 text-green-400" /> : <PowerOff className="w-5 h-5 text-slate-500" />}
                Earning Control
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={toggleEarning} className={`w-full text-lg py-6 ${isEarning ? 'bg-gradient-to-r from-red-600 to-orange-600' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}>
                {isEarning ? <PowerOff className="w-6 h-6 mr-2" /> : <Power className="w-6 h-6 mr-2" />}
                {isEarning ? 'Stop Earning' : 'Start 24/7 Earning'}
              </Button>
            </CardContent>
          </Card>
           {/* Wallet & Total */}
           <Card className="bg-slate-900/50 border-slate-700">
             <CardHeader>
              <CardTitle className="text-slate-200">Wallet & Total Value</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isWalletConnected ? (
                <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600">
                  <Wallet className="w-5 h-5 mr-2" /> Connect Wallet
                </Button>
              ) : (
                <div className="bg-slate-800/50 p-3 rounded-lg text-center">
                  <p className="text-sm text-slate-400">Connected Wallet</p>
                  <p className="text-slate-200 font-mono text-sm truncate">{walletAddress}</p>
                </div>
              )}
              <div className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 p-4 rounded-lg border border-purple-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-6 h-6 text-green-400" />
                  <p className="text-lg text-slate-400">Total Value</p>
                </div>
                <p className="text-3xl font-bold text-green-400">${totalUSDValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Wallet className="w-6 h-6 text-yellow-400"/> Web3 Withdrawal</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <p className="text-slate-400 text-sm">Withdraw your **{earnedBalance.toFixed(8)} {currentSymbol}** to your connected wallet.</p>
                <div className="p-3 bg-slate-800 rounded-md text-sm truncate">{isWalletConnected ? <code className="text-yellow-300">Wallet: {walletAddress}</code> : <span className="text-red-400">Wallet Disconnected</span>}</div>
                {!isWalletConnected ? (
                  <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600">
                    <Wallet className="w-5 h-5 mr-2" /> Connect Wallet
                  </Button>
                ) : (
                    <Button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500" onClick={handleWeb3Withdraw} disabled={isTransacting || earnedBalance < 1e-8}>
                        {isTransacting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Send className="w-4 h-4 mr-2"/>} Withdraw All as {currentSymbol}
                    </Button>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

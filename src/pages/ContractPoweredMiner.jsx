
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { FileJson, Zap, Power, PowerOff, Loader2, DollarSign, Cloud, Wallet, Send, ArrowDownToLine } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const WETH_PRICE = 3450;
const BASE_REWARD = 0.0001; // WETH per cloud process
const PROCESS_INTERVAL_MS = 5000;

// Initialize global state if it doesn't exist to prevent errors on first load or refresh
if (typeof window !== 'undefined') { // Ensure window object exists (for SSR safety, though this is a client component)
  if (!window.contractMiner) {
    window.contractMiner = {
      balance: 0,
      isMining: false,
      intervalId: null,
    };
  }
  if (!window.hyperspeedMining) {
    window.hyperspeedMining = {
      walletBalances: { 'WETH': 0 },
      isActive: true,
    };
  }
}

export default function ContractPoweredMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [minedBalance, setMinedBalance] = useState(window.contractMiner.balance);
  const [isMining, setIsMining] = useState(window.contractMiner.isMining);
  const [statusMessage, setStatusMessage] = useState('Ready to start mining.');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [isWalletConnected, setIsWalletConnected] = useState(false); // Simulate wallet connection
  const [walletAddress, setWalletAddress] = useState('0x4eC...c703'); // Simulate wallet address

  const startMining = useCallback(() => {
    if (window.contractMiner.isMining) return; // Use global state for immediate check

    setIsMining(true);
    setStatusMessage('Starting contract processes...');
    window.contractMiner.isMining = true; // Update global state immediately

    const runCloudProcess = () => {
      const reward = BASE_REWARD + (Math.random() * BASE_REWARD * 0.5);
      const newBalance = (window.contractMiner.balance || 0) + reward; // Use global state
      window.contractMiner.balance = newBalance; // Update global state
      
      setMinedBalance(newBalance);
      setStatusMessage(`✅ Contract executed! Reward: +${reward.toFixed(8)} WETH`);

      if (!window.hyperspeedMining) window.hyperspeedMining = { walletBalances: {}, isActive: true };
      window.hyperspeedMining.walletBalances['WETH'] = newBalance;
    };

    runCloudProcess(); // Initial run
    
    const intervalId = setInterval(runCloudProcess, PROCESS_INTERVAL_MS);
    window.contractMiner.intervalId = intervalId; // Store interval ID globally for cleanup
  }, []); // Empty dependency array means this function is stable and doesn't recreate

  const stopMining = () => {
    if (!window.contractMiner.isMining) return; // Use global state for immediate check

    clearInterval(window.contractMiner.intervalId);
    window.contractMiner.intervalId = null;
    window.contractMiner.isMining = false;
    setIsMining(false);
    setStatusMessage('Mining stopped. Processes halted.');
  };

  useEffect(() => {
    // Set initial state from global state
    setMinedBalance(window.contractMiner.balance);
    setIsMining(window.contractMiner.isMining);
    
    // If mining was active on refresh, restart the interval, but only if an interval isn't already running.
    if (window.contractMiner.isMining && !window.contractMiner.intervalId) {
      const runCloudProcessOnRestart = () => {
        const reward = BASE_REWARD + (Math.random() * BASE_REWARD * 0.5);
        const newBalance = (window.contractMiner.balance || 0) + reward;
        window.contractMiner.balance = newBalance;
        setMinedBalance(newBalance);
        setStatusMessage(`✅ Contract executed! Reward: +${reward.toFixed(8)} WETH`);
        if (!window.hyperspeedMining) window.hyperspeedMining = { walletBalances: {}, isActive: true };
        window.hyperspeedMining.walletBalances['WETH'] = newBalance;
      };
      runCloudProcessOnRestart(); // Initial run
      const intervalId = setInterval(runCloudProcessOnRestart, PROCESS_INTERVAL_MS);
      window.contractMiner.intervalId = intervalId;
      setStatusMessage('Mining resumed from previous session.');
    }

    // Simulate wallet connection on mount
    setTimeout(() => {
      setIsWalletConnected(true);
      setStatusMessage(prev => prev === 'Ready to start mining.' ? 'Wallet connected. Ready to mine or withdraw.' : prev); // Don't override if mining resumed message is present
    }, 1500);

    return () => {
      // Cleanup interval on component unmount
      if (window.contractMiner.intervalId) {
        clearInterval(window.contractMiner.intervalId);
        window.contractMiner.intervalId = null;
      }
    };
  }, []); // Empty dependency array means it runs once on mount and once on unmount.

  const handleWithdraw = () => {
    if (minedBalance <= 0) {
      setStatusMessage('No WETH to withdraw.');
      return;
    }
    
    setIsWithdrawing(true);
    setStatusMessage(`Simulating withdrawal of ${minedBalance.toFixed(8)} WETH...`);

    setTimeout(() => {
      // Simulate success
      const withdrawnAmount = minedBalance;
      setMinedBalance(0);
      window.contractMiner.balance = 0; // Reset global balance
      if (window.hyperspeedMining && window.hyperspeedMining.walletBalances) {
          window.hyperspeedMining.walletBalances['WETH'] = 0;
      }

      setIsWithdrawing(false);
      setStatusMessage(`Withdrawal of ${withdrawnAmount.toFixed(8)} WETH confirmed. Your wallet balance has been updated.`);
    }, 2500);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  const totalUSDValue = minedBalance * WETH_PRICE;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            Contract-Powered WETH Miner
          </h1>
          <p className="text-slate-400 text-lg">
            Simulates a miner powered by recurring smart contract executions from a cloud provider.
          </p>
        </motion.div>
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Alert className="bg-slate-800 border-slate-700 text-slate-300">
                <FileJson className="h-4 w-4 text-cyan-400" />
                <AlertTitle className="text-slate-200">Miner Status</AlertTitle>
                <AlertDescription>{statusMessage}</AlertDescription>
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
                    <p className="text-5xl font-bold text-green-400">${totalUSDValue.toFixed(2)}</p>
                    <p className="text-lg text-slate-400 font-mono">{minedBalance.toFixed(8)} WETH</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Zap className="w-6 h-6 text-purple-400"/> Reward Rate
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-mono text-purple-300">~{BASE_REWARD.toFixed(4)}</p>
                    <p className="text-sm text-slate-400">WETH / execution</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Cloud className="w-6 h-6 text-blue-400"/> Mining Controls
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isMining ? (
                        <Button className="w-full bg-red-600 hover:bg-red-700" onClick={stopMining} disabled={!isWalletConnected}>
                            <PowerOff className="w-4 h-4 mr-2" /> Stop Mining
                        </Button>
                    ) : (
                        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={startMining} disabled={!isWalletConnected}>
                            <Power className="w-4 h-4 mr-2" /> Start Mining
                        </Button>
                    )}
                    <p className={`text-sm ${isMining ? 'text-green-400' : 'text-slate-400'}`}>
                        Status: {isMining ? 'Actively mining...' : 'Idle'}
                    </p>
                </CardContent>
            </Card>
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
             <Card className="lg:col-span-2 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <FileJson className="w-6 h-6 text-cyan-400"/> Activity Log
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-300 font-mono overflow-auto h-20 bg-slate-800 p-3 rounded-md">{statusMessage}</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Wallet className="w-6 h-6 text-cyan-400"/> Withdrawal
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <p className="text-sm text-slate-400">Withdraw your mined WETH to your wallet.</p>
                   <div className="p-3 bg-slate-800 rounded-md text-sm truncate text-slate-300">
                        {isWalletConnected ? (
                            <span className="flex items-center gap-2">
                                <Wallet className="w-4 h-4 text-cyan-400"/> {walletAddress}
                            </span>
                        ) : (
                            <span className="text-slate-500">Wallet not connected.</span>
                        )}
                   </div>
                    {isWalletConnected ? (
                         <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleWithdraw} disabled={isWithdrawing || minedBalance <= 0}>
                            {isWithdrawing ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <ArrowDownToLine className="w-4 h-4 mr-2"/>} Withdraw All WETH
                        </Button>
                    ) : (
                        <Button className="w-full bg-gray-600 hover:bg-gray-700" disabled>
                            <Send className="w-4 h-4 mr-2" /> Connect Wallet
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

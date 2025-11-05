
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'; // Tabs are removed, but keep import if used elsewhere
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { 
  Coins, 
  Wallet, 
  Activity, 
  Power, 
  PowerOff, 
  Loader2, 
  ArrowDownToLine, 
  Send,
  AlertCircle
} from 'lucide-react';

// WETH price for USD conversion (mock data)
const WETH_PRICE = 3450;
// Mining rate in WETH per second
const FAUCET_MINING_RATE = 0.00025; 

// Use a global object for state persistence across page refreshes or component unmounts
// This simulates a persistent background miner for this demonstration
if (typeof window !== 'undefined' && !window.faucetMiner) {
  window.faucetMiner = {
    minedBalance: 0,
    isMining: false,
    lastUpdateTime: Date.now(), // Timestamp of the last update
  };
}

export default function FaucetMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [minedBalance, setMinedBalance] = useState(window.faucetMiner?.minedBalance || 0);
  const [isMining, setIsMining] = useState(window.faucetMiner?.isMining || false);
  const [statusMessage, setStatusMessage] = useState('');
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' }); // 'idle', 'processing', 'success', 'error'

  // Web3 Wallet Connection (simplified/mocked for this component)
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  
  const intervalRef = useRef(null);

  // Function to update the balance based on elapsed time
  const updateBalance = useCallback(() => {
    if (window.faucetMiner.isMining) {
      const now = Date.now();
      const secondsElapsed = (now - window.faucetMiner.lastUpdateTime) / 1000;
      if (secondsElapsed > 0) {
        window.faucetMiner.minedBalance += FAUCET_MINING_RATE * secondsElapsed;
        window.faucetMiner.lastUpdateTime = now;
        setMinedBalance(window.faucetMiner.minedBalance);
        
        // Update global mining state for dashboard
        if (!window.hyperspeedMining) window.hyperspeedMining = { walletBalances: {}, isActive: true };
        window.hyperspeedMining.walletBalances['WETH'] = window.faucetMiner.minedBalance;
      }
    }
  }, []);

  // Effect for persistence and live updates
  useEffect(() => {
    // Load state from localStorage on mount
    const saved = localStorage.getItem('faucetMinerState');
    if (saved) {
      const state = JSON.parse(saved);
      window.faucetMiner = { ...window.faucetMiner, ...state };
      if (window.faucetMiner.isMining) {
        // Calculate offline earnings
        const now = Date.now();
        const secondsElapsed = (now - window.faucetMiner.lastUpdateTime) / 1000;
        if (secondsElapsed > 0) {
          window.faucetMiner.minedBalance += FAUCET_MINING_RATE * secondsElapsed;
          const timeAway = Math.floor(secondsElapsed / 60);
          if (timeAway > 0) {
            setStatusMessage(`Welcome back! You earned ${(FAUCET_MINING_RATE * secondsElapsed).toFixed(8)} WETH while you were away for approximately ${timeAway} minutes.`);
          }
        }
        window.faucetMiner.lastUpdateTime = now;
      }
      setIsMining(window.faucetMiner.isMining);
      setMinedBalance(window.faucetMiner.minedBalance);
    }

    // Set up interval for live updates
    intervalRef.current = setInterval(updateBalance, 1000); // Update every second

    // Save state to localStorage on unmount or beforeunload
    const handleBeforeUnload = () => {
      localStorage.setItem('faucetMinerState', JSON.stringify(window.faucetMiner));
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(intervalRef.current);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      localStorage.setItem('faucetMinerState', JSON.stringify(window.faucetMiner));
    };
  }, [updateBalance]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask is not installed!");
      return;
    }
    
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
    } catch (error) {
      console.error("Wallet connection error:", error);
    }
  };

  const toggleMining = () => {
    const newState = !isMining;
    setIsMining(newState);
    window.faucetMiner.isMining = newState;
    window.faucetMiner.lastUpdateTime = Date.now(); // Reset last update time when toggling
    
    if (newState) {
      setStatusMessage("WETH mining started!");
    } else {
      setStatusMessage("WETH mining paused.");
    }
    setTimeout(() => setStatusMessage(''), 5000);
  };

  const handleWeb3Withdraw = () => {
    const totalWETH = minedBalance;
    if (totalWETH < 1e-8) { // Check for a very small amount, considering floating point precision
      setWithdrawalStatus({ state: 'error', message: 'No funds to withdraw.' });
      setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
      return;
    }

    setWithdrawalStatus({ state: 'processing', message: `Simulating withdrawal of ${totalWETH.toFixed(8)} WETH...` });
    setTimeout(() => {
        const success = Math.random() > 0.1; // 90% success rate for demo
        if(success){
            window.faucetMiner.minedBalance = 0;
            setMinedBalance(0);
            setWithdrawalStatus({ state: 'success', message: `Simulated withdrawal of ${totalWETH.toFixed(8)} WETH confirmed!` });
        } else {
            setWithdrawalStatus({ state: 'error', message: 'Simulated withdrawal failed. Please try again.' });
        }
        setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
    }, 3000);
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => {
    setIsAuthorized(true);
    window.miningAccessGranted = true;
  }} />;

  const totalUSDValue = minedBalance * WETH_PRICE;
  const isTransacting = withdrawalStatus.state !== 'idle' && withdrawalStatus.state !== 'success' && withdrawalStatus.state !== 'error';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            WETH Faucet Miner
          </h1>
          <p className="text-slate-400 text-lg">
            A simple faucet miner for earning testnet WETH. <strong className="text-cyan-300">Withdrawal executes a simulated transaction.</strong>
          </p>
        </motion.div>

        {/* Alerts */}
        <AnimatePresence>
            {statusMessage && withdrawalStatus.state === 'idle' && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="relative"
                >
                    <Alert className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                        <AlertCircle className="h-4 w-4 text-cyan-400" />
                        <AlertDescription>{statusMessage}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
            {withdrawalStatus.state === 'processing' && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="relative"
                >
                    <Alert className="border-yellow-500/30 bg-yellow-500/10 text-yellow-300">
                        <Loader2 className="h-4 w-4 text-yellow-400 animate-spin" />
                        <AlertDescription>{withdrawalStatus.message}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
            {withdrawalStatus.state === 'success' && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="relative"
                >
                    <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
                        <AlertCircle className="h-4 w-4 text-green-400" />
                        <AlertDescription>{withdrawalStatus.message}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
            {withdrawalStatus.state === 'error' && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="relative"
                >
                    <Alert className="border-red-500/30 bg-red-500/10 text-red-300">
                        <AlertCircle className="h-4 w-4 text-red-400" />
                        <AlertDescription>{withdrawalStatus.message}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
        </AnimatePresence>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Mined Balance Card */}
            <Card className="md:col-span-2 bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Coins className="w-6 h-6 text-cyan-400"/> Mined Balance</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-4xl font-mono text-cyan-300">{minedBalance.toFixed(8)} WETH</p>
                    <p className="text-lg text-slate-400">~${totalUSDValue.toFixed(2)} USD</p>
                </CardContent>
            </Card>

            {/* Mining Rate Card */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Activity className="w-6 h-6 text-emerald-400"/> Mining Rate</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-3xl font-mono text-cyan-300">{FAUCET_MINING_RATE}</p>
                    <p className="text-sm text-slate-400">WETH / second</p>
                </CardContent>
            </Card>

            {/* Mining Control Card */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl flex flex-col justify-center">
                <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200">
                    {isMining ? <Power className="w-6 h-6 text-green-400" /> : <PowerOff className="w-6 h-6 text-red-400" />}
                    Mining Controls
                </CardTitle></CardHeader>
                <CardContent>
                    <Button
                        onClick={toggleMining}
                        className={`w-full ${isMining ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'} text-white`}
                    >
                        {isMining ? (
                            <><PowerOff className="w-4 h-4 mr-2" /> Stop Mining</>
                        ) : (
                            <><Power className="w-4 h-4 mr-2" /> Start Mining</>
                        )}
                    </Button>
                </CardContent>
            </Card>
        </div>

        {/* Web3 Withdrawal Card */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Wallet className="w-6 h-6 text-yellow-400"/> Web3 Withdrawal</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <p className="text-slate-400 text-sm">Withdraw your <strong className="text-yellow-300">{minedBalance.toFixed(8)} WETH</strong> to your connected wallet.</p>
                <div className="p-3 bg-slate-800 rounded-md text-sm truncate">{isWalletConnected ? <code className="text-yellow-300">Wallet: {walletAddress}</code> : <span className="text-red-400">Wallet Disconnected</span>}</div>
                {!isWalletConnected ? (
                    <Button 
                        onClick={connectWallet}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                        <Wallet className="w-4 h-4 mr-2" />
                        Connect Wallet
                    </Button>
                ) : (
                    <Button 
                        className="w-full bg-gradient-to-r from-yellow-500 to-orange-500" 
                        onClick={handleWeb3Withdraw} 
                        disabled={isTransacting || minedBalance < 1e-8}
                    >
                        {isTransacting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Send className="w-4 h-4 mr-2"/>} Withdraw All as WETH
                    </Button>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

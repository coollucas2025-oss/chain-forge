
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { 
  Wallet,
  Activity,
  Power,
  PowerOff,
  Loader2,
  Send,
  AlertTriangle
} from 'lucide-react';

const WETH_PRICE = 3450;
const BASE_EARNING_RATE = 0.0001; // WETH per second

// Global state for persistent earning
window.freeFlowEarning = window.freeFlowEarning || {
  isEarning: false,
  earnedBalance: 0,
  lastUpdateTime: Date.now(),
};

export default function FreeFlowCryptoEarning() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isEarning, setIsEarning] = useState(window.freeFlowEarning.isEarning);
  const [statusMessage, setStatusMessage] = useState("");
  
  const [earnedBalance, setEarnedBalance] = useState(window.freeFlowEarning.earnedBalance);
  
  // State for simulated withdrawal
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' }); // 'idle', 'processing', 'success', 'error'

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

  const updateBalance = useCallback(() => {
    if (!window.freeFlowEarning.isEarning) return;

    const now = Date.now();
    const secondsElapsed = (now - window.freeFlowEarning.lastUpdateTime) / 1000;

    if (secondsElapsed > 0) {
      let earningRate = BASE_EARNING_RATE;
      // You could add multipliers here based on other factors
      
      window.freeFlowEarning.earnedBalance += earningRate * secondsElapsed;
      window.freeFlowEarning.lastUpdateTime = now;
      setEarnedBalance(window.freeFlowEarning.earnedBalance);

      // Update global mining state for dashboard
      if (!window.hyperspeedMining) window.hyperspeedMining = { walletBalances: {}, isActive: true };
      window.hyperspeedMining.walletBalances['WETH'] = window.freeFlowEarning.earnedBalance;
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) return;
    try {
      const saved = localStorage.getItem('freeFlowEarning_state');
      if (saved) {
        const state = JSON.parse(saved);
        window.freeFlowEarning = { ...window.freeFlowEarning, ...state };

        if (window.freeFlowEarning.isEarning) {
          const now = Date.now();
          const secondsElapsed = (now - window.freeFlowEarning.lastUpdateTime) / 1000;
          if (secondsElapsed > 0) {
            window.freeFlowEarning.earnedBalance += BASE_EARNING_RATE * secondsElapsed;
            const timeAway = Math.floor(secondsElapsed / 60);
            setStatusMessage(`💰 Welcome back! Your WETH continued to grow while you were away for ${timeAway} mins.`);
          }
          window.freeFlowEarning.lastUpdateTime = now;
        }
        setIsEarning(window.freeFlowEarning.isEarning);
        setEarnedBalance(window.freeFlowEarning.earnedBalance);
      }
    } catch (e) {
      console.error('Could not load saved state', e);
    }
    const interval = setInterval(updateBalance, 100);
    const saveInterval = setInterval(() => {
        localStorage.setItem('freeFlowEarning_state', JSON.stringify(window.freeFlowEarning));
    }, 5000);
    return () => {
      clearInterval(interval);
      clearInterval(saveInterval);
    };
  }, [isAuthorized, updateBalance]);

  const toggleEarning = () => {
    const newState = !isEarning;
    window.freeFlowEarning.isEarning = newState;
    if (newState) {
      window.freeFlowEarning.lastUpdateTime = Date.now();
    }
    setIsEarning(newState);
    setStatusMessage(newState ? "⛏️ WETH Earning Active! Will continue 24/7." : "⏸️ WETH Earning Paused");
  };

  const handleWeb3Withdraw = async () => {
    if (!isWalletConnected) {
      setWithdrawalStatus({ state: 'error', message: "Please connect your wallet first." });
      setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
      return;
    }
    const totalWETH = earnedBalance;
    if (totalWETH < 1e-8) { // Minimum threshold for withdrawal
      setWithdrawalStatus({ state: 'error', message: 'No significant WETH to withdraw.' });
      setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
      return;
    }

    setWithdrawalStatus({ state: 'processing', message: `Simulating withdrawal of ${totalWETH.toFixed(8)} WETH... Please check MetaMask.` });
    
    // Simulate a delay for transaction processing
    setTimeout(() => {
        const success = Math.random() > 0.1; // 90% success rate for simulation
        if(success){
            window.freeFlowEarning.earnedBalance = 0; // Reset balance on successful withdrawal
            setEarnedBalance(0);
            setWithdrawalStatus({ state: 'success', message: `Simulated withdrawal of ${totalWETH.toFixed(8)} WETH confirmed!` });
        } else {
            setWithdrawalStatus({ state: 'error', message: "❌ Simulated withdrawal failed. Transaction rejected or failed." });
        }
        setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000); // Reset status after 5 seconds
    }, 3000); // Simulate 3 seconds processing time
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />
      </div>
    );
  }

  const totalUSDValue = earnedBalance * WETH_PRICE;
  const isTransacting = withdrawalStatus.state !== 'idle' && withdrawalStatus.state !== 'success' && withdrawalStatus.state !== 'error';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent mb-2">
            FreeFlow WETH Earning
          </h1>
          <p className="text-slate-400 text-lg">
            Activate the protocol to start earning WETH passively.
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
              <Alert className="border-blue-500/30 bg-blue-500/10">
                <Activity className="h-4 w-4 text-blue-400" />
                <AlertDescription className="text-blue-300">{statusMessage}</AlertDescription>
              </Alert>
            </motion.div>
          )}

          {withdrawalStatus.state === 'processing' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Alert className="border-yellow-500/30 bg-yellow-500/10">
                <Loader2 className="h-4 w-4 text-yellow-400 animate-spin" />
                <AlertTitle className="text-yellow-300">Processing Withdrawal</AlertTitle>
                <AlertDescription className="text-yellow-300">{withdrawalStatus.message}</AlertDescription>
              </Alert>
            </motion.div>
          )}

          {withdrawalStatus.state === 'success' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Alert className="border-green-500/30 bg-green-500/10">
                <Send className="h-4 w-4 text-green-400" />
                <AlertTitle className="text-green-300">Withdrawal Successful!</AlertTitle>
                <AlertDescription className="text-green-300">{withdrawalStatus.message}</AlertDescription>
              </Alert>
            </motion.div>
          )}

          {withdrawalStatus.state === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Alert className="border-red-500/30 bg-red-500/10">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                <AlertTitle className="text-red-300">Withdrawal Failed!</AlertTitle>
                <AlertDescription className="text-red-300">{withdrawalStatus.message}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid md:grid-cols-2 gap-6">
             <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Wallet className="w-6 h-6 text-purple-400"/>Total Earned</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-4xl font-mono text-purple-300">{earnedBalance.toFixed(8)} WETH</p>
                    <p className="text-lg text-slate-400">~${totalUSDValue.toFixed(2)} USD</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Activity className="w-6 h-6 text-green-400"/>Current Earning Rate</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-3xl font-mono text-purple-300">{BASE_EARNING_RATE}</p>
                    <p className="text-sm text-slate-400">WETH / second</p>
                </CardContent>
            </Card>
        </div>

        {/* Protocol Controls */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                {isEarning ? <Power className="w-5 h-5 text-green-400" /> : <PowerOff className="w-5 h-5 text-slate-500" />}
                Protocol Controls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={toggleEarning} className={`w-full text-lg py-6 ${isEarning ? 'bg-gradient-to-r from-red-600 to-orange-600' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}>
                {isEarning ? <PowerOff className="w-6 h-6 mr-2" /> : <Power className="w-6 h-6 mr-2" />}
                {isEarning ? 'Stop Earning' : 'Start 24/7 Earning'}
              </Button>
            </CardContent>
        </Card>

        {/* Web3 Withdrawal */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader><CardTitle className="flex items-center gap-2 text-slate-200"><Wallet className="w-6 h-6 text-yellow-400"/> Web3 Withdrawal</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <p className="text-slate-400 text-sm">Withdraw your **{earnedBalance.toFixed(8)} WETH** to your connected wallet.</p>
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
                      disabled={isTransacting || earnedBalance < 1e-8 || !isWalletConnected}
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

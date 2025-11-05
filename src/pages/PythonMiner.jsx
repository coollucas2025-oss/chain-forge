
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Sigma, Wallet, Activity, Bitcoin, Coins, CheckCircle, Loader2, Link2, Unlink2, ArrowDownToLine } from 'lucide-react';

const WETH_PRICE = 3450.00;

export default function PythonMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [scriptStatus, setScriptStatus] = useState('Disconnected');
  const [balance, setBalance] = useState(0);
  const [log, setLog] = useState([]);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalStatus, setWithdrawalStatus] = useState(null);

  const miningIntervalRef = useRef(null);

  const addLog = (message, type = 'info') => {
    setLog(prev => [{ message, type, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 100)]);
  };

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      addLog("MetaMask is not installed.", 'error');
      return;
    }
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
            setIsWalletConnected(true);
            setWalletAddress(accounts[0]);
            addLog(`Wallet connected: ${accounts[0].substring(0, 8)}...`, 'success');
        } else {
            setIsWalletConnected(false);
            setWalletAddress("");
        }
    } catch (e) {
        console.error("Could not connect wallet:", e);
        addLog("Wallet connection failed.", 'error');
    }
  }, []);

  const connectToScript = () => {
    addLog('Connecting to Python mining script...', 'info');
    setScriptStatus('Connecting');
    
    setTimeout(() => {
      setScriptStatus('Connected');
      addLog('Successfully connected to Python script. Hashing started.', 'success');

      if (miningIntervalRef.current) {
        clearInterval(miningIntervalRef.current);
      }

      miningIntervalRef.current = setInterval(() => {
          const randomReward = (Math.random() * 0.00005).toFixed(8);
          setBalance(prevBalance => {
            const newBalance = prevBalance + parseFloat(randomReward);
            addLog(`Hash solved. Reward: +${randomReward} WETH`, 'info');
            return newBalance;
          });
      }, 2500); // Simulate hash solve every 2.5 seconds
    }, 2000); // Simulate connection time
  };

  const disconnectFromScript = () => {
    if (miningIntervalRef.current) {
        clearInterval(miningIntervalRef.current);
        miningIntervalRef.current = null;
    }
    setScriptStatus('Disconnected');
    addLog('Disconnected from Python script.', 'warn');
  };

  useEffect(() => {
    if (isAuthorized) {
        connectWallet();
    }
    return () => {
      if (miningIntervalRef.current) {
        clearInterval(miningIntervalRef.current);
      }
    };
  }, [isAuthorized, connectWallet]);

  const handleWithdraw = async () => {
    // This function is a placeholder for a simulated environment.
    // This page simulates a connection to a Python script, but the balance is not real.
    // A real withdrawal requires a secure, backend-verified process.
    // The previous code was attempting a real transaction with a fake balance, causing the page to crash.
    setWithdrawalStatus({ type: 'error', text: 'Withdrawal is a placeholder in this simulation.' });
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <AnimatePresence>
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-7xl mx-auto"
        >
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl shadow-2xl shadow-blue-500/10">
            <CardHeader className="border-b border-slate-800">
              <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3">
                        <Sigma className="w-7 h-7" />
                        Python-Powered Miner
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                        Simulate a live connection to a Python script for mathematical mining operations.
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={`text-base px-4 py-1 border-2 ${
                      scriptStatus === 'Connected' ? 'border-green-500/50 text-green-400' :
                      scriptStatus === 'Connecting' ? 'border-yellow-500/50 text-yellow-400' :
                      'border-red-500/50 text-red-400'
                  }`}>
                      {scriptStatus}
                  </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 grid md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-6">
                    <Card className="bg-slate-800/40 border-slate-700">
                         <CardHeader>
                            <CardTitle className="text-slate-200 text-lg flex items-center gap-2"><Activity className="w-5 h-5 text-cyan-400" />Live Balance</CardTitle>
                         </CardHeader>
                         <CardContent>
                            <p className="text-4xl font-mono font-bold text-white">{balance.toFixed(8)}</p>
                            <p className="text-slate-400 text-lg font-semibold">~${(balance * WETH_PRICE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
                         </CardContent>
                    </Card>

                    <Card className="bg-slate-800/40 border-slate-700">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-lg flex items-center gap-2"><Wallet className="w-5 h-5 text-cyan-400" />Controls & Wallet</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Button onClick={connectToScript} disabled={scriptStatus === 'Connected' || scriptStatus === 'Connecting'} className="w-full bg-blue-600 hover:bg-blue-700"><Link2 className="w-4 h-4 mr-2"/>Connect</Button>
                                <Button onClick={disconnectFromScript} disabled={scriptStatus !== 'Connected'} variant="destructive" className="w-full"><Unlink2 className="w-4 h-4 mr-2"/>Disconnect</Button>
                            </div>
                            <Button onClick={connectWallet} disabled={isWalletConnected} className="w-full" variant="outline">{isWalletConnected ? `${walletAddress.substring(0,6)}...${walletAddress.substring(38)}` : 'Connect Wallet'}</Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-800/40 border-slate-700">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-lg flex items-center gap-2"><ArrowDownToLine className="w-5 h-5 text-cyan-400" />Withdraw Funds</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <Input type="number" placeholder="Amount to withdraw" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} className="bg-slate-700 border-slate-600" />
                                <Button onClick={handleWithdraw} disabled={isWithdrawing || !isWalletConnected} className="w-full bg-gradient-to-r from-cyan-500 to-blue-500">
                                    {isWithdrawing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Coins className="w-4 h-4 mr-2" />}
                                    Withdraw WETH
                                </Button>
                            </div>
                            {withdrawalStatus && (
                                <Alert className={`mt-4 ${withdrawalStatus.type === 'error' ? 'border-red-500/50 bg-red-500/10 text-red-300' : 'border-green-500/50 bg-green-500/10 text-green-300'}`}>
                                    <AlertDescription>{withdrawalStatus.text}</AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2">
                    <Card className="bg-slate-800/40 border-slate-700 h-full">
                        <CardHeader>
                           <CardTitle className="text-slate-200 text-lg">Live Log Stream</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-black rounded-lg p-4 h-[550px] overflow-y-auto font-mono text-sm">
                                {log.map((entry, index) => (
                                    <p key={index} className={`whitespace-pre-wrap ${
                                        entry.type === 'error' ? 'text-red-400' :
                                        entry.type === 'success' ? 'text-green-400' :
                                        entry.type === 'warn' ? 'text-yellow-400' :
                                        entry.type === 'data' ? 'text-cyan-300' :
                                        'text-slate-300'
                                    }`}>
                                        <span className="text-slate-500 mr-2">{entry.time}</span>
                                        {entry.message}
                                    </p>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

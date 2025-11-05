
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Server, Wallet, Activity, Bitcoin, Coins, CheckCircle, Loader2, Link2, Unlink2, ArrowDownToLine } from 'lucide-react';

const WBTC_PRICE = 98500.00;
// The following constants are for a non-functional placeholder and are not used.
// const WBTC_CONTRACT_ADDRESS = '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599';
// const WBTC_DECIMALS = 8;
// const ERC20_ABI = ["function transfer(address to, uint amount) returns (bool)"];

export default function NodeMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [serverStatus, setServerStatus] = useState('Disconnected');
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

  const connectToServer = () => {
    addLog('Connecting to mining server...', 'info');
    setServerStatus('Connecting');

    setTimeout(() => {
        setServerStatus('Connected');
        addLog('Successfully connected to mining server. Mining started.', 'success');
        
        miningIntervalRef.current = setInterval(() => {
            const randomReward = (Math.random() * 0.0001).toFixed(8);
            setBalance(prevBalance => {
              const newBalance = prevBalance + parseFloat(randomReward);
              addLog(`Received block reward: +${randomReward} WBTC`, 'info');
              return newBalance;
            });
        }, 3000); // Simulate reward every 3 seconds
    }, 2000); // Simulate connection time
  };

  const disconnectFromServer = () => {
    if (miningIntervalRef.current) {
        clearInterval(miningIntervalRef.current);
        miningIntervalRef.current = null;
    }
    setServerStatus('Disconnected');
    addLog('Disconnected from mining server.', 'warn');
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
    // This page simulates a connection to a Node.js server, but the balance is not real.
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

  const getStatusColor = () => {
      switch(serverStatus) {
          case 'Connected': return 'text-green-400';
          case 'Connecting': return 'text-yellow-400';
          default: return 'text-red-400';
      }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-black p-4 md:p-6 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-sky-400 bg-clip-text text-transparent mb-2">
            Node.js Server Miner
          </h1>
          <p className="text-slate-400 text-lg">
            Simulate a persistent mining connection to a Node.js backend server.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between text-slate-200">
                            <div className="flex items-center gap-2">
                                <Server className="w-6 h-6 text-blue-400"/>
                                Server Control
                            </div>
                             <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${getStatusColor().replace('text-', 'bg-')}`} />
                                <span className={`text-sm font-medium ${getStatusColor()}`}>{serverStatus}</span>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex gap-4">
                        <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={connectToServer} disabled={serverStatus === 'Connected' || serverStatus === 'Connecting'}>
                            <Link2 className="w-4 h-4 mr-2"/> Connect to Server
                        </Button>
                        <Button variant="destructive" className="w-full" onClick={disconnectFromServer} disabled={serverStatus !== 'Connected'}>
                            <Unlink2 className="w-4 h-4 mr-2"/> Disconnect
                        </Button>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <Activity className="w-6 h-6 text-blue-400"/> Server Log
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80 overflow-y-auto p-4 bg-slate-900 rounded-md border border-slate-600 font-mono text-xs text-slate-300">
                            <AnimatePresence>
                                {log.map((l, i) => (
                                    <motion.p 
                                      key={i}
                                      initial={{ opacity: 0, y: -10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      className={`whitespace-pre-wrap ${l.type === 'error' ? 'text-red-400' : l.type === 'success' ? 'text-green-400' : ''}`}
                                    >
                                        <span className="text-slate-500 mr-2">{l.time}</span>
                                        {l.message}
                                    </motion.p>
                                ))}
                            </AnimatePresence>
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="space-y-6">
                 <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <Bitcoin className="w-6 h-6 text-orange-400"/> Balance & Withdrawal
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-slate-400">Mined WBTC Balance</p>
                            <p className="text-3xl font-bold text-blue-400 font-mono">{balance.toFixed(8)}</p>
                            <p className="text-sm text-slate-400">~${(balance * WBTC_PRICE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>

                        {isWalletConnected ? (
                            <div className="space-y-4 pt-4 border-t border-slate-700">
                                <Input type="number" placeholder="Amount to withdraw" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} className="bg-slate-800 border-slate-600"/>
                                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleWithdraw} disabled={isWithdrawing || serverStatus !== 'Connected'}>
                                    {isWithdrawing ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <ArrowDownToLine className="w-4 h-4 mr-2"/>}
                                    Withdraw WBTC
                                </Button>
                                {withdrawalStatus && (
                                    <Alert className={withdrawalStatus.type === 'success' ? 'border-green-500/30 text-green-400' : 'border-red-500/30 text-red-400'}>
                                        <AlertDescription>{withdrawalStatus.text}</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        ) : (
                            <Button className="w-full" onClick={connectWallet}>
                                <Wallet className="w-4 h-4 mr-2"/> Connect Wallet to Withdraw
                            </Button>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
      </div>
    </div>
  );
}

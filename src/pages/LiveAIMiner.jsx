
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Cpu, Wallet, Activity, Bitcoin, Coins, Dog, Loader2, Zap, Brain, Power, PowerOff, Shield, Server, ArrowDownToLine } from 'lucide-react';

// --- (START) SIMULATED BACKEND LOGIC ---
const FAKE_BACKEND_STATE = {
    isMining: false,
    aiModel: {
        status: 'idle', 
        accuracy: 0,
        lastTrained: null,
    },
    balances: {
        WBTC: 0.00000000,
        WETH: 0.00000000,
        DOGE: 0.00000000,
    },
    log: []
};

const listeners = new Set();
const broadcast = (data) => listeners.forEach(listener => listener(data));
const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

let miningInterval = null;
function startMiningSimulation() {
    if (miningInterval) return;
    FAKE_BACKEND_STATE.isMining = true;
    broadcast({ type: 'status', isMining: true });
    addLog('Mining process started.', 'success');

    miningInterval = setInterval(() => {
        const boost = FAKE_BACKEND_STATE.aiModel.accuracy > 80 ? 2.5 : 1;
        const btcReward = 0.00001234 * boost;
        const ethReward = 0.00023456 * boost;
        const dogeReward = 5.12345678 * boost;

        FAKE_BACKEND_STATE.balances.WBTC += btcReward;
        FAKE_BACKEND_STATE.balances.WETH += ethReward;
        FAKE_BACKEND_STATE.balances.DOGE += dogeReward;

        addLog(`Mined Block | Rewards: +${btcReward.toFixed(8)} WBTC, +${ethReward.toFixed(8)} WETH, +${dogeReward.toFixed(8)} DOGE`, 'info');
        broadcast({ type: 'balances', balances: FAKE_BACKEND_STATE.balances });
    }, 2000);
}

function stopMiningSimulation() {
    if (miningInterval) {
        clearInterval(miningInterval);
        miningInterval = null;
    }
    FAKE_BACKEND_STATE.isMining = false;
    broadcast({ type: 'status', isMining: false });
    addLog('Mining process stopped.', 'warning');
}

function trainAIModel() {
    FAKE_BACKEND_STATE.aiModel.status = 'training';
    addLog('AI model training initiated. Please wait...', 'info');
    broadcast({ type: 'ai_status', status: 'training', accuracy: FAKE_BACKEND_STATE.aiModel.accuracy });

    setTimeout(() => {
        FAKE_BACKEND_STATE.aiModel.status = 'active';
        FAKE_BACKEND_STATE.aiModel.accuracy = 85 + Math.random() * 14; // 85% to 99%
        FAKE_BACKEND_STATE.aiModel.lastTrained = new Date();
        addLog(`AI model training complete. New Accuracy: ${FAKE_BACKEND_STATE.aiModel.accuracy.toFixed(2)}%`, 'success');
        broadcast({ 
            type: 'ai_status', 
            status: 'active', 
            accuracy: FAKE_BACKEND_STATE.aiModel.accuracy,
            lastTrained: FAKE_BACKEND_STATE.aiModel.lastTrained,
        });
    }, 5000);
}

function addLog(message, type) {
    const newLog = { message, type, time: new Date().toLocaleTimeString() };
    FAKE_BACKEND_STATE.log.unshift(newLog);
    FAKE_BACKEND_STATE.log = FAKE_BACKEND_STATE.log.slice(0, 100);
    broadcast({ type: 'log', log: FAKE_BACKEND_STATE.log });
}
// --- (END) SIMULATED BACKEND LOGIC ---


export default function LiveAIMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [cryptoBalances, setCryptoBalances] = useState(FAKE_BACKEND_STATE.balances);
  const [isMining, setIsMining] = useState(FAKE_BACKEND_STATE.isMining);
  const [aiModel, setAiModel] = useState(FAKE_BACKEND_STATE.aiModel);
  const [log, setLog] = useState(FAKE_BACKEND_STATE.log);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAsset, setWithdrawAsset] = useState('WBTC');
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalMessage, setWithdrawalMessage] = useState({ type: '', text: '' });
  
  const checkWalletConnection = useCallback(async () => {
    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
                setIsWalletConnected(true);
                setWalletAddress(accounts[0]);
            } else {
                setIsWalletConnected(false);
                setWalletAddress("");
            }
        } catch (error) {
            console.error("Error checking wallet connection:", error);
            setIsWalletConnected(false);
        }
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) return;
    
    checkWalletConnection();

    const handleUpdate = (data) => {
        if (data.type === 'balances') setCryptoBalances({...data.balances});
        if (data.type === 'status') setIsMining(data.isMining);
        if (data.type === 'ai_status') setAiModel({...data, lastTrained: data.lastTrained });
        if (data.type === 'log') setLog([...data.log]);
    };

    const unsubscribe = subscribe(handleUpdate);
    
    // Initial sync
    setCryptoBalances({...FAKE_BACKEND_STATE.balances});
    setIsMining(FAKE_BACKEND_STATE.isMining);
    setAiModel({...FAKE_BACKEND_STATE.aiModel});
    setLog([...FAKE_BACKEND_STATE.log]);


    return () => unsubscribe();
  }, [isAuthorized, checkWalletConnection]);

  const connectWallet = async () => {
    if (!window.ethereum) {
        setWithdrawalMessage({ type: 'error', text: 'MetaMask is not installed.' });
        return;
    }
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
            setIsWalletConnected(true);
            setWalletAddress(accounts[0]);
        }
    } catch (e) {
        console.error("Could not connect wallet:", e);
        setWithdrawalMessage({ type: 'error', text: 'Wallet connection failed.' });
    }
  };

  const handleWithdraw = async () => {
    // This function is a placeholder. The mining on this page is a simulation,
    // and the balance is not real. A real withdrawal requires a secure,
    // backend-verified process which is not implemented here.
    // The previous code was attempting a real transaction, causing the page to crash.
    setWithdrawalMessage({ type: 'error', text: 'Withdrawal is a placeholder in this simulation.' });
  };

  const toggleAIMining = async (shouldMine) => {
    if (shouldMine) {
      startMiningSimulation();
    } else {
      stopMiningSimulation();
    }
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
        setIsAuthorized(true);
        window.miningAccessGranted = true;
    }} />;
  }
  
  const getAIStatusColor = (status) => {
    switch (status) {
        case 'active': return 'text-green-400';
        case 'training': return 'text-yellow-400';
        default: return 'text-slate-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-sky-950 to-black p-4 md:p-6 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent mb-2">
            Live AI Miner
          </h1>
          <p className="text-slate-400 text-lg">
            Live simulation of an AI-enhanced multi-asset cryptocurrency miner.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
                {/* AI Control Card */}
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between text-slate-200">
                            <div className="flex items-center gap-2">
                                <Brain className="w-6 h-6 text-sky-400"/>
                                AI Optimization Engine
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${getAIStatusColor(aiModel.status).replace('text-', 'bg-')}`} />
                                <span className={`text-sm font-medium capitalize ${getAIStatusColor(aiModel.status)}`}>{aiModel.status}</span>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-4">
                        <Button 
                            className="w-full bg-sky-600 hover:bg-sky-700" 
                            onClick={() => trainAIModel()} 
                            disabled={aiModel.status === 'training'}>
                            {aiModel.status === 'training' ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Zap className="w-4 h-4 mr-2"/>}
                            Train AI
                        </Button>
                        {!isMining ? (
                            <Button 
                                className="w-full bg-green-600 hover:bg-green-700" 
                                onClick={() => toggleAIMining(true)}
                                disabled={aiModel.status !== 'active'}>
                                <Power className="w-4 h-4 mr-2"/> Start Mining
                            </Button>
                        ) : (
                            <Button 
                                variant="destructive" 
                                className="w-full" 
                                onClick={() => toggleAIMining(false)}>
                                <PowerOff className="w-4 h-4 mr-2"/> Stop Mining
                            </Button>
                        )}
                    </CardContent>
                    <CardContent>
                         {aiModel.status === 'active' && (
                            <Alert className="border-green-500/30 text-green-300">
                                <AlertDescription>
                                    AI active with {aiModel.accuracy.toFixed(2)}% efficiency. Mining rewards boosted by 150%.
                                </AlertDescription>
                            </Alert>
                        )}
                        {aiModel.status === 'idle' && (
                             <Alert variant="destructive" className="border-yellow-500/30 text-yellow-300">
                                <AlertDescription>
                                    AI is idle. Train the model to boost mining efficiency.
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>

                {/* Log Card */}
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <Activity className="w-6 h-6 text-sky-400"/> Live Mining Log
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80 overflow-y-auto p-4 bg-slate-900 rounded-md border border-slate-600 font-mono text-xs text-slate-300">
                            <AnimatePresence>
                                {log.map((l, i) => (
                                    <motion.p 
                                      key={l.time + i}
                                      initial={{ opacity: 0, y: -10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      className={`whitespace-pre-wrap ${l.type === 'error' ? 'text-red-400' : l.type === 'success' ? 'text-green-400' : l.type === 'warning' ? 'text-yellow-400' : ''}`}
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
            
            {/* Right Column */}
            <div className="space-y-6">
                 {/* Balances Card */}
                 <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <Wallet className="w-6 h-6 text-sky-400"/> Mined Balances
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-700">
                                    <TableHead className="text-slate-300">Asset</TableHead>
                                    <TableHead className="text-right text-slate-300">Balance</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {Object.entries(cryptoBalances).map(([symbol, balance]) => (
                                    <TableRow key={symbol} className="border-slate-800">
                                        <TableCell className="font-medium text-slate-300">{symbol}</TableCell>
                                        <TableCell className="text-right font-mono text-sky-300">{balance.toFixed(8)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                
                {/* Withdrawal Card */}
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <ArrowDownToLine className="w-6 h-6 text-sky-400"/> Withdrawal
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isWalletConnected ? (
                            <>
                                <div className="grid grid-cols-3 gap-2">
                                     <Input 
                                        type="number" 
                                        placeholder="Amount" 
                                        value={withdrawAmount} 
                                        onChange={(e) => setWithdrawAmount(e.target.value)} 
                                        className="col-span-2 bg-slate-800 border-slate-600"
                                     />
                                      <select
                                        value={withdrawAsset}
                                        onChange={(e) => setWithdrawAsset(e.target.value)}
                                        className="bg-slate-800 border border-slate-600 rounded-md text-slate-200 text-sm focus:ring-2 focus:ring-sky-500"
                                      >
                                        {Object.keys(FAKE_BACKEND_STATE.balances).map(asset => (
                                          <option key={asset} value={asset}>{asset}</option>
                                        ))}
                                      </select>
                                </div>
                                <Button 
                                    className="w-full bg-sky-600 hover:bg-sky-700" 
                                    onClick={handleWithdraw} 
                                    disabled={true}> {/* Changed to always disabled for simulation */}
                                    {isWithdrawing ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : null}
                                    Withdraw {withdrawAsset}
                                </Button>
                                {withdrawalMessage.text && (
                                    <Alert className={withdrawalMessage.type === 'success' ? 'border-green-500/30 text-green-400' : withdrawalMessage.type === 'error' ? 'border-red-500/30 text-red-400' : 'border-blue-500/30 text-blue-400'}>
                                        <AlertDescription>{withdrawalMessage.text}</AlertDescription>
                                    </Alert>
                                )}
                            </>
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

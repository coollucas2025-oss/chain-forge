
import React, { useState, useEffect, useCallback } from 'react';
// REMOVED: import { ethers } from 'ethers';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, Wallet, Activity, Bitcoin, Coins, Dog, Loader2, Zap, Power, PowerOff, Shield, Server, ArrowDownToLine, Eye } from 'lucide-react';

// --- (START) SIMULATED BACKEND LOGIC ---
const FAKE_BACKEND_STATE = {
    isMining: false,
    anomalyModel: {
        status: 'idle', // idle, training, active
        accuracy: 0,
        lastTrained: null,
    },
    balances: {
        WBTC: 0.00000000,
        WETH: 0.00000000,
        DOGE: 0.00000000,
    },
    anomalies: []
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
    miningInterval = setInterval(() => {
        // Simulate anomaly detection
        if (Math.random() < 0.1 && FAKE_BACKEND_STATE.anomalyModel.status === 'active') {
            const anomaly = {
                id: Date.now(),
                type: ['High Volume', 'Unusual Gas Price', 'Flash Loan'][Math.floor(Math.random() * 3)],
                reward: Math.random() * 0.005,
                timestamp: new Date()
            };
            FAKE_BACKEND_STATE.anomalies.unshift(anomaly);
            FAKE_BACKEND_STATE.anomalies = FAKE_BACKEND_STATE.anomalies.slice(0, 10);
            FAKE_BACKEND_STATE.balances.WETH += anomaly.reward;
            broadcast({ type: 'anomaly', anomaly });
            broadcast({ type: 'balances', balances: FAKE_BACKEND_STATE.balances });
        }
    }, 2000);
}

function stopMiningSimulation() {
    if (miningInterval) {
        clearInterval(miningInterval);
        miningInterval = null;
    }
    FAKE_BACKEND_STATE.isMining = false;
    broadcast({ type: 'status', isMining: false });
}

function trainAIModel() {
    FAKE_BACKEND_STATE.anomalyModel.status = 'training';
    broadcast({ type: 'ai_status', status: 'training', accuracy: FAKE_BACKEND_STATE.anomalyModel.accuracy });

    setTimeout(() => {
        FAKE_BACKEND_STATE.anomalyModel.status = 'active';
        FAKE_BACKEND_STATE.anomalyModel.accuracy = 75 + Math.random() * 20; // 75% to 95%
        FAKE_BACKEND_STATE.anomalyModel.lastTrained = new Date();
        broadcast({ 
            type: 'ai_status', 
            status: 'active', 
            accuracy: FAKE_BACKEND_STATE.anomalyModel.accuracy,
            lastTrained: FAKE_BACKEND_STATE.anomalyModel.lastTrained,
        });
    }, 4000);
}
// --- (END) SIMULATED BACKEND LOGIC ---


// REMOVED: Unused constants for broken withdrawal logic
// const TOKEN_ADDRESSES = {
//     WBTC: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
//     WETH: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
//     DOGE: '0xba2ae424d960c26247dd6c32edc70b295c744c43', 
// };

// const ERC20_ABI = ["function transfer(address to, uint amount) returns (bool)"];

export default function PredictiveMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [cryptoBalances, setCryptoBalances] = useState(FAKE_BACKEND_STATE.balances);
  const [isMining, setIsMining] = useState(FAKE_BACKEND_STATE.isMining);
  const [aiModel, setAiModel] = useState(FAKE_BACKEND_STATE.anomalyModel);
  const [anomalies, setAnomalies] = useState(FAKE_BACKEND_STATE.anomalies);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAsset, setWithdrawAsset] = useState('WETH');
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalMessage, setWithdrawalMessage] = useState({ type: '', text: '' });
  
  // REMOVED: Unused TOKEN_DECIMALS constant
  // const TOKEN_DECIMALS = {
  //     WBTC: 8, WETH: 18, DOGE: 8
  // };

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
        if (data.type === 'balances') setCryptoBalances(data.balances);
        if (data.type === 'status') setIsMining(data.isMining);
        if (data.type === 'ai_status') setAiModel({ status: data.status, accuracy: data.accuracy, lastTrained: data.lastTrained });
        if (data.type === 'anomaly') setAnomalies(prev => [data.anomaly, ...prev].slice(0, 10));
    };

    const unsubscribe = subscribe(handleUpdate);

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
    setIsWithdrawing(true);
    setWithdrawalMessage({ type: 'error', text: 'Withdrawal is a placeholder in this simulation and not yet functional.' });
    
    // Simulate some delay for UI feedback
    setTimeout(() => {
        setIsWithdrawing(false);
        setWithdrawAmount("");
    }, 1500);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-black p-4 md:p-6 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent mb-2">
            Predictive Anomaly Miner
          </h1>
          <p className="text-slate-400 text-lg">
            Utilize an AI model to detect and profit from blockchain transaction anomalies.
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
                                <Brain className="w-6 h-6 text-purple-400"/>
                                AI Anomaly Engine
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${getAIStatusColor(aiModel.status).replace('text-', 'bg-')}`} />
                                <span className={`text-sm font-medium capitalize ${getAIStatusColor(aiModel.status)}`}>{aiModel.status}</span>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-4">
                        <Button 
                            className="w-full bg-purple-600 hover:bg-purple-700" 
                            onClick={() => trainAIModel()} 
                            disabled={aiModel.status === 'training'}>
                            {aiModel.status === 'training' ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Zap className="w-4 h-4 mr-2"/>}
                            Train AI Model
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
                            <div className="text-center text-sm text-green-400 p-2 bg-green-900/20 rounded-md">
                                AI active with {aiModel.accuracy.toFixed(2)}% prediction accuracy.
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Anomaly Log Card */}
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <Eye className="w-6 h-6 text-purple-400"/> Anomaly Log
                        </CardTitle>
                        <CardDescription>Live feed of detected and exploited anomalies.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80 overflow-y-auto pr-4">
                             <AnimatePresence>
                                {anomalies.map((anomaly) => (
                                    <motion.div 
                                        key={anomaly.id}
                                        layout
                                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="mb-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700"
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <Badge variant="outline" className="border-purple-400/50 text-purple-300">{anomaly.type}</Badge>
                                                <p className="text-sm text-slate-300">Reward: <span className="font-mono text-green-400">+{anomaly.reward.toFixed(6)} WETH</span></p>
                                            </div>
                                            <p className="text-xs text-slate-500">{anomaly.timestamp.toLocaleTimeString()}</p>
                                        </div>
                                    </motion.div>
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
                            <Wallet className="w-6 h-6 text-purple-400"/> Mined Balances
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {Object.entries(cryptoBalances).map(([symbol, balance]) => (
                            <div key={symbol} className="flex justify-between items-center">
                                <span className="text-slate-300 font-medium">{symbol}</span>
                                <span className="font-mono text-purple-300">{balance.toFixed(8)}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
                
                {/* Withdrawal Card */}
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <ArrowDownToLine className="w-6 h-6 text-purple-400"/> Withdrawal
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isWalletConnected ? (
                            <>
                                <div className="flex gap-2">
                                     <Input 
                                        type="number" 
                                        placeholder="Amount" 
                                        value={withdrawAmount} 
                                        onChange={(e) => setWithdrawAmount(e.target.value)} 
                                        className="bg-slate-800 border-slate-600"
                                     />
                                </div>
                                <Button 
                                    className="w-full bg-purple-600 hover:bg-purple-700" 
                                    onClick={handleWithdraw} 
                                    disabled={isWithdrawing}>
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
                         <div className="text-xs text-slate-500 text-center pt-2">Withdrawals are for WETH earned from anomalies.</div>
                    </CardContent>
                </Card>
            </div>
        </div>
      </div>
    </div>
  );
}


import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Trophy, Wallet, Activity, DollarSign, Power, PowerOff, Award, Loader2, ArrowDownToLine, Send, AlertTriangle, Bitcoin, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ASSET_CONFIG = {
    WBTC: { name: 'Wrapped Bitcoin', price: 98500.00, baseReward: 0.0001, bonus: 0.00002 },
    WETH: { name: 'Wrapped Ether', price: 3450.00, baseReward: 0.003, bonus: 0.0005 }
};

export default function FreeFlowProtocolEducational() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isTransacting, setIsTransacting] = useState(false);
  const [isMining, setIsMining] = useState(false);
  const [balance, setBalance] = useState(0);
  const [log, setLog] = useState([]);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' });
  const [asset, setAsset] = useState('WBTC');

  const addLog = (message, type = 'info') => {
    setLog(prev => [{ message, type, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 100)]);
  };

  const connectWallet = async () => {
    if (!window.ethereum) return addLog("MetaMask is not installed.", 'error');
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
            setIsWalletConnected(true);
            addLog(`Wallet connected: ${accounts[0].substring(0, 6)}...`, 'success');
        }
    } catch (e) { addLog("Wallet connection failed.", 'error'); }
  };

  const handleToggleMining = () => {
    setIsMining(!isMining);
    if (!isMining) addLog(`Protocol activated for ${asset}.`, 'info');
    else addLog('Protocol paused.', 'warn');
  };

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!withdrawAmount || amount <= 0 || amount > balance) return setWithdrawalStatus({ state: 'error', message: 'Invalid withdrawal amount.' });

    setIsTransacting(true);
    setWithdrawalStatus({ state: 'info', message: 'Processing withdrawal... (Simulated)' });
    setTimeout(() => {
        setBalance(prev => prev - amount);
        setWithdrawAmount("");
        setWithdrawalStatus({ state: 'success', message: `Withdrawal of ${amount} ${asset} confirmed!` });
        addLog(`Withdrawal successful: ${amount} ${asset}.`, 'success');
        setIsTransacting(false);
    }, 3000);
  };

  useEffect(() => {
    let interval;
    if (isMining) {
      interval = setInterval(() => {
        const assetInfo = ASSET_CONFIG[asset];
        let reward = assetInfo.baseReward;
        let logMsg = `Standard protocol cycle. Earning: +${reward.toFixed(8)} ${asset}`;
        if(Math.random() < 0.2) {
          reward += assetInfo.bonus;
          logMsg = `High-yield cycle! Bonus earning: +${reward.toFixed(8)} ${asset}`;
        }
        setBalance(prev => prev + reward);
        addLog(logMsg, 'info');
      }, 3200);
    }
    return () => clearInterval(interval);
  }, [isMining, asset]);

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  const assetInfo = ASSET_CONFIG[asset];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto space-y-8">
            <header>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent flex items-center gap-3">
                    <Trophy className="w-8 h-8" />
                    FreeFlow Protocol
                </h1>
                <p className="text-slate-400 mt-2 text-lg">A dynamic protocol for earning either WBTC or WETH with bonus cycles.</p>
            </header>
            
            <AnimatePresence>
            {(withdrawalStatus.message || statusMessage) && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-4">
                    <Alert className={ withdrawalStatus.state === 'success' ? 'border-green-500/50 bg-green-900/30 text-green-300' : withdrawalStatus.state === 'error' ? 'border-red-500/50 bg-red-900/30 text-red-300' : 'border-blue-500/50 bg-blue-900/30 text-blue-300'}>
                        {isTransacting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Activity className="h-4 w-4" />}
                        <AlertDescription>{withdrawalStatus.message || statusMessage}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
            </AnimatePresence>

              <div className="grid lg:grid-cols-3 gap-8">
                 <div className="lg:col-span-1 space-y-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                            <CardHeader><CardTitle className="text-slate-200 text-xl flex items-center gap-2"><Activity className="w-5 h-5 text-amber-400" />Live Balance</CardTitle></CardHeader>
                            <CardContent>
                               <p className="text-4xl font-mono font-bold text-white flex items-center gap-3">
                                   {asset === 'WBTC' ? <Bitcoin className="w-9 h-9 text-yellow-400" /> : <Coins className="w-9 h-9 text-slate-400" />}
                                   {balance.toFixed(8)}
                               </p>
                               <p className="text-slate-400 text-lg font-semibold mt-2">~${(balance * assetInfo.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                         <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                            <CardHeader><CardTitle className="text-slate-200 text-xl flex items-center gap-2"><Wallet className="w-5 h-5 text-amber-400" />Controls & Wallet</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <Tabs value={asset} onValueChange={(v) => { if(!isMining) setAsset(v); }} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="WBTC" disabled={isMining}>Earn WBTC</TabsTrigger>
                                        <TabsTrigger value="WETH" disabled={isMining}>Earn WETH</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                                <Button onClick={handleToggleMining} className={`w-full h-11 text-base ${isMining ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}>
                                    {isMining ? <PowerOff className="w-5 h-5 mr-2"/> : <Power className="w-5 h-5 mr-2"/>}
                                    {isMining ? 'Deactivate Protocol' : 'Activate Protocol'}
                                </Button>
                                <Button onClick={connectWallet} disabled={isWalletConnected} className="w-full h-11 text-base" variant="outline">
                                    {isWalletConnected ? `${walletAddress.substring(0,6)}...${walletAddress.substring(38)}` : 'Connect Wallet'}
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                         <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                            <CardHeader><CardTitle className="text-slate-200 text-xl flex items-center gap-2"><ArrowDownToLine className="w-5 h-5 text-amber-400" />Withdraw Earnings</CardTitle></CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <Input type="number" placeholder={`Amount in ${asset}`} value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} className="bg-slate-800 border-slate-700 h-11" disabled={isTransacting}/>
                                    <Button onClick={handleWithdraw} disabled={isTransacting || !isWalletConnected || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > balance} className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 h-11 text-base">
                                        {isTransacting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Send className="w-5 h-5 mr-2" />}
                                        {isTransacting ? 'Sending...' : `Withdraw ${asset}`}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
                 <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2">
                    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl h-full">
                        <CardHeader><CardTitle className="text-slate-200 text-xl">Live Log Stream</CardTitle></CardHeader>
                        <CardContent><div className="bg-black/50 rounded-lg p-4 h-[calc(100vh-20rem)] min-h-[500px] overflow-y-auto font-mono text-sm border border-slate-800">{log.map((entry, index) => (<p key={index} className={`whitespace-pre-wrap ${entry.type === 'error' ? 'text-red-400' : 'text-slate-300'}`}><span className="text-slate-500 mr-2">{entry.time}</span>{entry.message}</p>))}</div></CardContent>
                    </Card>
                 </motion.div>
              </div>
        </motion.div>
    </div>
  );
}

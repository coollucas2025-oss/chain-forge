
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Sigma, Wallet, Activity, Loader2, Link2, Unlink2, ArrowDownToLine, Send, CheckCircle, Bitcoin, Coins } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ASSET_CONFIG = {
    WBTC: { name: 'Wrapped Bitcoin', price: 98500.00, reward: 0.00005 },
    WETH: { name: 'Wrapped Ether', price: 3450.00, reward: 0.001 }
};

export default function PythonMinerEducational() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [scriptStatus, setScriptStatus] = useState('Disconnected');
  const [balance, setBalance] = useState(0);
  const [log, setLog] = useState([]);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalStatus, setWithdrawalStatus] = useState(null);
  const [asset, setAsset] = useState('WETH'); // Default to WETH for this miner

  const miningIntervalRef = useRef(null);

  const addLog = (message, type = 'info') => {
    setLog(prev => [{ message, type, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 100)]);
  };

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) return addLog("MetaMask is not installed.", 'error');
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
            setIsWalletConnected(true);
            setWalletAddress(accounts[0]);
            addLog(`Wallet connected: ${accounts[0].substring(0, 6)}...`, 'success');
        } else {
            setIsWalletConnected(false);
            setWalletAddress("");
        }
        window.ethereum.on('accountsChanged', (newAccounts) => {
            if (newAccounts.length > 0) {
              setWalletAddress(newAccounts[0]);
              addLog(`Account changed to: ${newAccounts[0].substring(0, 6)}...`, 'info');
            } else {
              setIsWalletConnected(false);
              setWalletAddress("");
              addLog("Wallet disconnected.", 'warn');
            }
        });

    } catch (e) { addLog("Wallet connection failed. Check MetaMask and network.", 'error'); }
  }, []);

  const connectToScript = () => {
    if (scriptStatus === 'Connected' || scriptStatus === 'Connecting') return;
    addLog('Connecting to Python mining script...', 'info');
    setScriptStatus('Connecting');
    setTimeout(() => {
      setScriptStatus('Connected');
      addLog(`Successfully connected to Python script. Hashing for ${asset} started.`, 'success');
    }, 2000);
  };

  const disconnectFromScript = () => {
    setScriptStatus('Disconnected');
    addLog('Disconnected from Python script.', 'warn');
  };

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!withdrawAmount || amount <= 0 || amount > balance) return setWithdrawalStatus({ type: 'error', text: 'Invalid withdrawal amount.' });
    
    setIsWithdrawing(true);
    setWithdrawalStatus({ type: 'info', text: 'Processing withdrawal... (Simulated)' });
    setTimeout(() => {
        setBalance(prev => prev - amount);
        setWithdrawAmount("");
        setWithdrawalStatus({ type: 'success', text: `Withdrawal of ${amount} ${asset} confirmed!` });
        addLog(`Withdrawal successful: ${amount} ${asset}.`, 'success');
        setIsWithdrawing(false);
    }, 3000);
  };
  
  useEffect(() => {
    if (scriptStatus === 'Connected') {
       miningIntervalRef.current = setInterval(() => {
          const reward = ASSET_CONFIG[asset].reward;
          setBalance(prevBalance => prevBalance + reward);
          addLog(`Hash solved. Reward: +${reward.toFixed(8)} ${asset}`, 'info');
      }, 2500);
    } else {
        clearInterval(miningIntervalRef.current);
    }
    return () => clearInterval(miningIntervalRef.current);
  }, [scriptStatus, asset]);
  
  useEffect(() => {
    if (isAuthorized) connectWallet();
  }, [isAuthorized, connectWallet]);

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }
  
  const assetInfo = ASSET_CONFIG[asset];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto space-y-8"
      >
          <header>
              <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3">
                        <Sigma className="w-8 h-8" />
                        Python-Powered Miner
                    </h1>
                    <p className="text-slate-400 mt-2 text-lg">
                        Simulated mining of WBTC or WETH with a Python script interface.
                    </p>
                  </div>
                  <Badge variant="outline" className={`text-base px-4 py-2 border-2 ${
                      scriptStatus === 'Connected' ? 'border-green-500/50 text-green-400' :
                      scriptStatus === 'Connecting' ? 'border-yellow-500/50 text-yellow-400' :
                      'border-red-500/50 text-red-400'
                  }`}>
                      {scriptStatus}
                  </Badge>
              </div>
          </header>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                         <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2"><Activity className="w-5 h-5 text-cyan-400" />Live Balance</CardTitle>
                         </CardHeader>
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
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2"><Wallet className="w-5 h-5 text-cyan-400" />Controls & Wallet</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <Tabs value={asset} onValueChange={(v) => { if(scriptStatus !== 'Connected') setAsset(v); }} className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="WBTC" disabled={scriptStatus === 'Connected'}>Mine WBTC</TabsTrigger>
                                    <TabsTrigger value="WETH" disabled={scriptStatus === 'Connected'}>Mine WETH</TabsTrigger>
                                </TabsList>
                            </Tabs>
                            <div className="flex gap-4">
                                <Button onClick={connectToScript} disabled={scriptStatus === 'Connected' || scriptStatus === 'Connecting'} className="w-full bg-blue-600 hover:bg-blue-700 h-11 text-base"><Link2 className="w-5 h-5 mr-2"/>Connect Script</Button>
                                <Button onClick={disconnectFromScript} disabled={scriptStatus !== 'Connected'} variant="destructive" className="w-full h-11 text-base"><Unlink2 className="w-5 h-5 mr-2"/>Disconnect</Button>
                            </div>
                            <Button onClick={connectWallet} disabled={isWalletConnected} className="w-full h-11 text-base" variant="outline">
                                {isWalletConnected ? `${walletAddress.substring(0,6)}...${walletAddress.substring(38)}` : 'Connect Wallet'}
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2"><ArrowDownToLine className="w-5 h-5 text-cyan-400" />Withdraw Funds</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <Input 
                                    type="number" 
                                    placeholder={`Amount in ${asset}`}
                                    value={withdrawAmount} 
                                    onChange={e => setWithdrawAmount(e.target.value)} 
                                    className="bg-slate-800 border-slate-700 h-11"
                                    disabled={isWithdrawing}
                                />
                                <Button 
                                    onClick={handleWithdraw} 
                                    disabled={isWithdrawing || !isWalletConnected || scriptStatus !== 'Connected' || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > balance} 
                                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-11 text-base"
                                >
                                    {isWithdrawing ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Send className="w-5 h-5 mr-2" />}
                                    {isWithdrawing ? 'Sending Transaction...' : `Withdraw ${asset}`}
                                </Button>
                            </div>
                            <AnimatePresence>
                            {withdrawalStatus && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-4">
                                <Alert className={`${withdrawalStatus.type === 'error' ? 'border-red-500/50 bg-red-900/30 text-red-300' : 'border-green-500/50 bg-green-900/30 text-green-300'}`}>
                                    <AlertDescription className="flex items-center gap-2">
                                        {withdrawalStatus.type === 'success' ? <CheckCircle className="w-4 h-4"/> : null}
                                        {withdrawalStatus.text}
                                    </AlertDescription>
                                </Alert>
                                </motion.div>
                            )}
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl h-full">
                    <CardHeader>
                       <CardTitle className="text-slate-200 text-xl">Live Log Stream</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-black/50 rounded-lg p-4 h-[calc(100vh-20rem)] min-h-[500px] overflow-y-auto font-mono text-sm border border-slate-800">
                            {log.map((entry, index) => (
                                <p key={index} className={`whitespace-pre-wrap ${
                                    entry.type === 'error' ? 'text-red-400' :
                                    entry.type === 'success' ? 'text-green-400' :
                                    entry.type === 'warn' ? 'text-yellow-400' :
                                    'text-slate-300'
                                }`}>
                                    <span className="text-slate-500 mr-2">{entry.time}</span>
                                    {entry.message}
                                </p>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
          </div>
      </motion.div>
    </div>
  );
}

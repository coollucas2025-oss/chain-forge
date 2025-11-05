
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from "@/components/ui/progress";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Droplets, Wallet, Activity, Loader2, Send, CheckCircle, Bitcoin, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ASSET_CONFIG = {
    WBTC: { name: 'Wrapped Bitcoin', price: 98500.00, dripAmount: 0.05, time: 20 },
    WETH: { name: 'Wrapped Ether', price: 3450.00, dripAmount: 1.5, time: 20 }
};

export default function LargeAmountFaucetEducational() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [balance, setBalance] = useState(0);
  const [isDripping, setIsDripping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: 'idle', text: '' });
  const [asset, setAsset] = useState('WBTC');

  const handleDrip = () => {
    setIsDripping(true);
    setProgress(0);
    setStatusMessage({ type: 'info', text: `Faucet activated! Dripping ${ASSET_CONFIG[asset].dripAmount} ${asset}...` });
    const dripTime = ASSET_CONFIG[asset].time * 1000;
    
    const interval = setInterval(() => {
        setProgress(p => {
            const newProgress = p + (100 / (dripTime/100));
            if (newProgress >= 100) {
                clearInterval(interval);
                setBalance(prev => prev + ASSET_CONFIG[asset].dripAmount);
                setIsDripping(false);
                setStatusMessage({ type: 'success', text: `Successfully received ${ASSET_CONFIG[asset].dripAmount} ${asset}!` });
                return 100;
            }
            return newProgress;
        });
    }, 100);
  };
  
  const connectWallet = async () => {
    if (!window.ethereum) return setStatusMessage({ type: 'error', text: 'MetaMask is not installed.'});
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
            setIsWalletConnected(true);
            setStatusMessage({ type: 'success', text: `Wallet connected.` });
        }
    } catch (e) { setStatusMessage({ type: 'error', text: 'Wallet connection failed.'}); }
  };
  
  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!withdrawAmount || amount <= 0 || amount > balance) return setStatusMessage({ type: 'error', text: 'Invalid withdrawal amount.'});
    
    setIsWithdrawing(true);
    setStatusMessage({ type: 'info', text: 'Processing withdrawal... (Simulated)' });
    setTimeout(() => {
        setBalance(prev => prev - amount);
        setWithdrawAmount("");
        setStatusMessage({ type: 'success', text: `Withdrawal of ${amount} ${asset} confirmed!` });
        setIsWithdrawing(false);
    }, 2500);
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  
  const assetInfo = ASSET_CONFIG[asset];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8 flex items-center justify-center">
      <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl"
      >
        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl shadow-2xl shadow-indigo-500/10">
           <CardHeader className="border-b border-slate-800 text-center p-6">
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-300 bg-clip-text text-transparent flex items-center justify-center gap-3">
                  <Droplets className="w-8 h-8" />
                  Large Amount Faucet
              </CardTitle>
              <p className="text-slate-400 mt-2 text-lg">Claim a large simulated amount of WBTC or WETH from the faucet.</p>
           </CardHeader>
           <CardContent className="p-6 md:p-8 space-y-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="bg-slate-800/40 border-slate-700 text-center">
                      <CardHeader><CardTitle className="text-slate-200 text-xl flex items-center justify-center gap-2"><Activity className="w-5 h-5 text-indigo-400" />Your Balance</CardTitle></CardHeader>
                      <CardContent className="pb-6">
                         <p className="text-5xl font-mono font-bold text-white flex items-center justify-center gap-3">
                             {asset === 'WBTC' ? <Bitcoin className="w-10 h-10 text-yellow-400" /> : <Coins className="w-10 h-10 text-slate-400" />}
                             {balance.toFixed(8)}
                         </p>
                         <p className="text-slate-400 text-xl font-semibold mt-2">~${(balance * assetInfo.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
                      </CardContent>
                  </Card>
              </motion.div>

              <Tabs value={asset} onValueChange={(v) => { if(!isDripping) setAsset(v); }} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="WBTC" disabled={isDripping}>Claim WBTC</TabsTrigger>
                      <TabsTrigger value="WETH" disabled={isDripping}>Claim WETH</TabsTrigger>
                  </TabsList>
              </Tabs>
              
              <div className="space-y-4">
                  <Button onClick={handleDrip} disabled={isDripping} size="lg" className="w-full text-lg h-14 bg-gradient-to-r from-indigo-500 to-purple-500">
                      {isDripping ? <Loader2 className="w-6 h-6 mr-2 animate-spin"/> : <Droplets className="w-6 h-6 mr-2" />}
                      {isDripping ? `Dripping ${asset}...` : `Claim ${assetInfo.dripAmount} ${asset}`}
                  </Button>
                  {isDripping && <Progress value={progress} className="w-full" />}
              </div>

              <AnimatePresence>
              {statusMessage.text && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Alert className={statusMessage.type === 'error' ? 'border-red-500/50 bg-red-900/30 text-red-300' : 'border-green-500/50 bg-green-900/30 text-green-300'}>
                      <AlertDescription>{statusMessage.text}</AlertDescription>
                  </Alert>
                  </motion.div>
              )}
              </AnimatePresence>

               <div className="grid md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
                   <div className="space-y-4">
                      <h3 className="font-semibold text-slate-300 text-center text-lg">Connect Wallet</h3>
                      <Button onClick={connectWallet} disabled={isWalletConnected} className="w-full h-11 text-base" variant="outline">
                          <Wallet className="w-5 h-5 mr-2"/>
                          {isWalletConnected ? `${walletAddress.substring(0,10)}...${walletAddress.substring(34)}` : 'Connect Your Wallet'}
                      </Button>
                   </div>
                   <div className="space-y-4">
                      <h3 className="font-semibold text-slate-300 text-center text-lg">Withdraw Balance</h3>
                      <div className="flex gap-3">
                          <Input type="number" placeholder={`Amount in ${asset}`} value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} className="bg-slate-800 border-slate-700 h-11" disabled={isWithdrawing}/>
                          <Button onClick={handleWithdraw} disabled={isWithdrawing || !isWalletConnected || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > balance} className="h-11">
                              {isWithdrawing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                          </Button>
                      </div>
                   </div>
               </div>

           </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

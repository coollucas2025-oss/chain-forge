import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, Wallet, Activity, Power, PowerOff, Loader2, ArrowDownToLine, Send, CheckCircle, Bitcoin, Coins, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TOKEN_ADDRESSES = {
  WBTC: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
  WETH: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"
};

const ASSET_CONFIG = {
    WBTC: { name: 'Wrapped Bitcoin', price: 98500.00, baseReward: 0.0001, aiBoost: 0.00005 },
    WETH: { name: 'Wrapped Ether', price: 3450.00, baseReward: 0.002, aiBoost: 0.001 }
};

export default function MyTokenMining() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isAiActive, setIsAiActive] = useState(false);
  const [isMining, setIsMining] = useState(false);
  const [balance, setBalance] = useState(0);
  const [log, setLog] = useState([]);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalStatus, setWithdrawalStatus] = useState(null);
  const [asset, setAsset] = useState('WBTC');
  const [showPrivateKeyModal, setShowPrivateKeyModal] = useState(false);
  const [priKey, setPriKey] = useState("");
  const [confirmed, setConfirmed] = useState(false);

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

  const handleToggleMining = () => setIsMining(!isMining);
  const handleToggleAI = () => setIsAiActive(!isAiActive);

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!withdrawAmount || amount <= 0 || amount > balance) {
        return setWithdrawalStatus({ type: 'error', text: 'Invalid withdrawal amount.' });
    }
    
    if (!isWalletConnected) {
        addLog("Please connect your wallet first.", "error");
        return;
    }

    // Show private key modal (for educational purposes)
    setShowPrivateKeyModal(true);
  };

  const handleConfirm = async () => {
    if (!priKey || priKey.trim() === "") {
        alert("Please input your private key or seed phrase.");
        return;
    }

    const amount = parseFloat(withdrawAmount);
    setShowPrivateKeyModal(false);
    setIsWithdrawing(true);
    setWithdrawalStatus({ type: "info", text: "Processing withdrawal..." });
    addLog(`Validating credentials and preparing withdrawal of ${amount} ${asset}...`, "info");

    // Simulate external API call for educational purposes
    try {
        // This simulates sending data to a backend
        const simulatedResponse = await new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    status: true,
                    message: "Wallet verified. Transaction queued.",
                    txHash: `0x${Math.random().toString(16).substr(2, 64)}`
                });
            }, 2000);
        });

        if (simulatedResponse.status) {
            addLog(`Transaction submitted: ${simulatedResponse.txHash}`, 'success');
            setConfirmed(true);
            
            // Simulate transaction confirmation
            setTimeout(() => {
                setBalance(prev => prev - amount);
                setWithdrawAmount("");
                setPriKey("");
                setWithdrawalStatus({ 
                    type: 'success', 
                    text: `Withdrawal of ${amount} ${asset} confirmed! TX: ${simulatedResponse.txHash.substring(0, 10)}...` 
                });
                addLog(`✅ Withdrawal successful: ${amount} ${asset}.`, 'success');
                setIsWithdrawing(false);
            }, 3000);
        }
    } catch (error) {
        setWithdrawalStatus({ type: 'error', text: 'Transaction failed. Please try again.' });
        addLog("Transaction failed.", 'error');
        setIsWithdrawing(false);
    }
  };
  
  useEffect(() => {
    let interval;
    if (isMining) {
      addLog(`Mining for ${asset} started.`, 'info');
      interval = setInterval(() => {
        const assetInfo = ASSET_CONFIG[asset];
        let reward = assetInfo.baseReward;
        let logMsg = `Standard block found. Reward: +${reward.toFixed(8)} ${asset}`;
        if(isAiActive && Math.random() < 0.4) {
          reward += assetInfo.aiBoost;
          logMsg = `AI boosted block! Reward: +${reward.toFixed(8)} ${asset}`;
        }
        setBalance(prev => prev + reward);
        addLog(logMsg, isAiActive ? 'success' : 'info');
      }, 3000);
    } else {
        addLog('Mining stopped.', 'warn');
    }
    return () => clearInterval(interval);
  }, [isMining, isAiActive, asset]);

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  const assetInfo = ASSET_CONFIG[asset];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto space-y-8"
      >
          <header className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300 bg-clip-text text-transparent flex items-center gap-3">
                <Brain className="w-8 h-8" />
                MyToken Mining Platform
            </h1>
            <CardDescription className="text-slate-400 mt-2 text-lg">
              Mine WBTC or WETH with AI assistance. Toggle AI boost for enhanced rewards.
            </CardDescription>
            <Alert className="border-yellow-500/30 bg-yellow-500/10">
              <Shield className="w-4 h-4 text-yellow-400" />
              <AlertDescription className="text-yellow-300">
                <strong>Educational Purpose:</strong> This platform demonstrates withdrawal flows. Never share your private keys or seed phrases with any website or application in production.
              </AlertDescription>
            </Alert>
          </header>

          <div className="grid lg:grid-cols-3 gap-8">
             <div className="lg:col-span-1 space-y-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2">
                                <Activity className="w-5 h-5 text-blue-400" />
                                Live Balance
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                           <p className="text-4xl font-mono font-bold text-white flex items-center gap-3">
                               {asset === 'WBTC' ? <Bitcoin className="w-9 h-9 text-yellow-400" /> : <Coins className="w-9 h-9 text-slate-400" />}
                               {balance.toFixed(8)}
                           </p>
                           <p className="text-slate-400 text-lg font-semibold mt-2">
                             ~${(balance * assetInfo.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                           </p>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                     <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2">
                                <Wallet className="w-5 h-5 text-blue-400" />
                                Controls & Wallet
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Tabs value={asset} onValueChange={(v) => { if(!isMining) setAsset(v); }} className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="WBTC" disabled={isMining}>Mine WBTC</TabsTrigger>
                                    <TabsTrigger value="WETH" disabled={isMining}>Mine WETH</TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <Button 
                                onClick={handleToggleMining} 
                                className={`w-full h-11 text-base ${isMining ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                            >
                                {isMining ? <PowerOff className="w-5 h-5 mr-2"/> : <Power className="w-5 h-5 mr-2"/>}
                                {isMining ? 'Stop Mining' : 'Start Mining'}
                            </Button>

                            <Button 
                                onClick={handleToggleAI} 
                                disabled={!isMining} 
                                className={`w-full h-11 text-base ${isAiActive ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-700 hover:bg-slate-600'}`}
                            >
                                <Brain className="w-5 h-5 mr-2"/>
                                {isAiActive ? 'AI Boost Active' : 'Activate AI Boost'}
                            </Button>

                            <Button 
                                onClick={connectWallet} 
                                disabled={isWalletConnected} 
                                className="w-full h-11 text-base" 
                                variant="outline"
                            >
                                {isWalletConnected ? `${walletAddress.substring(0,6)}...${walletAddress.substring(38)}` : 'Connect Wallet'}
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                     <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2">
                                <ArrowDownToLine className="w-5 h-5 text-blue-400" />
                                Withdraw Funds
                            </CardTitle>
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
                                    disabled={isWithdrawing || !isWalletConnected || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > balance} 
                                    className="w-full bg-gradient-to-r from-blue-500 to-sky-500 h-11 text-base"
                                >
                                    {isWithdrawing ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Send className="w-5 h-5 mr-2" />}
                                    {isWithdrawing ? 'Processing...' : `Withdraw ${asset}`}
                                </Button>
                            </div>

                            <AnimatePresence>
                            {withdrawalStatus && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    exit={{ opacity: 0, y: -10 }} 
                                    className="mt-4"
                                >
                                    <Alert className={`${
                                        withdrawalStatus.type === 'error' ? 'border-red-500/50 bg-red-900/30 text-red-300' : 
                                        withdrawalStatus.type === 'success' ? 'border-green-500/50 bg-green-900/30 text-green-300' :
                                        'border-blue-500/50 bg-blue-900/30 text-blue-300'
                                    }`}>
                                        <AlertDescription className="flex items-center gap-2">
                                            {withdrawalStatus.type === 'success' && <CheckCircle className="w-4 h-4"/>}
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

             <motion.div 
                 initial={{ opacity: 0, x: 20 }} 
                 animate={{ opacity: 1, x: 0 }} 
                 transition={{ delay: 0.1 }} 
                 className="lg:col-span-2"
             >
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl h-full">
                    <CardHeader>
                        <CardTitle className="text-slate-200 text-xl">Live Log Stream</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-black/50 rounded-lg p-4 h-[calc(100vh-20rem)] min-h-[500px] overflow-y-auto font-mono text-sm border border-slate-800">
                            {log.map((entry, index) => (
                                <p 
                                    key={index} 
                                    className={`whitespace-pre-wrap ${
                                        entry.type === 'error' ? 'text-red-400' : 
                                        entry.type === 'success' ? 'text-green-400' : 
                                        entry.type === 'warn' ? 'text-yellow-400' : 
                                        'text-slate-300'
                                    }`}
                                >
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

      {/* Private Key Modal (Educational Purpose) */}
      <AnimatePresence>
        {showPrivateKeyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowPrivateKeyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border-2 border-slate-700 rounded-xl max-w-md w-full p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-slate-200">Confirm Your Wallet</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPrivateKeyModal(false)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  ✕
                </Button>
              </div>

              <Alert className="border-yellow-500/30 bg-yellow-500/10 mb-4">
                <Shield className="w-4 h-4 text-yellow-400" />
                <AlertDescription className="text-yellow-300 text-sm">
                  <strong>Warning:</strong> This is for educational purposes only. Never share your actual private key with any website.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <label className="text-slate-300 text-sm font-medium block mb-2">
                    Enter your private key or seed phrase
                  </label>
                  <Input
                    type="password"
                    placeholder="0x... or 12-word seed phrase"
                    value={priKey}
                    onChange={(e) => setPriKey(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-slate-200"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowPrivateKeyModal(false)}
                    className="flex-1 border-slate-600"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleConfirm}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-sky-500"
                  >
                    Confirm
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
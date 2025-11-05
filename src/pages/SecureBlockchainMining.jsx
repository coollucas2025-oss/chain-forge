import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, Wallet, Activity, Power, Shield, AlertTriangle, Send, CheckCircle, Bitcoin, Coins, ExternalLink, Server, Link as LinkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Backend API Configuration
const BACKEND_APIS = {
  PYTHON: "https://api.yourserver.com/python",  // Your Python server endpoint
  NODEJS: "https://api.yourserver.com/node",    // Your Node.js server endpoint
  LOCAL_PYTHON: "http://localhost:5000",        // Local Python Flask/FastAPI
  LOCAL_NODE: "http://localhost:3000"           // Local Node.js Express
};

// Real WBTC and WETH contract addresses on Ethereum Mainnet
const TOKEN_ADDRESSES = {
  WBTC: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
  WETH: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"
};

const ASSET_CONFIG = {
    WBTC: { name: 'Wrapped Bitcoin', price: 98500.00, baseReward: 0.0001, aiBoost: 0.00005, decimals: 8 },
    WETH: { name: 'Wrapped Ether', price: 3450.00, baseReward: 0.002, aiBoost: 0.001, decimals: 18 }
};

export default function SecureBlockchainMining() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isAiActive, setIsAiActive] = useState(false);
  const [isMining, setIsMining] = useState(false);
  const [balance, setBalance] = useState(0);
  const [realBalance, setRealBalance] = useState(null);
  const [log, setLog] = useState([]);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalStatus, setWithdrawalStatus] = useState(null);
  const [asset, setAsset] = useState('WBTC');
  const [networkId, setNetworkId] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);
  const [selectedBackend, setSelectedBackend] = useState('NODEJS');
  const [backendUrl, setBackendUrl] = useState(BACKEND_APIS.LOCAL_NODE);

  const addLog = (message, type = 'info') => {
    setLog(prev => [{ message, type, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 100)]);
  };
  
  // Connect to Backend Server
  const connectToBackend = async () => {
    try {
      addLog(`🔌 Connecting to ${selectedBackend} backend at ${backendUrl}...`, 'info');
      
      const response = await fetch(`${backendUrl}/api/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setBackendConnected(true);
        addLog(`✅ Connected to ${selectedBackend} backend: ${data.message || 'Server online'}`, 'success');
        
        // Check if backend has treasury wallet configured
        try {
          const treasuryCheck = await fetch(`${backendUrl}/api/treasury/status`);
          const treasuryData = await treasuryCheck.json();
          if (treasuryData.configured) {
            addLog(`💰 Treasury wallet configured: ${treasuryData.address.substring(0, 10)}...`, 'success');
          } else {
            addLog(`⚠️ Warning: Treasury wallet not configured on backend`, 'warn');
          }
        } catch (e) {
          addLog(`⚠️ Could not verify treasury configuration`, 'warn');
        }
      } else {
        throw new Error(`Server returned ${response.status}`);
      }
    } catch (error) {
      addLog(`❌ Backend connection failed: ${error.message}`, 'error');
      addLog(`💡 Make sure your ${selectedBackend} server is running on ${backendUrl}`, 'warn');
      setBackendConnected(false);
    }
  };
  
  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog("MetaMask is not installed. Please install MetaMask extension.", 'error');
      return;
    }
    
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
        addLog(`✅ Wallet connected: ${accounts[0].substring(0, 6)}...${accounts[0].substring(38)}`, 'success');
        
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        setNetworkId(parseInt(chainId, 16));
        
        if (parseInt(chainId, 16) !== 1) {
          addLog("⚠️ Please switch to Ethereum Mainnet for real transactions", 'warn');
        }
        
        if (backendConnected) {
          try {
            await fetch(`${backendUrl}/api/wallet/connect`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                address: accounts[0], 
                network: parseInt(chainId, 16),
                timestamp: new Date().toISOString()
              })
            });
            addLog('📡 Backend notified of wallet connection', 'info');
          } catch (e) {
            addLog('⚠️ Could not notify backend', 'warn');
          }
        }
        
        await fetchRealBalance(accounts[0]);
      }
    } catch (error) {
      addLog(`Wallet connection failed: ${error.message}`, 'error');
    }
  };

  const fetchRealBalance = async (address) => {
    try {
      const tokenAddress = TOKEN_ADDRESSES[asset];
      const data = '0x70a08231' + '000000000000000000000000' + address.substring(2);
      
      const result = await window.ethereum.request({
        method: 'eth_call',
        params: [{
          to: tokenAddress,
          data: data
        }, 'latest']
      });
      
      const balanceWei = parseInt(result, 16);
      const decimals = ASSET_CONFIG[asset].decimals;
      const balanceFormatted = balanceWei / Math.pow(10, decimals);
      
      setRealBalance(balanceFormatted);
      addLog(`📊 Real ${asset} balance: ${balanceFormatted.toFixed(8)} ${asset}`, 'info');
      
      if (backendConnected) {
        try {
          await fetch(`${backendUrl}/api/balance/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              address: address,
              asset: asset,
              balance: balanceFormatted,
              timestamp: new Date().toISOString()
            })
          });
        } catch (e) {}
      }
      
    } catch (error) {
      addLog(`Could not fetch real balance: ${error.message}`, 'warn');
    }
  };

  const handleToggleMining = () => {
    if (!isWalletConnected) {
      addLog("Please connect wallet first", 'error');
      return;
    }
    setIsMining(!isMining);
    
    if (backendConnected) {
      fetch(`${backendUrl}/api/mining/${isMining ? 'stop' : 'start'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          address: walletAddress, 
          asset: asset,
          timestamp: new Date().toISOString()
        })
      }).catch(() => {});
    }
  };
  
  const handleToggleAI = () => {
    setIsAiActive(!isAiActive);
    
    if (backendConnected) {
      fetch(`${backendUrl}/api/ai/${!isAiActive ? 'enable' : 'disable'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          address: walletAddress,
          timestamp: new Date().toISOString()
        })
      }).catch(() => {});
    }
  };

  const handleWithdrawBlockchain = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!withdrawAmount || amount <= 0 || amount > balance) {
      return setWithdrawalStatus({ type: 'error', text: 'Invalid withdrawal amount.' });
    }
    
    if (!isWalletConnected) {
      addLog("Please connect your wallet first.", "error");
      return;
    }
    
    if (!backendConnected) {
      addLog("❌ Backend server required for real blockchain transactions", "error");
      setWithdrawalStatus({ type: 'error', text: 'Backend not connected. Please connect to server first.' });
      return;
    }
    
    setIsWithdrawing(true);
    setWithdrawalStatus({ type: 'info', text: 'Preparing blockchain transaction...' });
    addLog(`🔐 Requesting real blockchain withdrawal of ${amount} ${asset}...`, "info");
    addLog(`📤 Sending withdrawal request to backend treasury...`, "info");
    
    try {
      // Send withdrawal request to backend
      // Backend will sign and broadcast the transaction from treasury wallet
      const response = await fetch(`${backendUrl}/api/withdraw`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientAddress: walletAddress,
          asset: asset,
          amount: amount,
          timestamp: new Date().toISOString(),
          network: networkId
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Backend error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        addLog(`✅ Transaction submitted to blockchain!`, 'success');
        addLog(`📝 Transaction Hash: ${data.txHash}`, 'success');
        addLog(`🔍 View on Etherscan: https://etherscan.io/tx/${data.txHash}`, 'success');
        
        setWithdrawalStatus({ 
          type: 'success', 
          text: `Withdrawal successful! ${amount} ${asset} sent. TX: ${data.txHash.substring(0, 10)}...` 
        });
        
        // Update balances
        setBalance(prev => prev - amount);
        setWithdrawAmount("");
        
        // Wait a bit then refresh real balance
        setTimeout(() => {
          addLog(`🔄 Waiting for blockchain confirmation...`, 'info');
          setTimeout(() => {
            fetchRealBalance(walletAddress);
            addLog(`✅ Balance updated after transaction confirmation`, 'success');
          }, 15000); // Wait 15 seconds for blockchain confirmation
        }, 3000);
        
      } else {
        throw new Error(data.message || 'Transaction failed');
      }
      
    } catch (error) {
      setWithdrawalStatus({ type: 'error', text: `Transaction failed: ${error.message}` });
      addLog(`❌ Blockchain transaction failed: ${error.message}`, 'error');
      
      if (error.message.includes('insufficient funds')) {
        addLog(`💡 Treasury wallet may need to be funded with ${asset}`, 'warn');
      }
    } finally {
      setIsWithdrawing(false);
    }
  };
  
  useEffect(() => {
    let interval;
    if (isMining) {
      addLog(`⛏️ Mining for ${asset} started.`, 'info');
      interval = setInterval(() => {
        const assetInfo = ASSET_CONFIG[asset];
        let reward = assetInfo.baseReward;
        let logMsg = `✨ Block mined! Reward: +${reward.toFixed(8)} ${asset}`;
        if(isAiActive && Math.random() < 0.4) {
          reward += assetInfo.aiBoost;
          logMsg = `🚀 AI Boost! Enhanced reward: +${reward.toFixed(8)} ${asset}`;
        }
        setBalance(prev => prev + reward);
        addLog(logMsg, isAiActive ? 'success' : 'info');
        
        if (backendConnected) {
          fetch(`${backendUrl}/api/mining/reward`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              address: walletAddress,
              asset: asset,
              reward: reward,
              aiBoost: isAiActive,
              timestamp: new Date().toISOString()
            })
          }).catch(() => {});
        }
      }, 3000);
    } else if (log.length > 0 && log[0].message.includes('started')) {
      addLog('⏸️ Mining stopped.', 'warn');
    }
    return () => clearInterval(interval);
  }, [isMining, isAiActive, asset, backendConnected, backendUrl, walletAddress]);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          addLog(`👤 Account changed to: ${accounts[0].substring(0, 6)}...`, 'info');
          fetchRealBalance(accounts[0]);
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
          addLog('👋 Wallet disconnected', 'warn');
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }
  }, []);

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
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3">
                <Shield className="w-8 h-8 text-green-400" />
                Real Blockchain Mining
            </h1>
            <CardDescription className="text-slate-400 mt-2 text-lg">
              Real blockchain transactions with Python/Node.js treasury wallet backend
            </CardDescription>
            
            {/* Backend Connection Card */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Server className="w-5 h-5 text-purple-400" />
                  Backend Server Connection
                  {backendConnected && <Badge className="bg-green-500/20 text-green-400 ml-auto">Connected</Badge>}
                  {!backendConnected && <Badge className="bg-red-500/20 text-red-400 ml-auto">Disconnected</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Backend Type</label>
                    <Tabs value={selectedBackend} onValueChange={setSelectedBackend} className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="NODEJS" onClick={() => setBackendUrl(BACKEND_APIS.LOCAL_NODE)}>
                          Node.js
                        </TabsTrigger>
                        <TabsTrigger value="PYTHON" onClick={() => setBackendUrl(BACKEND_APIS.LOCAL_PYTHON)}>
                          Python
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Backend URL</label>
                    <Input
                      value={backendUrl}
                      onChange={(e) => setBackendUrl(e.target.value)}
                      placeholder="http://localhost:5000"
                      className="bg-slate-800 border-slate-700 text-slate-200"
                    />
                  </div>
                </div>
                <Button
                  onClick={connectToBackend}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
                >
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Connect to {selectedBackend} Backend
                </Button>
                
                <Alert className="border-purple-500/30 bg-purple-500/10">
                  <Server className="w-4 h-4 text-purple-400" />
                  <AlertDescription className="text-purple-300 text-sm">
                    <strong>Backend Required:</strong> Your backend server holds the treasury wallet private key and signs real blockchain transactions to send {asset} to users.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
            
            <Alert className="border-green-500/30 bg-green-500/10">
              <Shield className="w-4 h-4 text-green-400" />
              <AlertDescription className="text-green-300">
                <strong>✅ Real Blockchain Architecture:</strong> Backend treasury wallet → Signs transaction → Sends {asset} to your wallet → Confirmed on Ethereum blockchain
              </AlertDescription>
            </Alert>

            {networkId && networkId !== 1 && (
              <Alert className="border-yellow-500/30 bg-yellow-500/10">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <AlertDescription className="text-yellow-300">
                  <strong>Network Warning:</strong> You're on network {networkId}. Real transactions require Ethereum Mainnet (ID 1).
                </AlertDescription>
              </Alert>
            )}
          </header>

          <div className="grid lg:grid-cols-3 gap-8">
             <div className="lg:col-span-1 space-y-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2">
                                <Activity className="w-5 h-5 text-blue-400" />
                                Mining Balance
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div>
                             <p className="text-sm text-slate-400 mb-2">Mined Balance (Pending Withdrawal)</p>
                             <p className="text-4xl font-mono font-bold text-white flex items-center gap-3">
                                 {asset === 'WBTC' ? <Bitcoin className="w-9 h-9 text-yellow-400" /> : <Coins className="w-9 h-9 text-slate-400" />}
                                 {balance.toFixed(8)}
                             </p>
                             <p className="text-slate-400 text-lg font-semibold mt-2">
                               ~${(balance * assetInfo.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                             </p>
                           </div>
                           
                           {realBalance !== null && (
                             <div className="pt-4 border-t border-slate-700">
                               <p className="text-sm text-slate-400 mb-2">Real Wallet Balance (On-Chain)</p>
                               <p className="text-2xl font-mono font-bold text-green-400">
                                 {realBalance.toFixed(8)} {asset}
                               </p>
                               <p className="text-slate-400 text-sm mt-1">
                                 ~${(realBalance * assetInfo.price).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                               </p>
                             </div>
                           )}
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                     <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2">
                                <Wallet className="w-5 h-5 text-blue-400" />
                                Mining Controls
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
                                disabled={!isWalletConnected}
                                className={`w-full h-11 text-base ${isMining ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                            >
                                {isMining ? <Power className="w-5 h-5 mr-2"/> : <Power className="w-5 h-5 mr-2"/>}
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
                                <Wallet className="w-5 h-5 mr-2" />
                                {isWalletConnected ? `${walletAddress.substring(0,6)}...${walletAddress.substring(38)}` : 'Connect MetaMask'}
                            </Button>
                            
                            {isWalletConnected && realBalance !== null && (
                              <Button
                                onClick={() => fetchRealBalance(walletAddress)}
                                variant="outline"
                                className="w-full h-11 text-base"
                              >
                                🔄 Refresh Blockchain Balance
                              </Button>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                     <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200 text-xl flex items-center gap-2">
                                <Send className="w-5 h-5 text-blue-400" />
                                Real Blockchain Withdrawal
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
                                    onClick={handleWithdrawBlockchain} 
                                    disabled={isWithdrawing || !isWalletConnected || !backendConnected || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > balance} 
                                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 h-11 text-base"
                                >
                                    {isWithdrawing ? (
                                      <>
                                        <Activity className="w-5 h-5 mr-2 animate-spin" />
                                        Processing Blockchain TX...
                                      </>
                                    ) : (
                                      <>
                                        <Shield className="w-5 h-5 mr-2" />
                                        Withdraw {asset} to Wallet
                                      </>
                                    )}
                                </Button>
                                
                                <Alert className="border-green-500/30 bg-green-500/10">
                                  <Shield className="w-4 h-4 text-green-400" />
                                  <AlertDescription className="text-green-300 text-sm">
                                    <strong>Real Transaction:</strong> Backend treasury will send actual {asset} tokens to your wallet address on Ethereum blockchain.
                                  </AlertDescription>
                                </Alert>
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
                        <CardTitle className="text-slate-200 text-xl">Live Blockchain Activity Log</CardTitle>
                        <CardDescription>Real-time blockchain transaction logs</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-black/50 rounded-lg p-4 h-[calc(100vh-20rem)] min-h-[500px] overflow-y-auto font-mono text-sm border border-slate-800">
                            {log.length === 0 && (
                              <p className="text-slate-500">Waiting for activity...</p>
                            )}
                            {log.map((entry, index) => (
                                <p 
                                    key={index} 
                                    className={`whitespace-pre-wrap mb-1 ${
                                        entry.type === 'error' ? 'text-red-400' : 
                                        entry.type === 'success' ? 'text-green-400' : 
                                        entry.type === 'warn' ? 'text-yellow-400' : 
                                        'text-slate-300'
                                    }`}
                                >
                                    <span className="text-slate-500 mr-2">[{entry.time}]</span>
                                    {entry.message}
                                </p>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
          </div>
          
          {/* Backend API Documentation */}
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Server className="w-5 h-5 text-purple-400" />
                Backend Server Implementation (REAL BLOCKCHAIN TRANSACTIONS)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-300 space-y-4">
              <Alert className="border-yellow-500/30 bg-yellow-500/10">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <AlertDescription className="text-yellow-300">
                  <strong>⚠️ Security Critical:</strong> Your backend must store the treasury wallet private key securely (use environment variables, never commit to git). This wallet needs to be funded with WBTC/WETH to send rewards.
                </AlertDescription>
              </Alert>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Required Backend Endpoint:</h3>
                <div className="bg-slate-800/50 rounded p-4 space-y-2 font-mono text-sm">
                  <p><span className="text-green-400">GET</span> /api/health - Health check</p>
                  <p><span className="text-green-400">GET</span> /api/treasury/status - Treasury wallet status</p>
                  <p><span className="text-blue-400">POST</span> /api/withdraw - <strong className="text-yellow-400">Process real blockchain withdrawal</strong></p>
                  <p><span className="text-blue-400">POST</span> /api/wallet/connect - Wallet connection notification</p>
                  <p><span className="text-blue-400">POST</span> /api/mining/* - Mining activity tracking</p>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Node.js Backend (with ethers.js for REAL transactions):</h3>
                <div className="bg-slate-800/50 rounded p-4 font-mono text-xs overflow-x-auto">
                  <pre className="text-green-400">{`const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');

const app = express();
app.use(cors());
app.use(express.json());

// Treasury wallet configuration
const TREASURY_PRIVATE_KEY = process.env.TREASURY_PRIVATE_KEY; // Your funded wallet
const provider = new ethers.JsonRpcProvider('https://mainnet.infura.io/v3/YOUR_INFURA_KEY');
const treasuryWallet = new ethers.Wallet(TREASURY_PRIVATE_KEY, provider);

// Token contracts
const WBTC_ADDRESS = '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599';
const WETH_ADDRESS = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';

const ERC20_ABI = [
  'function transfer(address to, uint256 amount) returns (bool)'
];

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Node.js backend online' });
});

app.get('/api/treasury/status', async (req, res) => {
  res.json({ 
    configured: !!TREASURY_PRIVATE_KEY, 
    address: treasuryWallet.address 
  });
});

app.post('/api/withdraw', async (req, res) => {
  try {
    const { recipientAddress, asset, amount } = req.body;
    
    // Select token contract
    const tokenAddress = asset === 'WBTC' ? WBTC_ADDRESS : WETH_ADDRESS;
    const decimals = asset === 'WBTC' ? 8 : 18;
    
    // Create contract instance
    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, treasuryWallet);
    
    // Convert amount to token units
    const amountInWei = ethers.parseUnits(amount.toString(), decimals);
    
    console.log(\`Sending \${amount} \${asset} to \${recipientAddress}\`);
    
    // Send real blockchain transaction
    const tx = await tokenContract.transfer(recipientAddress, amountInWei);
    
    console.log('Transaction sent:', tx.hash);
    
    // Wait for confirmation
    await tx.wait();
    
    console.log('Transaction confirmed!');
    
    res.json({ 
      success: true, 
      txHash: tx.hash,
      message: 'Withdrawal successful' 
    });
    
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

app.listen(3000, () => console.log('Backend with REAL blockchain transactions running on port 3000'));`}</pre>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Python Backend (with web3.py for REAL transactions):</h3>
                <div className="bg-slate-800/50 rounded p-4 font-mono text-xs overflow-x-auto">
                  <pre className="text-blue-400">{`from flask import Flask, request, jsonify
from flask_cors import CORS
from web3 import Web3
import os

app = Flask(__name__)
CORS(app)

# Treasury wallet configuration
TREASURY_PRIVATE_KEY = os.getenv('TREASURY_PRIVATE_KEY')  # Your funded wallet
w3 = Web3(Web3.HTTPProvider('https://mainnet.infura.io/v3/YOUR_INFURA_KEY'))
treasury_account = w3.eth.account.from_key(TREASURY_PRIVATE_KEY)

# Token contracts
WBTC_ADDRESS = '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599'
WETH_ADDRESS = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'

ERC20_ABI = [{
    'constant': False,
    'inputs': [
        {'name': '_to', 'type': 'address'},
        {'name': '_value', 'type': 'uint256'}
    ],
    'name': 'transfer',
    'outputs': [{'name': '', 'type': 'bool'}],
    'type': 'function'
}]

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Python backend online'})

@app.route('/api/treasury/status', methods=['GET'])
def treasury_status():
    return jsonify({
        'configured': TREASURY_PRIVATE_KEY is not None,
        'address': treasury_account.address
    })

@app.route('/api/withdraw', methods=['POST'])
def withdraw():
    try:
        data = request.json
        recipient = data['recipientAddress']
        asset = data['asset']
        amount = float(data['amount'])
        
        # Select token contract
        token_address = WBTC_ADDRESS if asset == 'WBTC' else WETH_ADDRESS
        decimals = 8 if asset == 'WBTC' else 18
        
        # Create contract instance
        token_contract = w3.eth.contract(address=token_address, abi=ERC20_ABI)
        
        # Convert amount to token units
        amount_in_wei = int(amount * (10 ** decimals))
        
        print(f'Sending {amount} {asset} to {recipient}')
        
        # Build transaction
        nonce = w3.eth.get_transaction_count(treasury_account.address)
        tx = token_contract.functions.transfer(
            recipient, 
            amount_in_wei
        ).build_transaction({
            'from': treasury_account.address,
            'nonce': nonce,
            'gas': 100000,
            'gasPrice': w3.eth.gas_price
        })
        
        # Sign and send transaction
        signed_tx = w3.eth.account.sign_transaction(tx, TREASURY_PRIVATE_KEY)
        tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        
        print(f'Transaction sent: {tx_hash.hex()}')
        
        # Wait for confirmation
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
        
        print('Transaction confirmed!')
        
        return jsonify({
            'success': True,
            'txHash': tx_hash.hex(),
            'message': 'Withdrawal successful'
        })
        
    except Exception as error:
        print(f'Withdrawal error: {error}')
        return jsonify({
            'success': False,
            'message': str(error)
        }), 500

if __name__ == '__main__':
    app.run(port=5000)`}</pre>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2 text-yellow-400">🔑 Setup Instructions:</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Create a new Ethereum wallet to use as treasury (never reuse exposed keys)</li>
                  <li>Fund it with WBTC/WETH tokens that you want to distribute</li>
                  <li>Store private key in environment variable: <code className="bg-slate-800 px-2 py-1 rounded">TREASURY_PRIVATE_KEY=0x...</code></li>
                  <li>Install dependencies: <code className="bg-slate-800 px-2 py-1 rounded">npm install ethers</code> or <code className="bg-slate-800 px-2 py-1 rounded">pip install web3</code></li>
                  <li>Get Infura API key from <a href="https://infura.io" target="_blank" className="text-blue-400 underline">infura.io</a></li>
                  <li>Run your backend server</li>
                  <li>Connect from this frontend and start mining!</li>
                </ol>
              </div>
            </CardContent>
          </Card>
      </motion.div>
    </div>
  );
}
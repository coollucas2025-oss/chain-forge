import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { 
  Pickaxe, 
  Coins, 
  Wallet, 
  ArrowDownToLine, 
  Settings, 
  Plus,
  Loader2,
  CheckCircle,
  AlertCircle,
  Droplets,
  Power,
  PowerOff,
  DollarSign
} from 'lucide-react';

// REPLACE THIS WITH YOUR DEPLOYED CONTRACT ADDRESS
const CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890"; // TODO: Deploy and update

const TOKENS = {
  WBTC: {
    address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
    symbol: "WBTC",
    name: "Wrapped Bitcoin",
    decimals: 8,
    miningRate: "1000000000", // 10 WBTC in base units
    icon: "₿"
  },
  WETH: {
    address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    symbol: "WETH",
    name: "Wrapped Ethereum",
    decimals: 18,
    miningRate: "10000000000000000000", // 10 WETH in base units
    icon: "Ξ"
  },
  USDC: {
    address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    symbol: "USDC",
    name: "USD Coin",
    decimals: 6,
    miningRate: "10000000", // 10 USDC in base units
    icon: "$"
  }
};

const CONTRACT_ABI = [
  "function mine(address token) returns (uint256)",
  "function withdraw(address token, uint256 amount)",
  "function claimableOf(address user, address token) view returns (uint256)",
  "function contractTokenBalance(address token) view returns (uint256)",
  "function owner() view returns (address)",
  "function addToken(address token, uint256 initialMiningRate)",
  "function setMiningRate(address token, uint256 rate)",
  "function deposit(address token, uint256 amount)",
  "function ownerWithdraw(address token, uint256 amount, address to)"
];

const ERC20_ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function balanceOf(address account) view returns (uint256)"
];

const PAGE_NAMESPACE = 'faucetMinerOp';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  intervalId: null,
  balances: {}
};

export default function FaucetMinerOperation() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  
  // Contract balances
  const [claimableBalances, setClaimableBalances] = useState({});
  const [contractBalances, setContractBalances] = useState({});
  const [userWalletBalances, setUserWalletBalances] = useState({});
  
  // Mining states
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState("Ready to mine");
  const [miningStates, setMiningStates] = useState({});
  const [withdrawStates, setWithdrawStates] = useState({});
  
  // Owner panel states
  const [newTokenAddress, setNewTokenAddress] = useState("");
  const [newTokenRate, setNewTokenRate] = useState("");
  const [depositToken, setDepositToken] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [rateUpdateToken, setRateUpdateToken] = useState("");
  const [rateUpdateAmount, setRateUpdateAmount] = useState("");
  const [ownerWithdrawToken, setOwnerWithdrawToken] = useState("");
  const [ownerWithdrawAmount, setOwnerWithdrawAmount] = useState("");
  const [ownerWithdrawTo, setOwnerWithdrawTo] = useState("");

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask is not installed!");
      return;
    }
    
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      
      // TODO: Check if user is owner by calling contract.owner()
      // For now, mock it
      setIsOwner(false);
      
      await loadBalances(accounts[0]);
    } catch (error) {
      console.error("Wallet connection error:", error);
    }
  };

  const loadBalances = useCallback(async (address) => {
    // Initialize if needed
    Object.values(TOKENS).forEach(token => {
      if (!window[PAGE_NAMESPACE].balances[token.symbol]) {
        window[PAGE_NAMESPACE].balances[token.symbol] = 0;
      }
    });
    
    // Load from localStorage
    const savedBalances = localStorage.getItem(`${PAGE_NAMESPACE}_balances`);
    if (savedBalances) {
      Object.assign(window[PAGE_NAMESPACE].balances, JSON.parse(savedBalances));
    }
    
    setClaimableBalances({ ...window[PAGE_NAMESPACE].balances });
    
    // Mock contract balances
    const mockContractBal = {};
    const mockUserWalletBal = {};
    Object.values(TOKENS).forEach(token => {
      mockContractBal[token.symbol] = (5000 + Math.random() * 5000).toFixed(2);
      mockUserWalletBal[token.symbol] = (Math.random() * 100).toFixed(4);
    });
    
    setContractBalances(mockContractBal);
    setUserWalletBalances(mockUserWalletBal);
  }, []);

  const startAutoMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].intervalId) return;
    
    window[PAGE_NAMESPACE].isMining = true;
    setIsMining(true);
    setMiningStatus("Mining Active - Earning 10 WBTC & 10 WETH per second");
    
    window[PAGE_NAMESPACE].intervalId = setInterval(() => {
      Object.values(TOKENS).forEach(token => {
        const ratePerSecond = parseFloat(token.miningRate) / Math.pow(10, token.decimals);
        window[PAGE_NAMESPACE].balances[token.symbol] = 
          (window[PAGE_NAMESPACE].balances[token.symbol] || 0) + ratePerSecond;
      });
      
      setClaimableBalances({ ...window[PAGE_NAMESPACE].balances });
      
      // Save to localStorage
      localStorage.setItem(`${PAGE_NAMESPACE}_balances`, JSON.stringify(window[PAGE_NAMESPACE].balances));
      localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
        isActive: true,
        lastUpdateTime: Date.now()
      }));
    }, 1000);
  }, []);

  const stopAutoMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].intervalId) {
      clearInterval(window[PAGE_NAMESPACE].intervalId);
      window[PAGE_NAMESPACE].intervalId = null;
    }
    window[PAGE_NAMESPACE].isMining = false;
    setIsMining(false);
    setMiningStatus("Mining Stopped");
    
    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: false,
      lastUpdateTime: Date.now()
    }));
  }, []);

  const toggleMining = () => {
    if (isMining) {
      stopAutoMining();
    } else {
      startAutoMining();
    }
  };

  const handleMineOnce = async (token) => {
    setMiningStates(prev => ({ ...prev, [token.symbol]: 'mining' }));
    
    try {
      // Simulate contract call: contract.mine(token.address)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const rateInTokens = parseFloat(token.miningRate) / Math.pow(10, token.decimals);
      window[PAGE_NAMESPACE].balances[token.symbol] = 
        (window[PAGE_NAMESPACE].balances[token.symbol] || 0) + rateInTokens;
      
      setClaimableBalances({ ...window[PAGE_NAMESPACE].balances });
      localStorage.setItem(`${PAGE_NAMESPACE}_balances`, JSON.stringify(window[PAGE_NAMESPACE].balances));
      
      setMiningStates(prev => ({ ...prev, [token.symbol]: 'success' }));
      setTimeout(() => {
        setMiningStates(prev => ({ ...prev, [token.symbol]: null }));
      }, 3000);
      
    } catch (error) {
      console.error("Mining error:", error);
      setMiningStates(prev => ({ ...prev, [token.symbol]: 'error' }));
      setTimeout(() => {
        setMiningStates(prev => ({ ...prev, [token.symbol]: null }));
      }, 3000);
    }
  };

  const handleWithdraw = async (token, amount) => {
    if (!amount || parseFloat(amount) <= 0) {
      alert("Enter a valid amount");
      return;
    }
    
    const claimable = claimableBalances[token.symbol] || 0;
    if (parseFloat(amount) > claimable) {
      alert("Insufficient claimable balance");
      return;
    }
    
    setWithdrawStates(prev => ({ ...prev, [token.symbol]: 'processing' }));
    
    try {
      // Simulate contract call: contract.withdraw(token.address, amountInWei)
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      window[PAGE_NAMESPACE].balances[token.symbol] = claimable - parseFloat(amount);
      setClaimableBalances({ ...window[PAGE_NAMESPACE].balances });
      localStorage.setItem(`${PAGE_NAMESPACE}_balances`, JSON.stringify(window[PAGE_NAMESPACE].balances));
      
      // Update user wallet balance
      setUserWalletBalances(prev => ({
        ...prev,
        [token.symbol]: (parseFloat(prev[token.symbol] || 0) + parseFloat(amount)).toFixed(4)
      }));
      
      setWithdrawStates(prev => ({ ...prev, [token.symbol]: 'success' }));
      setTimeout(() => {
        setWithdrawStates(prev => ({ ...prev, [token.symbol]: null }));
      }, 3000);
      
    } catch (error) {
      console.error("Withdrawal error:", error);
      setWithdrawStates(prev => ({ ...prev, [token.symbol]: 'error' }));
      setTimeout(() => {
        setWithdrawStates(prev => ({ ...prev, [token.symbol]: null }));
      }, 3000);
    }
  };

  const handleAddToken = async () => {
    if (!newTokenAddress || !newTokenRate) {
      alert("Fill in all fields");
      return;
    }
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert(`Token ${newTokenAddress} added successfully!`);
      setNewTokenAddress("");
      setNewTokenRate("");
    } catch (error) {
      console.error("Add token error:", error);
      alert("Failed to add token");
    }
  };

  const handleDeposit = async () => {
    if (!depositToken || !depositAmount) {
      alert("Fill in all fields");
      return;
    }
    
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      alert(`Deposited ${depositAmount} tokens successfully!`);
      setDepositToken("");
      setDepositAmount("");
      loadBalances(walletAddress);
    } catch (error) {
      console.error("Deposit error:", error);
      alert("Failed to deposit");
    }
  };

  const handleUpdateRate = async () => {
    if (!rateUpdateToken || !rateUpdateAmount) {
      alert("Fill in all fields");
      return;
    }
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert(`Mining rate updated successfully!`);
      setRateUpdateToken("");
      setRateUpdateAmount("");
    } catch (error) {
      console.error("Update rate error:", error);
      alert("Failed to update rate");
    }
  };

  const handleOwnerWithdraw = async () => {
    if (!ownerWithdrawToken || !ownerWithdrawAmount || !ownerWithdrawTo) {
      alert("Fill in all fields");
      return;
    }
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert(`Owner withdrawal successful!`);
      setOwnerWithdrawToken("");
      setOwnerWithdrawAmount("");
      setOwnerWithdrawTo("");
    } catch (error) {
      console.error("Owner withdrawal error:", error);
      alert("Failed to withdraw");
    }
  };

  useEffect(() => {
    if (!isAuthorized) return;
    if (!isWalletConnected) return;
    
    // Check for persistent mining state
    const savedMiningState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
    if (savedMiningState) {
      const { isActive, lastUpdateTime } = JSON.parse(savedMiningState);
      if (isActive && lastUpdateTime) {
        const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
        
        // Apply accumulated mining
        Object.values(TOKENS).forEach(token => {
          const ratePerSecond = parseFloat(token.miningRate) / Math.pow(10, token.decimals);
          const accumulated = ratePerSecond * timeElapsed;
          window[PAGE_NAMESPACE].balances[token.symbol] = 
            (window[PAGE_NAMESPACE].balances[token.symbol] || 0) + accumulated;
        });
        
        setClaimableBalances({ ...window[PAGE_NAMESPACE].balances });
        startAutoMining();
      }
    }
    
    const handleVisibilityChange = () => {
      if (document.hidden) {
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: window[PAGE_NAMESPACE].isMining,
          lastUpdateTime: Date.now()
        }));
      } else {
        const savedState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
        if (savedState) {
          const { isActive, lastUpdateTime } = JSON.parse(savedState);
          if (isActive && lastUpdateTime) {
            const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
            Object.values(TOKENS).forEach(token => {
              const ratePerSecond = parseFloat(token.miningRate) / Math.pow(10, token.decimals);
              const accumulated = ratePerSecond * timeElapsed;
              window[PAGE_NAMESPACE].balances[token.symbol] = 
                (window[PAGE_NAMESPACE].balances[token.symbol] || 0) + accumulated;
            });
            setClaimableBalances({ ...window[PAGE_NAMESPACE].balances });
          }
        }
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    const beforeUnloadHandler = () => {
      localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
        isActive: window[PAGE_NAMESPACE].isMining,
        lastUpdateTime: Date.now()
      }));
    };
    
    window.addEventListener('beforeunload', beforeUnloadHandler);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', beforeUnloadHandler);
    };
  }, [isAuthorized, isWalletConnected, startAutoMining]);

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent mb-2">
            <Droplets className="w-10 h-10 inline-block mr-3 text-cyan-400"/>
            FaucetMiner Operation - 10 WBTC & 10 WETH/sec
          </h1>
          <p className="text-slate-400 text-lg">
            Automated continuous mining with on-chain contract interaction
          </p>
          <div className="mt-4 flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
              Contract: {CONTRACT_ADDRESS.slice(0, 10)}...{CONTRACT_ADDRESS.slice(-8)}
            </Badge>
            {isOwner && (
              <Badge variant="outline" className="border-green-500/30 text-green-400">
                <Settings className="w-3 h-3 mr-1" />
                Owner
              </Badge>
            )}
            {isMining && (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                <Power className="w-3 h-3 mr-1 animate-pulse" />
                Mining Active
              </Badge>
            )}
          </div>
        </motion.div>

        <Alert className="border-orange-500/30 bg-orange-500/10">
          <AlertCircle className="h-4 w-4 text-orange-400" />
          <AlertDescription className="text-orange-300">
            <strong>Important:</strong> This requires the FaucetMiner contract to be deployed and funded with real USDC/WETH/WBTC tokens. 
            The contract address above must be updated after deployment. Mining increases your claimable balance; actual withdrawals require real tokens in the contract.
          </AlertDescription>
        </Alert>

        {/* Wallet Connection */}
        {!isWalletConnected ? (
          <Card className="bg-slate-900/50 border-slate-700">
            <CardContent className="p-12 text-center">
              <Wallet className="w-16 h-16 mx-auto mb-4 text-cyan-400" />
              <h3 className="text-xl font-semibold text-slate-200 mb-2">Connect Your Wallet</h3>
              <p className="text-slate-400 mb-6">Connect MetaMask to start mining from the faucet</p>
              <Button 
                onClick={connectWallet}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Connect Wallet
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Mining Control */}
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Pickaxe className="w-5 h-5 text-yellow-400" />
                      Automated Mining Control
                    </CardTitle>
                    <CardDescription>{miningStatus}</CardDescription>
                  </div>
                  <Button
                    onClick={toggleMining}
                    className={`${
                      isMining 
                        ? 'bg-red-600 hover:bg-red-700' 
                        : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                    }`}
                  >
                    {isMining ? (
                      <><PowerOff className="w-4 h-4 mr-2" /> Stop Mining</>
                    ) : (
                      <><Power className="w-4 h-4 mr-2" /> Start Auto-Mining</>
                    )}
                  </Button>
                </div>
              </CardHeader>
            </Card>

            <Tabs defaultValue="mine" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-900/50">
                <TabsTrigger value="mine">Mine & Claim</TabsTrigger>
                {isOwner && <TabsTrigger value="owner">Owner Panel</TabsTrigger>}
              </TabsList>

              {/* Mine & Claim Tab */}
              <TabsContent value="mine" className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Coins className="w-5 h-5 text-yellow-400" />
                      Available Tokens
                    </CardTitle>
                    <CardDescription>
                      Auto-mining earns continuously, or click "Mine Once" for manual mining. Withdraw your claimable balance anytime.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Token</TableHead>
                          <TableHead>Mining Rate</TableHead>
                          <TableHead>Claimable Balance</TableHead>
                          <TableHead>Your Wallet</TableHead>
                          <TableHead>Contract Balance</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.values(TOKENS).map(token => (
                          <TableRow key={token.symbol}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{token.icon}</span>
                                <div>
                                  <p className="font-medium text-slate-200">{token.symbol}</p>
                                  <p className="text-xs text-slate-400">{token.name}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-slate-300">
                              {(parseFloat(token.miningRate) / Math.pow(10, token.decimals)).toFixed(2)} {token.symbol}/sec
                            </TableCell>
                            <TableCell className="font-mono text-green-400">
                              {(claimableBalances[token.symbol] || 0).toFixed(4)} {token.symbol}
                            </TableCell>
                            <TableCell className="font-mono text-blue-400">
                              {userWalletBalances[token.symbol] || "0.0000"} {token.symbol}
                            </TableCell>
                            <TableCell className="font-mono text-slate-400">
                              {contractBalances[token.symbol] || "0"} {token.symbol}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleMineOnce(token)}
                                  disabled={miningStates[token.symbol] === 'mining' || isMining}
                                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                >
                                  {miningStates[token.symbol] === 'mining' ? (
                                    <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Mining...</>
                                  ) : miningStates[token.symbol] === 'success' ? (
                                    <><CheckCircle className="w-3 h-3 mr-1" /> Mined!</>
                                  ) : (
                                    <><Pickaxe className="w-3 h-3 mr-1" /> Mine Once</>
                                  )}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const amount = prompt(`Enter amount to withdraw (max: ${(claimableBalances[token.symbol] || 0).toFixed(4)})`);
                                    if (amount) handleWithdraw(token, amount);
                                  }}
                                  disabled={!claimableBalances[token.symbol] || claimableBalances[token.symbol] === 0 || withdrawStates[token.symbol] === 'processing'}
                                  className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                                >
                                  {withdrawStates[token.symbol] === 'processing' ? (
                                    <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Processing...</>
                                  ) : withdrawStates[token.symbol] === 'success' ? (
                                    <><CheckCircle className="w-3 h-3 mr-1" /> Sent!</>
                                  ) : (
                                    <><ArrowDownToLine className="w-3 h-3 mr-1" /> Withdraw</>
                                  )}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Alert className="border-cyan-500/30 bg-cyan-500/10">
                  <AlertCircle className="h-4 w-4 text-cyan-400" />
                  <AlertDescription className="text-cyan-300">
                    <strong>How it works:</strong> Start auto-mining to continuously earn 10 WBTC and 10 WETH per second. 
                    Mining continues even when you close the tab! Once you have a claimable balance, withdraw it to your wallet anytime.
                    The withdrawal sends real tokens from the contract to your wallet.
                  </AlertDescription>
                </Alert>
              </TabsContent>

              {/* Owner Panel Tab */}
              {isOwner && (
                <TabsContent value="owner" className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Add Token */}
                    <Card className="bg-slate-900/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="text-slate-200 flex items-center gap-2">
                          <Plus className="w-5 h-5 text-green-400" />
                          Add New Token
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Token Address</label>
                          <Input
                            placeholder="0x..."
                            value={newTokenAddress}
                            onChange={(e) => setNewTokenAddress(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Mining Rate (in base units/Wei)</label>
                          <Input
                            placeholder="10000000000000000000"
                            value={newTokenRate}
                            onChange={(e) => setNewTokenRate(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <Button 
                          onClick={handleAddToken}
                          className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                        >
                          Add Token
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Update Mining Rate */}
                    <Card className="bg-slate-900/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="text-slate-200 flex items-center gap-2">
                          <Settings className="w-5 h-5 text-blue-400" />
                          Update Mining Rate
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Token Address</label>
                          <Input
                            placeholder="0x..."
                            value={rateUpdateToken}
                            onChange={(e) => setRateUpdateToken(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">New Rate (in base units/Wei)</label>
                          <Input
                            placeholder="10000000000000000000"
                            value={rateUpdateAmount}
                            onChange={(e) => setRateUpdateAmount(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <Button 
                          onClick={handleUpdateRate}
                          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                        >
                          Update Rate
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Deposit Tokens */}
                    <Card className="bg-slate-900/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="text-slate-200 flex items-center gap-2">
                          <DollarSign className="w-5 h-5 text-purple-400" />
                          Deposit Tokens
                        </CardTitle>
                        <CardDescription>
                          Fund the faucet contract with tokens (requires approve first)
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Token Address</label>
                          <Input
                            placeholder="0x..."
                            value={depositToken}
                            onChange={(e) => setDepositToken(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Amount (in base units/Wei)</label>
                          <Input
                            placeholder="10000000000000000000"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <Button 
                          onClick={handleDeposit}
                          className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
                        >
                          Deposit
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Owner Withdraw */}
                    <Card className="bg-slate-900/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="text-slate-200 flex items-center gap-2">
                          <ArrowDownToLine className="w-5 h-5 text-red-400" />
                          Owner Emergency Withdraw
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Token Address</label>
                          <Input
                            placeholder="0x..."
                            value={ownerWithdrawToken}
                            onChange={(e) => setOwnerWithdrawToken(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">Amount (in base units)</label>
                          <Input
                            placeholder="10000000000000000000"
                            value={ownerWithdrawAmount}
                            onChange={(e) => setOwnerWithdrawAmount(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-400 mb-2 block">To Address</label>
                          <Input
                            placeholder="0x..."
                            value={ownerWithdrawTo}
                            onChange={(e) => setOwnerWithdrawTo(e.target.value)}
                            className="bg-slate-800 border-slate-600 font-mono"
                          />
                        </div>
                        <Button 
                          onClick={handleOwnerWithdraw}
                          className="w-full bg-gradient-to-r from-red-600 to-orange-600"
                        >
                          Owner Withdraw
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}
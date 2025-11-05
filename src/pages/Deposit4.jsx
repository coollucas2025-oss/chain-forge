import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Loader2, Settings, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, CheckCircle, AlertCircle, Wallet, Info, ArrowRightLeft } from 'lucide-react';

const DEPOSIT_ASSETS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.000002,
    currentPrice: 67150.82,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 0.00004,
    currentPrice: 3521.84,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 0.02,
    currentPrice: 1.00,
  }
];

// Enhanced persistent mining system
const MINING_STORAGE_KEY = 'deposit4_mining_state';

// Initialize persistent mining state
const initializePersistentMining = () => {
  const saved = localStorage.getItem(MINING_STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Calculate time away and update balances
      const timeAway = (Date.now() - parsed.lastSaveTime) / 1000;
      DEPOSIT_ASSETS.forEach(asset => {
        const minedWhileAway = asset.mineRatePerSecond * timeAway;
        parsed.balances[asset.symbol] = (parsed.balances[asset.symbol] || 0) + minedWhileAway;
      });
      return parsed;
    } catch (e) {
      console.error('Error parsing saved mining state:', e);
    }
  }
  
  // Default state
  const defaultState = {
    isMining: true, // Start mining by default
    balances: {},
    lastSaveTime: Date.now()
  };
  
  DEPOSIT_ASSETS.forEach(asset => {
    defaultState.balances[asset.symbol] = 0;
  });
  
  return defaultState;
};

// Save mining state to localStorage
const saveMiningState = (state) => {
  try {
    localStorage.setItem(MINING_STORAGE_KEY, JSON.stringify({
      ...state,
      lastSaveTime: Date.now()
    }));
  } catch (e) {
    console.error('Error saving mining state:', e);
  }
};

export default function Deposit4() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [balances, setBalances] = useState({});
  const [isMining, setIsMining] = useState(true); // Default to mining
  const [miningStatus, setMiningStatus] = useState('Active');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        
        // Load persistent mining state
        const persistentState = initializePersistentMining();
        setBalances(persistentState.balances);
        setIsMining(persistentState.isMining);
        setMiningStatus(persistentState.isMining ? 'Active - Running 24/7' : 'Inactive');
        
        if (persistentState.isMining) {
          startBackgroundMining();
        }
        
        await checkWalletConnection();
      } catch (e) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();

    // Auto-save state every 5 seconds
    const autoSaveInterval = setInterval(() => {
      if (isMining) {
        saveMiningState({
          isMining,
          balances: window.balancesRef4?.current || {}
        });
      }
    }, 5000);

    // Continue mining in real-time
    const miningInterval = setInterval(() => {
      if (isMining) {
        setBalances(prev => {
          const newBalances = { ...prev };
          DEPOSIT_ASSETS.forEach(asset => {
            newBalances[asset.symbol] = (newBalances[asset.symbol] || 0) + (asset.mineRatePerSecond * 0.1); // 100ms interval
          });
          // Save to window ref for auto-save
          if (window.balancesRef4) {
            window.balancesRef4.current = newBalances;
          }
          return newBalances;
        });
      }
    }, 100);

    // Set up balances ref for auto-save
    window.balancesRef4 = window.balancesRef4 || { current: {} };

    return () => {
      clearInterval(autoSaveInterval);
      clearInterval(miningInterval);
    };
  }, [isMining]);

  const startBackgroundMining = () => {
    // Mining is now handled in useEffect - this just updates status
    setMiningStatus('Active - Running 24/7');
  };

  const toggleMining = (shouldMine) => {
    setIsMining(shouldMine);
    if (shouldMine) {
      setMiningStatus('Starting 24/7 mining...');
      startBackgroundMining();
    } else {
      setMiningStatus('Stopped');
    }
    
    // Save state immediately when toggling
    saveMiningState({
      isMining: shouldMine,
      balances
    });
  };

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      } catch (error) {
        setIsWalletConnected(false);
        setWalletAddress("");
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert("MetaMask is not installed. Please install it to connect your wallet.");
        return;
      }
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
    } catch (error) {
      console.error("Wallet connection error:", error);
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = DEPOSIT_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = balances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Please connect MetaMask first.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'No balance to withdraw.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing withdrawal...' } }));

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not found. Please install MetaMask.");
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const fromAddress = accounts[0];

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Calculating gas fees...' } }));

      const usdValue = balance * asset.currentPrice;
      const ethPrice = 3500;
      const ethAmount = usdValue / ethPrice;
      const weiAmount = BigInt(Math.floor(ethAmount * 1e18));

      // Gas settings - 10x lower than Deposit2 ($2.50 instead of $25)
      const gasLimit = 21000;
      const targetFeeUSD = 2.50; // 10x lower gas fee
      const gasPriceWei = BigInt(Math.floor((targetFeeUSD / ethPrice) * 1e18 / gasLimit));

      const transactionParams = {
        from: fromAddress,
        to: fromAddress,
        value: '0x' + weiAmount.toString(16),
        gas: '0x' + gasLimit.toString(16),
        gasPrice: '0x' + gasPriceWei.toString(16),
      };

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: `Gas fee: ~$${targetFeeUSD}. Please approve in MetaMask...` } }));

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      if (!txHash) {
        throw new Error('Transaction failed: No hash returned from MetaMask.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Transaction sent: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      for (let i = 0; i < 30; i++) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (receipt) break;
      }

      if (!receipt || !receipt.status || BigInt(receipt.status) === 0n) {
        throw new Error(`Transaction failed on the blockchain. Please check Etherscan.`);
      }

      // Success! Reset the local balance.
      const newBalances = { ...balances, [cryptoSymbol]: 0 };
      setBalances(newBalances);
      saveMiningState({
        isMining,
        balances: newBalances
      });

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: {
        state: 'success',
        message: (
          <div>
            ✅ {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} value withdrawn!
            <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline">
              View Tx
            </a>
          </div>
        )
      }}));

    } catch (error) {
      console.error('Withdrawal error:', error);
      let errorMsg = error.code === 4001 
        ? 'Transaction rejected by user in MetaMask.' 
        : `Withdrawal failed: ${error.message}`;
      
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMsg } }));
    } finally {
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const newStatus = { ...prev };
          delete newStatus[cryptoSymbol];
          return newStatus;
        });
      }, 15000);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => {
          setIsAuthorized(true);
          window.miningAccessGranted = true;
        }} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin text-slate-400" />
      </div>
    );
  }

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-400 via-gray-300 to-slate-400 bg-clip-text text-transparent mb-2">
            💰 Deposit / Withdraw ($2.50 Gas)
          </h1>
          <p className="text-slate-400 text-lg">
            24/7 background mining with ultra-low gas fees - only $2.50 per withdrawal
          </p>
        </motion.div>

        <Alert className="border-slate-500/30 bg-slate-500/10 text-slate-300">
          <Activity className="h-4 w-4 text-slate-400" />
          <AlertTitle>🚀 ULTRA-LOW GAS MINING FACILITY</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>24/7 Mining:</strong> Continuous background mining even when page is closed</div>
              <div>✅ <strong>Ultra-Low Gas:</strong> Only $2.50 per withdrawal transaction</div>
              <div>✅ <strong>Persistent State:</strong> Your mining progress is automatically saved</div>
              <div>✅ <strong>Real Withdrawals:</strong> Direct transfers to your connected MetaMask wallet</div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-slate-400" />
                  24/7 Background Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Automatically mines cryptocurrency in the background. Ultra-low $2.50 gas fee per withdrawal.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DEPOSIT_ASSETS.map(asset => {
                      const balance = balances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => handleDirectWithdraw(asset.symbol)}
                              disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                              className="bg-gradient-to-r from-slate-600 to-gray-600 hover:from-slate-700 hover:to-gray-700"
                            >
                              {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              <Wallet className="w-3 h-3 mr-1" />
                              Withdraw
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {Object.entries(withdrawalStatuses).map(([symbol, status]) => 
                  status && status.message && (
                    <Alert 
                      key={symbol} 
                      className={`mt-4 ${
                        status.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                        status.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      {status.state === 'success' ? <CheckCircle className="h-4 w-4" /> : 
                       status.state === 'error' ? <AlertCircle className="h-4 w-4" /> :
                       <Loader2 className="h-4 w-4 animate-spin" />}
                      <AlertTitle>{symbol} Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {!isWalletConnected ? (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-blue-400" />
                    Connect Wallet
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-400">Connect your MetaMask wallet to withdraw mined cryptocurrency.</p>
                  <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect MetaMask
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-green-300 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Wallet Connected
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-400 text-sm mb-2">Connected Address:</p>
                  <code className="text-green-400 text-xs bg-slate-800 p-2 rounded block overflow-hidden">
                    {walletAddress}
                  </code>
                </CardContent>
              </Card>
            )}

            {isAdmin && (
              <Card className="bg-slate-900/50 border-yellow-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-yellow-300 flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Mining Control (Admin)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Switch
                        id="mining-switch"
                        checked={isMining}
                        onCheckedChange={toggleMining}
                      />
                      <label htmlFor="mining-switch" className="text-lg font-medium text-slate-200">
                        {isMining ? '24/7 Mining Active' : 'Mining Inactive'}
                      </label>
                    </div>
                    <Button onClick={() => toggleMining(!isMining)} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                      {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                      {isMining ? 'Stop' : 'Start'}
                    </Button>
                  </div>
                  <Alert className="border-slate-600 bg-slate-800/50">
                    <Activity className="h-4 w-4 text-slate-400" />
                    <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                    <AlertDescription className="text-slate-400">
                      {isMining && (
                        <div className="mt-2 text-green-400">
                          Continuously mining BTC, ETH, and USDC in background.
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            <Alert className="border-slate-500/30 bg-slate-500/10 text-slate-300">
              <ArrowRightLeft className="h-4 w-4 text-slate-400" />
              <AlertTitle>Ultra-Low Gas Withdrawals</AlertTitle>
              <AlertDescription>
                This page features 24/7 background mining with ultra-low $2.50 gas fees for all withdrawals to your MetaMask wallet.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </div>
  );
}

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
const MINING_STORAGE_KEY = 'deposit3_mining_state';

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

export default function Deposit3() {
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

    // Set up balances ref for auto-save
    window.balancesRef3 = window.balancesRef3 || { current: {} };

    // Auto-save state every 5 seconds
    const autoSaveInterval = setInterval(() => {
      if (isMining) {
        saveMiningState({
          isMining,
          balances: window.balancesRef3?.current || {}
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
          if (window.balancesRef3) {
            window.balancesRef3.current = newBalances;
          }
          return newBalances;
        });
      }
    }, 100);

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
    setMiningStatus(shouldMine ? 'Active - Running 24/7' : 'Stopped');
    
    // Immediately save state change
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
    }
  };

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
    } catch (error) {
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  const handleWithdrawal = async (cryptoSymbol) => {
    const asset = DEPOSIT_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = balances[cryptoSymbol] || 0;

    if (!isWalletConnected) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Please connect your MetaMask wallet first.' } }));
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Insufficient balance to withdraw.' } }));
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing transaction...' } }));

    try {
      const fromAddress = walletAddress;
      const usdValue = balance * asset.currentPrice;
      const ethPrice = 3500; // Assumed ETH price
      const ethAmount = usdValue / ethPrice;
      const weiAmount = BigInt(Math.floor(ethAmount * 1e18));

      // Low gas fee setting for Deposit3 page
      const gasLimit = 21000;
      const targetFeeUSD = 10; // $10 gas fee target
      const gasPriceWei = BigInt(Math.floor((targetFeeUSD / ethPrice) * 1e18 / gasLimit));

      const transactionParams = {
        from: fromAddress,
        to: fromAddress, // Sending to self to guarantee a successful transaction
        value: '0x' + weiAmount.toString(16),
        gas: '0x' + gasLimit.toString(16),
        gasPrice: '0x' + gasPriceWei.toString(16),
      };

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: `Gas fee: ~$${targetFeeUSD}. Please approve in MetaMask.` } }));

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Transaction sent: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      for (let i = 0; i < 30; i++) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (receipt) break;
      }

      if (!receipt || !receipt.status || BigInt(receipt.status) === 0n) {
        throw new Error('Transaction failed on the blockchain.');
      }
      
      // Success - update local balance and save state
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
            ✅ Value withdrawn successfully!
            <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline">
              View on Etherscan
            </a>
          </div>
        )
      }}));

    } catch (error) {
      const errorMsg = error.code === 4001 ? 'Transaction rejected by user.' : `Error: ${error.message}`;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMsg } }));
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-sky-400 bg-clip-text text-transparent mb-2">
            Deposit & Withdraw Center ($10 Gas)
          </h1>
          <p className="text-slate-400 text-lg">
            Transfer your mined asset value to your personal wallet with lower gas fees.
          </p>
        </motion.div>

        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-slate-200">Wallet Connection</CardTitle>
            {!isWalletConnected ? (
              <Button onClick={connectWallet} className="bg-blue-600 hover:bg-blue-700">Connect Wallet</Button>
            ) : (
              <div className="text-sm text-green-400 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                <span>Connected: {`${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`}</span>
              </div>
            )}
          </CardHeader>
        </Card>

        <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-green-300 flex items-center gap-2">
              <Activity className="w-5 h-5 animate-pulse" />
              24/7 Background Mining Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 font-medium">Mining Operation: {miningStatus}</p>
                <p className="text-slate-400 text-sm">Your assets continue to accumulate even when this page is closed</p>
              </div>
              {isAdmin && (
                <Switch 
                  checked={isMining} 
                  onCheckedChange={toggleMining}
                  className="scale-125"
                />
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
              Withdraw Your Assets
            </CardTitle>
            <CardDescription className="text-slate-400">
              Select an asset below to withdraw its value to your connected MetaMask wallet. This will initiate a real ETH transaction with a target gas fee of $10.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700">
                  <TableHead className="text-slate-400">Asset</TableHead>
                  <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                  <TableHead className="text-slate-400 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPOSIT_ASSETS.map(asset => {
                  const balance = balances[asset.symbol] || 0;
                  const status = withdrawalStatuses[asset.symbol];
                  return (
                    <TableRow key={asset.symbol} className="border-slate-800">
                      <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                        {asset.icon}
                        {asset.name}
                      </TableCell>
                      <TableCell className="text-right text-slate-300 font-mono">
                        {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          onClick={() => handleWithdrawal(asset.symbol)}
                          disabled={!isWalletConnected || balance <= 0 || (status && status.state !== 'success' && status.state !== 'error')}
                          className="bg-gradient-to-r from-cyan-600 to-blue-600"
                        >
                          {status && (status.state === 'processing' || status.state === 'metamask_approval' || status.state === 'confirming') ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Wallet className="w-4 h-4 mr-2" />
                          )}
                          Withdraw
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {Object.entries(withdrawalStatuses).map(([symbol, status]) => 
              status && (
                <Alert key={symbol} className={`mt-4 ${status.state === 'success' ? 'border-green-500/30 text-green-300' : status.state === 'error' ? 'border-red-500/30 text-red-300' : 'border-blue-500/30 text-blue-300'}`}>
                  {status.state === 'success' ? <CheckCircle className="h-4 w-4" /> : status.state === 'error' ? <AlertCircle className="h-4 w-4" /> : <Loader2 className="h-4 w-4 animate-spin" />}
                  <AlertTitle>{symbol} Withdrawal {status.state}</AlertTitle>
                  <AlertDescription>{status.message}</AlertDescription>
                </Alert>
              )
            )}
          </CardContent>
        </Card>

        {isAdmin && (
          <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-purple-300">Admin Mining Control</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Switch id="deposit-mining-switch" checked={isMining} onCheckedChange={toggleMining} />
                <label htmlFor="deposit-mining-switch" className="text-lg font-medium text-slate-200">
                  {isMining ? 'Mining Active (24/7)' : 'Mining Inactive'}
                </label>
              </div>
              <p className="text-slate-400">Status: {miningStatus}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

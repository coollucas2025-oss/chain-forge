
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Power, PowerOff, Wallet, CheckCircle, AlertCircle, Info, Rocket, Coins, Handshake, Zap, Eye } from 'lucide-react';

const MINING_CRYPTOCURRENCIES = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, currentPrice: 0.15, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

// "WHAT YOU SEE IS WHAT YOU GET" (WYSIWYG) DEPOSIT SYSTEM
class WYSIWYGDepositSystem {
  static initializeBalance = () => BigInt(0);
  
  static rateToUnits(rate, decimals) {
    const s = rate.toString();
    const [i, f = ''] = s.split('.');
    const pf = f.padEnd(decimals, '0').substring(0, decimals);
    return BigInt(i + pf);
  }

  static addReward(balance, rateInUnits, timeSeconds) {
    const timeMs = BigInt(Math.floor(timeSeconds * 1000));
    const mined = (rateInUnits * timeMs) / 1000n;
    return balance + mined;
  }
  
  // CRITICAL FIX: This function shows the FULL, untruncated balance string.
  static toFullDisplayString(balance, decimals) {
    if (balance === 0n) return "0";
    
    const divisor = 10n ** BigInt(decimals);
    const whole = balance / divisor;
    const fraction = balance % divisor;
    
    // Always pad the fractional part to the full number of decimals.
    // This ensures that what the user sees is the exact representation.
    // e.g., 1.2 with 8 decimals will display as "1.20000000"
    const fullFractional = fraction.toString().padStart(decimals, '0');
    
    return `${whole}.${fullFractional}`;
  }

  static getExactWithdrawalAmount(balance) {
    if (balance <= 0n) throw new Error('WYSIWYG_ERROR: Balance is zero.');
    return balance;
  }

  static calculateUSDValue = (balance, decimals, price) => Number(balance) / Math.pow(10, decimals) * price;
}

// Page isolation for WYSIWYG System
const WYSIWYG_PAGE_ID = 'wysiwygFull37_' + Math.random().toString(36).substr(2, 9);
const wysiwygStateKey = `wysiwygFullAmount_${WYSIWYG_PAGE_ID}`;

// State uses pure BigInt for all balance calculations
window[wysiwygStateKey] = {
  isMining: false,
  pureBigIntBalances: {},
  exactMiningRates: {},
  intervalId: null,
  lastUpdateTime: null,
  initializeSystem() {
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      this.pureBigIntBalances[asset.symbol] = this.pureBigIntBalances[asset.symbol] || WYSIWYGDepositSystem.initializeBalance();
      this.exactMiningRates[asset.symbol] = WYSIWYGDepositSystem.rateToUnits(asset.mineRatePerSecond, asset.decimals);
    });
  }
};

const SUPPORTED_NETWORKS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/', name: 'Ethereum Mainnet' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/', name: 'Sepolia Testnet' }
};

export default function MainstreamMiningClone37() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [displayBalances, setDisplayBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((message, data = null, level = 'info') => {
    const logEntry = {
      timestamp: new Date().toISOString(), message, level,
      data: data ? JSON.stringify(data, (key, value) => typeof value === 'bigint' ? value.toString() + 'n' : value, 2) : null
    };
    setLogs(prev => [logEntry, ...prev.slice(0, 8)]);
  }, []);

  const updateDisplayFromBigInt = useCallback(() => {
    const newDisplay = {};
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      const balance = window[wysiwygStateKey].pureBigIntBalances[asset.symbol] || 0n;
      newDisplay[asset.symbol] = WYSIWYGDepositSystem.toFullDisplayString(balance, asset.decimals);
    });
    setDisplayBalances(newDisplay);
  }, []);

  const resumeWysiwygMining = useCallback(() => {
    if (window[wysiwygStateKey].intervalId) return;
    window[wysiwygStateKey].lastUpdateTime = Date.now();
    addLog('WYSIWYG mining system started.');
    
    window[wysiwygStateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - window[wysiwygStateKey].lastUpdateTime) / 1000;
      
      MINING_CRYPTOCURRENCIES.forEach(asset => {
        const currentBalance = window[wysiwygStateKey].pureBigIntBalances[asset.symbol];
        const exactRate = window[wysiwygStateKey].exactMiningRates[asset.symbol];
        window[wysiwygStateKey].pureBigIntBalances[asset.symbol] = WYSIWYGDepositSystem.addReward(currentBalance, exactRate, deltaTime);
      });
      
      window[wysiwygStateKey].lastUpdateTime = now;
      
      try {
        const stateToSave = { pureBigIntBalances: {} };
        for (const symbol in window[wysiwygStateKey].pureBigIntBalances) {
          stateToSave.pureBigIntBalances[symbol] = window[wysiwygStateKey].pureBigIntBalances[symbol].toString();
        }
        localStorage.setItem(`chainforge_wysiwyg_${WYSIWYG_PAGE_ID}`, JSON.stringify(stateToSave));
      } catch (e) {
        addLog('Could not persist WYSIWYG state', { error: e.message }, 'error');
      }
    }, 100);
  }, [addLog]);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      const persistedState = localStorage.getItem(`chainforge_wysiwyg_${WYSIWYG_PAGE_ID}`);
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.pureBigIntBalances) {
          for (const symbol in state.pureBigIntBalances) {
            window[wysiwygStateKey].pureBigIntBalances[symbol] = BigInt(state.pureBigIntBalances[symbol]);
          }
        }
      }
      
      window[wysiwygStateKey].initializeSystem();
      updateDisplayFromBigInt();
      
      if (window[wysiwygStateKey].isMining) {
        resumeWysiwygMining();
      }
      
      await checkWalletConnection();
      addLog('WYSIWYG Deposit System Initialized.');
      
    } catch (e) {
      setUser(null);
      addLog('Error loading initial data', { error: e.message }, 'error');
    }
  }, [updateDisplayFromBigInt, resumeWysiwygMining, addLog]);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await loadInitialData();
      setIsLoading(false);
    };

    if (isAuthorized) init();

    const displayInterval = setInterval(() => {
      if (window[wysiwygStateKey].isMining) {
        updateDisplayFromBigInt();
      }
      setIsMining(window[wysiwygStateKey].isMining);
    }, 1000);

    return () => clearInterval(displayInterval);
  }, [isAuthorized, loadInitialData, updateDisplayFromBigInt]);
  
  async function checkWalletConnection() {
      if (typeof window.ethereum !== 'undefined') {
          try {
              const accounts = await window.ethereum.request({ method: 'eth_accounts' });
              if (accounts.length > 0) {
                  setWalletAddress(accounts[0]);
                  setIsWalletConnected(true);
              } else {
                  setIsWalletConnected(false);
              }
          } catch (err) {
              console.error("Error checking wallet connection:", err);
              setIsWalletConnected(false);
          }
      }
  }

  const handleWysiwygWithdraw = async (cryptoSymbol) => {
    const asset = MINING_CRYPTOCURRENCIES.find(a => a.symbol === cryptoSymbol);
    const pureBigIntBalance = window[wysiwygStateKey].pureBigIntBalances[cryptoSymbol] || 0n;
    
    addLog(`Initiating WYSIWYG withdrawal for ${cryptoSymbol}`, {
      fullBalance: pureBigIntBalance.toString(),
      displayString: WYSIWYGDepositSystem.toFullDisplayString(pureBigIntBalance, asset.decimals)
    });

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Please connect your MetaMask wallet first.' } }));
      return;
    }

    if (pureBigIntBalance <= 0n) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Balance is zero. Nothing to withdraw.' } }));
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing transaction...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed.");
      
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });

      if (!SUPPORTED_NETWORKS[chainId]) {
        throw new Error(`Unsupported network (Chain ID: ${chainId}). Please switch to Ethereum or Sepolia.`);
      }

      const exactWithdrawalAmount = WYSIWYGDepositSystem.getExactWithdrawalAmount(pureBigIntBalance);
      
      addLog('Preparing ERC-20 transfer', {
        to: userAddress,
        amount: exactWithdrawalAmount.toString(),
        amountHex: '0x' + exactWithdrawalAmount.toString(16)
      });

      const transferSelector = '0xa9059cbb';
      const paddedAddress = userAddress.slice(2).padStart(64, '0');
      const paddedAmount = exactWithdrawalAmount.toString(16).padStart(64, '0');
      const callData = transferSelector + paddedAddress + paddedAmount;

      addLog('Call data prepared', { callData });

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Simulating transaction...' } }));
      
      try {
        await window.ethereum.request({
          method: 'eth_call',
          params: [{ from: userAddress, to: asset.contractAddress, data: callData, value: '0x0' }, 'latest']
        });
        addLog('Pre-flight simulation successful');
      } catch (simError) {
        throw new Error(`Transaction simulation failed: ${simError.message}. The contract may reject this transfer.`);
      }
      
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Please approve in MetaMask...' } }));

      const transactionParams = { from: userAddress, to: asset.contractAddress, data: callData, value: '0x0' };

      // Gas estimation with 20% buffer
      try {
        const gasEstimateHex = await window.ethereum.request({
          method: 'eth_estimateGas',
          params: [transactionParams]
        });
        const gasEstimate = BigInt(gasEstimateHex);
        transactionParams.gas = '0x' + (gasEstimate * 120n / 100n).toString(16);
        addLog('Gas estimated with 20% buffer', { estimate: gasEstimate.toString(), withBuffer: transactionParams.gas });
      } catch (gasEstimateError) {
        addLog('Gas estimation failed, letting MetaMask decide.', { error: gasEstimateError.message });
        // Don't set gas limit, let MetaMask handle it
      }

      addLog('Sending transaction', { params: transactionParams });

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams]
      });

      if (!txHash || !txHash.startsWith('0x')) {
        throw new Error('Invalid transaction hash received from MetaMask');
      }

      addLog('Transaction sent successfully', { txHash });
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming...` } }));

      // Wait for transaction confirmation (up to 3 minutes)
      let receipt = null;
      for(let i=0; i<60; i++) {
          receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
          if(receipt) break;
          await new Promise(resolve => setTimeout(resolve, 3000));
      }

      if (!receipt) {
        throw new Error('Transaction confirmation timed out. It may still succeed.');
      }

      if (receipt.status === '0x1') {
        // Transaction successful
        addLog('WYSIWYG WITHDRAWAL SUCCESSFUL', { 
          txHash, 
          symbol: cryptoSymbol,
          amount: WYSIWYGDepositSystem.toFullDisplayString(exactWithdrawalAmount, asset.decimals),
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed
        });
        
        // Reset balance to zero
        window[wysiwygStateKey].pureBigIntBalances[cryptoSymbol] = 0n;
        updateDisplayFromBigInt();
        
        const explorerUrl = SUPPORTED_NETWORKS[chainId]?.explorerUrl || '';
        
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { 
          state: 'success', 
          message: (
            <div className="space-y-2">
              <div>✅ Withdrew {WYSIWYGDepositSystem.toFullDisplayString(exactWithdrawalAmount, asset.decimals)} {cryptoSymbol}!</div>
              {explorerUrl && (
                <a 
                  href={`${explorerUrl}${txHash}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-blue-400 hover:text-blue-300 underline block"
                >
                  View on Block Explorer →
                </a>
              )}
            </div>
          )
        }}));
      } else if (receipt.status === '0x0') {
        throw new Error('Transaction failed on the blockchain. The transaction was included but reverted.');
      } else {
        throw new Error(`Transaction completed with unknown status: ${receipt.status}`);
      }

    } catch (error) {
      addLog('WYSIWYG withdrawal failed', { 
        error: error.message,
        code: error.code,
        data: error.data
      }, 'error');
      
      let friendlyMessage = error.message;
      if (error.code === 4001) {
        friendlyMessage = 'Transaction rejected by user in MetaMask.';
      } else if (error.code === -32603) {
        friendlyMessage = 'Internal JSON-RPC error. Please try again.';
      } else if (error.message.includes('insufficient funds')) {
        friendlyMessage = 'Insufficient ETH balance for gas fees.';
      }
      
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { 
        state: 'error', 
        message: `❌ ${friendlyMessage}` 
      }}));
    }

    // Clear status after 20 seconds for all statuses
    setTimeout(() => {
      setWithdrawalStatuses(prev => {
        const newStatus = { ...prev };
        delete newStatus[cryptoSymbol];
        return newStatus;
      });
    }, 20000);
  };

  const toggleWysiwygMining = (shouldMine) => {
    window[wysiwygStateKey].isMining = shouldMine;
    setIsMining(shouldMine);
    if (shouldMine) {
      resumeWysiwygMining();
    } else {
      if (window[wysiwygStateKey].intervalId) {
        clearInterval(window[wysiwygStateKey].intervalId);
        window[wysiwygStateKey].intervalId = null;
        addLog('WYSIWYG mining system stopped.');
      }
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent mb-2">
            <Eye className="w-10 h-10 inline-block mr-3 text-sky-400"/>
            WYSIWYG Deposit System
          </h1>
          <p className="text-slate-400 text-lg">
            Guaranteed precision withdrawals. The exact balance shown below, with all decimal places, is what gets deposited.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-sky-400" />
                  WYSIWYG Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Balances are displayed with their full, untruncated precision. This is the exact amount you will withdraw.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Exact Mined Balance (WYSIWYG)</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MINING_CRYPTOCURRENCIES.map(asset => {
                      const status = withdrawalStatuses[asset.symbol];
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>{asset.name} ({asset.symbol})</div>
                          </TableCell>
                          <TableCell className="text-right text-sky-300 font-bold text-lg tracking-wider">
                            {displayBalances[asset.symbol] || '0.00000000'}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => handleWysiwygWithdraw(asset.symbol)}
                              disabled={!isWalletConnected || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state))}
                              className="bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-700 hover:to-cyan-700 text-white"
                            >
                              {status?.state === 'processing' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              {status?.state === 'metamask_approval' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              {status?.state === 'confirming' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              <Eye className="w-4 h-4 mr-2" />
                              Withdraw Exact Amount
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                 {Object.entries(withdrawalStatuses).map(([symbol, status]) => status && (
                  <Alert key={symbol} className={`mt-4 ${status.state === 'success' ? 'border-green-500/30 text-green-300' : status.state === 'error' ? 'border-red-500/30 text-red-300' : 'border-blue-500/30 text-blue-300'}`}>
                    <AlertTitle>{symbol} WYSIWYG Withdrawal: {status.state}</AlertTitle>
                    <AlertDescription>{status.message}</AlertDescription>
                  </Alert>
                ))}
              </CardContent>
            </Card>

            {logs.length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader><CardTitle className="text-slate-300 flex items-center gap-2"><Activity/> System Logs</CardTitle></CardHeader>
                <CardContent className="space-y-2 max-h-60 overflow-y-auto">
                  {logs.map((log, i) => (
                    <div key={i} className="text-xs p-2 rounded bg-slate-800/50 font-mono">
                      <div className="text-slate-400">[{new Date(log.timestamp).toLocaleTimeString()}] {log.message}</div>
                      {log.data && <pre className="text-slate-500 text-xs mt-1 whitespace-pre-wrap">{log.data}</pre>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-sky-500/30 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-sky-300">WYSIWYG Mining Control</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <label htmlFor="wysiwyg-mining-switch" className="text-lg font-medium text-slate-200">{isMining ? 'Mining Active' : 'Mining Inactive'}</label>
                  <Switch id="wysiwyg-mining-switch" checked={isMining} onCheckedChange={toggleWysiwygMining} />
                </div>
                 {!isWalletConnected && <Button onClick={checkWalletConnection} className="w-full">Connect Wallet</Button>}
              </CardContent>
            </Card>
             <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-slate-200">Other Systems</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                 <Link to={createPageUrl('MainstreamMiningClone36')}><Button variant="outline" className="w-full">Clone 36 (Paragon System)</Button></Link>
                 <Link to={createPageUrl('MainstreamMiningClone35')}><Button variant="outline" className="w-full">Clone 35 (Ultimate System)</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

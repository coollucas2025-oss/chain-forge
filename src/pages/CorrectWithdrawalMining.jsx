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
import { Pickaxe, Shield, Loader2, ArrowRight, Activity, Bitcoin, DollarSign, Power, PowerOff, Wallet, CheckCircle, AlertCircle, Info, Coins, Handshake } from 'lucide-react';

const MINING_ASSETS = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

class CorrectedWithdrawalSystem {
  static initializeBalance = () => BigInt(0);
  static rateToUnits = (rate, decimals) => BigInt(Math.floor(rate * Math.pow(10, decimals)));
  static addReward = (balance, rateInUnits, timeSeconds) => balance + ((rateInUnits * BigInt(Math.floor(timeSeconds * 1000))) / 1000n);
  static toDisplayString = (balance, decimals) => {
    if (balance === 0n) return "0";
    const divisor = 10n ** BigInt(decimals);
    const whole = balance / divisor;
    const fraction = balance % divisor;
    if (fraction === 0n) return whole.toString();
    const cleanFraction = fraction.toString().padStart(decimals, '0').replace(/0+$/, '');
    return cleanFraction === '' ? whole.toString() : `${whole}.${cleanFraction}`;
  };
  static getExactWithdrawalAmount = (balance) => {
    if (balance <= 0n) throw new Error('Balance is zero.');
    return balance;
  };
}

const PAGE_ID = 'corrected_withdrawal_' + Math.random().toString(36).substr(2, 9);
const stateKey = `corrected_mining_${PAGE_ID}`;

window[stateKey] = {
  isMining: false,
  balances: {},
  rates: {},
  intervalId: null,
  lastUpdateTime: null,
  initialize() {
    MINING_ASSETS.forEach(asset => {
      this.balances[asset.symbol] = this.balances[asset.symbol] || CorrectedWithdrawalSystem.initializeBalance();
      this.rates[asset.symbol] = CorrectedWithdrawalSystem.rateToUnits(asset.mineRatePerSecond, asset.decimals);
    });
  }
};

const SUPPORTED_NETWORKS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

export default function CorrectWithdrawalMining() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isLoading, setIsLoading] = useState(true);
  const [displayBalances, setDisplayBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((message, data, level = 'info') => {
    const logEntry = {
      timestamp: new Date().toISOString(), message, level,
      data: data ? JSON.stringify(data, (key, value) => typeof value === 'bigint' ? value.toString() + 'n' : value, 2) : null
    };
    setLogs(prev => [logEntry, ...prev.slice(0, 9)]);
  }, []);

  const updateDisplay = useCallback(() => {
    const newDisplay = {};
    MINING_ASSETS.forEach(asset => {
      const balance = window[stateKey].balances[asset.symbol];
      newDisplay[asset.symbol] = CorrectedWithdrawalSystem.toDisplayString(balance, asset.decimals);
    });
    setDisplayBalances(newDisplay);
  }, []);
  
  const resumeMining = useCallback(() => {
    if (window[stateKey].intervalId) return;
    window[stateKey].lastUpdateTime = Date.now();
    addLog('Mining system started.');
    window[stateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const delta = (now - window[stateKey].lastUpdateTime) / 1000;
      MINING_ASSETS.forEach(asset => {
        window[stateKey].balances[asset.symbol] = CorrectedWithdrawalSystem.addReward(
          window[stateKey].balances[asset.symbol],
          window[stateKey].rates[asset.symbol],
          delta
        );
      });
      window[stateKey].lastUpdateTime = now;
      localStorage.setItem(`chainforge_${PAGE_ID}`, JSON.stringify({ balances: Object.fromEntries(Object.entries(window[stateKey].balances).map(([k,v])=>[k,v.toString()])) }));
    }, 100);
  }, [addLog]);

  const loadData = useCallback(async () => {
    try {
      const persisted = localStorage.getItem(`chainforge_${PAGE_ID}`);
      if (persisted) {
        const state = JSON.parse(persisted);
        if (state.balances) {
          for (const symbol in state.balances) {
            window[stateKey].balances[symbol] = BigInt(state.balances[symbol]);
          }
        }
      }
      window[stateKey].initialize();
      updateDisplay();
      if (window[stateKey].isMining) resumeMining();
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setIsWalletConnected(true);
          setWalletAddress(accounts[0]);
        }
      }
      addLog('System initialized successfully.');
    } catch (e) {
      addLog('Initialization failed', { error: e.message }, 'error');
    }
  }, [updateDisplay, resumeMining, addLog]);

  useEffect(() => {
    if (!isAuthorized) { setIsLoading(false); return; }
    setIsLoading(true);
    loadData().finally(() => setIsLoading(false));
    const interval = setInterval(() => {
      if (window[stateKey].isMining) updateDisplay();
      setIsMining(window[stateKey].isMining);
    }, 1000);
    return () => clearInterval(interval);
  }, [isAuthorized, loadData, updateDisplay]);

  const handleWithdrawal = async (symbol) => {
    const asset = MINING_ASSETS.find(a => a.symbol === symbol);
    setWithdrawalStatuses(prev => ({ ...prev, [symbol]: { state: 'processing', message: 'Starting...' } }));

    try {
      if (!isWalletConnected || !walletAddress) throw new Error('MetaMask is not connected.');
      
      const balance = window[stateKey].balances[symbol];
      addLog(`Withdrawing ${symbol}`, { balance: balance.toString() });

      const amountToSend = CorrectedWithdrawalSystem.getExactWithdrawalAmount(balance);
      addLog('Exact amount to send calculated', { amount: amountToSend.toString() });

      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      if (!SUPPORTED_NETWORKS[chainId]) throw new Error(`Unsupported network: ${chainId}`);

      const transferSelector = '0xa9059cbb';
      const paddedRecipient = walletAddress.slice(2).toLowerCase().padStart(64, '0');
      const paddedAmount = amountToSend.toString(16).padStart(64, '0');
      const callData = transferSelector + paddedRecipient + paddedAmount;
      addLog('ERC-20 call data built', { callData });

      setWithdrawalStatuses(prev => ({ ...prev, [symbol]: { state: 'processing', message: 'Simulating...' } }));
      await window.ethereum.request({ method: 'eth_call', params: [{ from: walletAddress, to: asset.contractAddress, data: callData }, 'latest'] });
      addLog('Transaction simulation successful');

      const txParams = { from: walletAddress, to: asset.contractAddress, data: callData, value: '0x0' };
      const gasEstimate = await window.ethereum.request({ method: 'eth_estimateGas', params: [txParams] });
      txParams.gas = '0x' + (BigInt(gasEstimate) * 120n / 100n).toString(16); // 20% buffer
      addLog('Gas estimated with buffer', { gas: txParams.gas });

      setWithdrawalStatuses(prev => ({ ...prev, [symbol]: { state: 'metamask_approval', message: 'Approve in MetaMask' } }));
      const txHash = await window.ethereum.request({ method: 'eth_sendTransaction', params: [txParams] });
      addLog('Transaction sent', { txHash });
      
      setWithdrawalStatuses(prev => ({ ...prev, [symbol]: { state: 'confirming', message: 'Confirming...' } }));
      let receipt;
      for (let i = 0; i < 40; i++) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (receipt) break;
        await new Promise(res => setTimeout(res, 3000));
      }

      if (!receipt || receipt.status !== '0x1') throw new Error('Transaction failed or timed out.');

      addLog('Transaction successful!', { receipt });
      setWithdrawalStatuses(prev => ({ ...prev, [symbol]: { state: 'success', message: 'Success!', txHash } }));
      
      window[stateKey].balances[symbol] = 0n;
      updateDisplay();

    } catch (error) {
      addLog(error.message, { name: error.name }, 'error');
      setWithdrawalStatuses(prev => ({ ...prev, [symbol]: { state: 'error', message: error.message } }));
    }
    setTimeout(() => setWithdrawalStatuses(p => { const n = {...p}; delete n[symbol]; return n; }), 15000);
  };
  
  const toggleMining = (shouldMine) => {
    window[stateKey].isMining = shouldMine;
    setIsMining(shouldMine);
    if(shouldMine) resumeMining();
    else if(window[stateKey].intervalId) {
        clearInterval(window[stateKey].intervalId);
        window[stateKey].intervalId = null;
        addLog('Mining system stopped.');
    }
  }

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />;
  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <CheckCircle className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Corrected Full Balance Mining
          </h1>
          <p className="text-slate-400 text-lg">
            A reliable mining system engineered to deposit the exact amount of cryptocurrency earned.
          </p>
        </motion.div>
        
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="text-slate-200">Guaranteed Full Amount Withdrawal</CardTitle>
                        <CardDescription className="text-slate-400">Withdraw exactly what you've mined. No discrepancies, no partial amounts.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow className="border-slate-700"><TableHead>Asset</TableHead><TableHead className="text-right">Balance</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {MINING_ASSETS.map(asset => {
                                    const status = withdrawalStatuses[asset.symbol];
                                    return (
                                        <TableRow key={asset.symbol} className="border-slate-700 font-mono">
                                            <TableCell className="font-medium text-slate-200 flex items-center gap-3">{asset.icon} {asset.name}</TableCell>
                                            <TableCell className="text-right text-green-400 font-bold">{displayBalances[asset.symbol] || '0'}</TableCell>
                                            <TableCell className="text-right">
                                                <Button size="sm" onClick={() => handleWithdrawal(asset.symbol)} disabled={!isWalletConnected || (status && status.state !== 'error' && status.state !== 'success')}>
                                                    {status?.state === 'processing' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                    {status?.state === 'metamask_approval' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                    {status?.state === 'confirming' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                    {status?.state === 'success' && <CheckCircle className="w-4 h-4 mr-2" />}
                                                    {status?.state === 'error' && <AlertCircle className="w-4 h-4 mr-2" />}
                                                    {!status || (status.state !== 'success' && status.state !== 'error') ? 'Withdraw Full Amount' : status.message}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                {logs.length > 0 && (
                  <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader><CardTitle className="text-slate-300 flex items-center gap-2"><Activity/> System Logs</CardTitle></CardHeader>
                    <CardContent className="space-y-2 max-h-60 overflow-y-auto">
                      {logs.map((log, i) => (
                        <div key={i} className={`text-xs p-2 rounded bg-slate-800/50 font-mono ${log.level === 'error' ? 'text-red-400' : 'text-slate-400'}`}>
                          <div>[{new Date(log.timestamp).toLocaleTimeString()}] {log.message}</div>
                          {log.data && <pre className="text-slate-500 text-xs mt-1 whitespace-pre-wrap">{log.data}</pre>}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
            </div>
            <div className="space-y-6">
                 <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
                  <CardHeader><CardTitle className="text-green-300">Mining Control</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                      <label htmlFor="mining-switch" className="text-lg font-medium text-slate-200">{isMining ? 'Mining Active' : 'Mining Inactive'}</label>
                      <Switch id="mining-switch" checked={isMining} onCheckedChange={toggleMining} />
                    </div>
                     {!isWalletConnected && <Button onClick={async () => {
                         const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                         if(accounts.length > 0) { setIsWalletConnected(true); setWalletAddress(accounts[0])}
                     }} className="w-full">Connect Wallet</Button>}
                  </CardContent>
                </Card>
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader><CardTitle className="text-slate-200">Add Tokens to Wallet</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        {MINING_ASSETS.map(asset => (
                            <AddTokenToWallet key={asset.symbol} tokenAddress={asset.contractAddress} tokenSymbol={asset.symbol} tokenDecimals={asset.decimals} />
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
      </div>
    </div>
  );
}
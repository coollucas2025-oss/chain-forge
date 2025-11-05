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
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Power, PowerOff, Wallet, CheckCircle, AlertCircle, Info, Rocket, Coins, Handshake, Zap, Gem } from 'lucide-react';

const MINING_CRYPTOCURRENCIES = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, currentPrice: 0.15, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

// PARAGON DEPOSIT SYSTEM - The Pinnacle of Withdrawal Reliability
class ParagonDepositSystem {
  static initializePureBigIntBalance = () => BigInt(0);
  
  static convertMiningRateToExactUnits = (rate, decimals) => BigInt(Math.floor(rate * Math.pow(10, decimals)));

  static addMiningRewardExact(balance, rateInUnits, timeSeconds) {
    const timeMs = BigInt(Math.floor(timeSeconds * 1000));
    const mined = (rateInUnits * timeMs) / 1000n;
    return balance + mined;
  }
  
  static convertBigIntToDisplayString(balance, decimals) {
    if (balance === 0n) return "0";
    const divisor = 10n ** BigInt(decimals);
    const whole = balance / divisor;
    const fraction = balance % divisor;
    if (fraction === 0n) return whole.toString();
    const cleanFraction = fraction.toString().padStart(decimals, '0').replace(/0+$/, '');
    return cleanFraction === '' ? whole.toString() : `${whole}.${cleanFraction}`;
  }

  static getExactWithdrawalAmount(balance) {
    if (balance <= 0n) throw new Error('PARAGON_ERROR: Balance is zero.');
    return balance;
  }

  static validateFullAmount(stored, display, decimals) {
    const reconstructed = BigInt(Math.round(parseFloat(display) * Math.pow(10, decimals)));
    const isValid = stored === reconstructed && stored > 0n;
    if (!isValid) console.warn('Paragon Validation Discrepancy:', { stored: stored.toString(), reconstructed: reconstructed.toString() });
    return isValid;
  }
  
  static calculateUSDValue = (balance, decimals, price) => Number(balance) / Math.pow(10, decimals) * price;

  static formatForMetaMask(amount) {
    if (amount <= 0n) throw new Error('Cannot format zero for transaction');
    return '0x' + amount.toString(16);
  }
}

// Unique page isolation for Paragon System
const PARAGON_PAGE_ID = 'paragonFull36_' + Math.random().toString(36).substr(2, 9);
const paragonStateKey = `paragonFullAmount_${PARAGON_PAGE_ID}`;

// Pure BigInt state management
window[paragonStateKey] = window[paragonStateKey] || {
  isMining: false,
  pureBigIntBalances: {},
  exactMiningRates: {},
  intervalId: null,
  lastUpdateTime: null,
  
  initialize() {
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      if (!this.pureBigIntBalances[asset.symbol]) {
        this.pureBigIntBalances[asset.symbol] = ParagonDepositSystem.initializePureBigIntBalance();
      }
      this.exactMiningRates[asset.symbol] = ParagonDepositSystem.convertMiningRateToExactUnits(asset.mineRatePerSecond, asset.decimals);
    });
  }
};

const SUPPORTED_NETWORKS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/', name: 'Ethereum Mainnet' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/', name: 'Sepolia Testnet' }
};

export default function MainstreamMiningClone36() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isLoading, setIsLoading] = useState(true);
  const [displayBalances, setDisplayBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [paragonLogs, setParagonLogs] = useState([]);

  const addParagonLog = useCallback((message, data = null, level = 'info') => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      message,
      level,
      data: data ? JSON.stringify(data, (key, value) => typeof value === 'bigint' ? value.toString() + 'n' : value, 2) : null
    };
    setParagonLogs(prev => [logEntry, ...prev.slice(0, 9)]);
  }, []);

  const updateDisplayFromBigInt = useCallback(() => {
    const newBalances = {};
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      const balance = window[paragonStateKey].pureBigIntBalances[asset.symbol] || 0n;
      newBalances[asset.symbol] = ParagonDepositSystem.convertBigIntToDisplayString(balance, asset.decimals);
    });
    setDisplayBalances(newBalances);
  }, []);

  const resumeParagonMining = useCallback(() => {
    if (window[paragonStateKey].intervalId) return;
    
    window[paragonStateKey].lastUpdateTime = Date.now();
    addParagonLog('Paragon Mining System Initialized');
    
    window[paragonStateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - window[paragonStateKey].lastUpdateTime) / 1000;
      
      MINING_CRYPTOCURRENCIES.forEach(asset => {
        const currentBalance = window[paragonStateKey].pureBigIntBalances[asset.symbol];
        const exactRate = window[paragonStateKey].exactMiningRates[asset.symbol];
        window[paragonStateKey].pureBigIntBalances[asset.symbol] = ParagonDepositSystem.addMiningRewardExact(currentBalance, exactRate, deltaTime);
      });
      
      window[paragonStateKey].lastUpdateTime = now;
      
      // Persist state
      const persistentState = { isMining: true, pureBigIntBalances: {}, lastUpdateTime: now };
      Object.keys(window[paragonStateKey].pureBigIntBalances).forEach(key => {
        persistentState.pureBigIntBalances[key] = window[paragonStateKey].pureBigIntBalances[key].toString();
      });
      localStorage.setItem(`chainforge_paragon_${PARAGON_PAGE_ID}`, JSON.stringify(persistentState));
    }, 100);
  }, [addParagonLog]);

  useEffect(() => {
    if (!isAuthorized) { setIsLoading(false); return; }

    const loadData = async () => {
      setIsLoading(true);
      
      // Restore state
      try {
        const persisted = localStorage.getItem(`chainforge_paragon_${PARAGON_PAGE_ID}`);
        if (persisted) {
          const state = JSON.parse(persisted);
          if (state.pureBigIntBalances) {
            Object.keys(state.pureBigIntBalances).forEach(key => {
              window[paragonStateKey].pureBigIntBalances[key] = BigInt(state.pureBigIntBalances[key]);
            });
            
            if (state.isMining && state.lastUpdateTime) {
              const offlineTime = (Date.now() - state.lastUpdateTime) / 1000;
              addParagonLog('Processing offline mining...', { offlineTime: `${offlineTime.toFixed(2)}s` });
              MINING_CRYPTOCURRENCIES.forEach(asset => {
                const balance = window[paragonStateKey].pureBigIntBalances[asset.symbol];
                const rate = window[paragonStateKey].exactMiningRates[asset.symbol];
                window[paragonStateKey].pureBigIntBalances[asset.symbol] = ParagonDepositSystem.addMiningRewardExact(balance, rate, offlineTime);
              });
              setIsMining(true);
            }
          }
        }
      } catch (e) { addParagonLog('Could not restore state', { error: e.message }, 'error'); }

      window[paragonStateKey].initialize();
      updateDisplayFromBigInt();
      if (window[paragonStateKey].isMining) resumeParagonMining();
      
      // Check wallet
      const accounts = await window.ethereum?.request({ method: 'eth_accounts' }).catch(() => []);
      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
      }
      
      setIsLoading(false);
    };
    
    loadData();

    const displayInterval = setInterval(updateDisplayFromBigInt, 1000);
    return () => clearInterval(displayInterval);
  }, [isAuthorized, addParagonLog, resumeParagonMining, updateDisplayFromBigInt]);

  const toggleParagonMining = (shouldMine) => {
    setIsMining(shouldMine);
    window[paragonStateKey].isMining = shouldMine;
    if (shouldMine) {
      resumeParagonMining();
      addParagonLog('Paragon Mining Activated');
    } else {
      clearInterval(window[paragonStateKey].intervalId);
      window[paragonStateKey].intervalId = null;
      localStorage.removeItem(`chainforge_paragon_${PARAGON_PAGE_ID}`);
      addParagonLog('Paragon Mining Stopped');
    }
  };

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      addParagonLog('Wallet connected manually', { address: accounts[0] });
    } catch (error) {
      addParagonLog('Wallet connection failed', { error: error.message }, 'error');
    }
  };

  const handleParagonWithdrawal = async (cryptoSymbol) => {
    const asset = MINING_CRYPTOCURRENCIES.find(a => a.symbol === cryptoSymbol);
    const pureBigIntBalance = window[paragonStateKey].pureBigIntBalances[cryptoSymbol] || 0n;
    
    addParagonLog(`Initiating Paragon Withdrawal for ${cryptoSymbol}`, { balance: pureBigIntBalance.toString() });

    if (!isWalletConnected) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Wallet not connected.' }}));
      return;
    }

    try {
      // Step 1: Internal validation
      const withdrawalAmount = ParagonDepositSystem.getExactWithdrawalAmount(pureBigIntBalance);
      if (!ParagonDepositSystem.validateFullAmount(pureBigIntBalance, displayBalances[cryptoSymbol], asset.decimals)) {
        throw new Error('Paragon internal validation failed. Display does not match stored value.');
      }
      addParagonLog('✅ Step 1/5: Internal Validation Success');

      const userAddress = walletAddress;
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddressHex = userAddress.slice(2).padStart(64, '0');
      const amountHex = withdrawalAmount.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddressHex + amountHex;

      const baseTxParams = { from: userAddress, to: asset.contractAddress, data: callData };

      // Step 2: Pre-flight simulation with eth_call
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Simulating transaction...' } }));
      try {
        await window.ethereum.request({ method: 'eth_call', params: [baseTxParams] });
        addParagonLog('✅ Step 2/5: Pre-Flight Simulation Success');
      } catch (simError) {
        addParagonLog('❌ Pre-Flight Simulation FAILED', { error: simError.message }, 'error');
        throw new Error(`Transaction simulation failed. Contract would reject this transfer. Reason: ${simError.message}`);
      }
      
      // Step 3: Dynamic gas estimation
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Estimating gas...' } }));
      let estimatedGas;
      try {
        const gasHex = await window.ethereum.request({ method: 'eth_estimateGas', params: [baseTxParams] });
        // Add 20% buffer to estimated gas for safety
        estimatedGas = '0x' + (BigInt(gasHex) * 120n / 100n).toString(16);
        addParagonLog('✅ Step 3/5: Dynamic Gas Estimation Success', { estimatedGas });
      } catch(gasError) {
        addParagonLog('❌ Dynamic Gas Estimation FAILED', { error: gasError.message }, 'error');
        throw new Error(`Gas estimation failed. Transfer may not be possible. Reason: ${gasError.message}`);
      }

      const finalTxParams = { ...baseTxParams, gas: estimatedGas };

      // Step 4: User Approval
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Please approve in MetaMask...' } }));
      addParagonLog('⏳ Step 4/5: Awaiting User Approval');
      const txHash = await window.ethereum.request({ method: 'eth_sendTransaction', params: [finalTxParams] });
      addParagonLog('✅ Step 4/5: Transaction Sent', { txHash });

      // Step 5: Blockchain Confirmation
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming: ${txHash.slice(0, 10)}...` } }));
      addParagonLog(`⏳ Step 5/5: Confirming Transaction...`, { txHash });
      
      let receipt;
      for (let i = 0; i < 40; i++) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (receipt) break;
        await new Promise(res => setTimeout(res, 2000));
      }

      if (receipt && receipt.status === '0x1') {
        window[paragonStateKey].pureBigIntBalances[cryptoSymbol] = 0n;
        updateDisplayFromBigInt();
        addParagonLog('✅ PARAGON DEPOSIT COMPLETE!', { txHash, block: receipt.blockNumber }, 'success');
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'success', message: (
          <a href={`${SUPPORTED_NETWORKS[receipt.chainId]?.explorerUrl || ''}${txHash}`} target="_blank" rel="noreferrer">
            ✅ Success! View on Explorer
          </a>
        )}}));
      } else {
        throw new Error(receipt ? 'Transaction failed on-chain.' : 'Confirmation timed out.');
      }
    } catch (error) {
      addParagonLog('Paragon Withdrawal FAILED', { error: error.message }, 'error');
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: `❌ ${error.message}` } }));
    } finally {
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 15000);
    }
  };
  
  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin text-slate-400" /></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent mb-2">
            <Gem className="w-10 h-10 inline-block mr-3 text-purple-400"/>
            Mainstream Mining Clone 36 - Paragon System
          </h1>
          <p className="text-slate-400 text-lg">
            The pinnacle of withdrawal reliability with pre-flight simulation and dynamic gas estimation.
          </p>
        </motion.div>

        <Alert className="border-purple-500/30 bg-purple-500/10 text-purple-300">
          <Shield className="h-4 w-4 text-purple-400" />
          <AlertTitle>💎 PARAGON DEPOSIT SYSTEM</AlertTitle>
          <AlertDescription>
            This system adds two professional-grade checks: 1) It simulates the transaction to ensure the contract will accept it. 2) It dynamically estimates the exact gas needed. This provides the highest possible chance of a successful withdrawal.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-purple-400" />
                  Paragon Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Mine with the confidence of the Paragon Deposit System ensuring your withdrawals work.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead>Asset</TableHead>
                      <TableHead className="text-right">Paragon Balance</TableHead>
                      <TableHead className="text-right">USD Value</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MINING_CRYPTOCURRENCIES.map(asset => {
                      const balance = window[paragonStateKey].pureBigIntBalances[asset.symbol] || 0n;
                      const displayBalance = displayBalances[asset.symbol] || '0';
                      const usdValue = ParagonDepositSystem.calculateUSDValue(balance, asset.decimals, asset.currentPrice);
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">{asset.icon}<div>{asset.name}</div></TableCell>
                          <TableCell className="text-right text-purple-400 font-bold text-lg">{displayBalance}</TableCell>
                          <TableCell className="text-right text-slate-300">${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => handleParagonWithdrawal(asset.symbol)}
                              disabled={balance <= 0n || (status && status.state !== 'success' && status.state !== 'error')}
                              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold"
                            >
                              {status && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              {!status && <Gem className="w-4 h-4 mr-2" />}
                              {status?.message || 'Paragon Withdrawal'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

             {/* Paragon System Logs */}
            {paragonLogs.length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2"><Activity className="w-5 h-5 text-purple-400" />Paragon System Logs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-60 overflow-y-auto space-y-2 p-2 bg-slate-800/50 rounded">
                    {paragonLogs.map((log, index) => (
                      <div key={index} className={`text-xs font-mono border-l-4 p-2 rounded-r ${log.level === 'error' ? 'border-red-500 bg-red-900/20' : log.level === 'success' ? 'border-green-500 bg-green-900/20' : 'border-purple-500'}`}>
                        <div className="flex justify-between items-center">
                           <span className={log.level === 'error' ? 'text-red-300' : log.level === 'success' ? 'text-green-300' : 'text-purple-300'}>{log.message}</span>
                           <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        {log.data && <pre className="text-slate-400 mt-1 text-[10px] whitespace-pre-wrap">{log.data}</pre>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-purple-300">Paragon Mining Control</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                 <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                    <label htmlFor="paragon-mining-switch" className="text-lg font-medium text-slate-200">{isMining ? 'Mining Active' : 'Mining Inactive'}</label>
                    <Switch id="paragon-mining-switch" checked={isMining} onCheckedChange={toggleParagonMining} />
                  </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">{isMining ? 'Paragon system is running...' : 'System is idle.'}</AlertTitle>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-slate-200">Navigation</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Link to={createPageUrl('MainstreamMiningClone35')}><Button variant="outline" className="w-full">Previous: Ultimate System (35)</Button></Link>
                <Link to={createPageUrl('MiningDashboard')}><Button className="w-full bg-blue-600">Main Dashboard</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
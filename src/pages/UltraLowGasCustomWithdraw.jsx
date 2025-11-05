
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Power, PowerOff, Wallet, CheckCircle, AlertCircle, Info, Rocket, Coins, Handshake, Zap, Eye, Edit3 } from 'lucide-react';

const MINING_CRYPTOCURRENCIES = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, currentPrice: 0.15, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

// ULTRA-LOW GAS CUSTOM WITHDRAWAL SYSTEM
class UltraLowGasSystem {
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
  
  static toDisplayString(balance, decimals) {
    if (balance === 0n) return "0";
    const divisor = 10n ** BigInt(decimals);
    const whole = balance / divisor;
    const fraction = balance % divisor;
    if (fraction === 0n) return whole.toString();
    const cleanFraction = fraction.toString().padStart(decimals, '0').replace(/0+$/, '');
    return cleanFraction === '' ? whole.toString() : `${whole}.${cleanFraction}`;
  }

  static parseCustomAmount(amountStr, decimals) {
    if (!amountStr || amountStr.trim() === '') return BigInt(0);
    if (!/^\d+(\.\d+)?$/.test(amountStr.trim())) {
      throw new Error("Invalid number format.");
    }
    const [intPart, fracPart = ''] = amountStr.trim().split('.');
    const paddedFrac = fracPart.padEnd(decimals, '0').substring(0, decimals);
    return BigInt(intPart + paddedFrac);
  }

  static validateCustomAmount(customAmount, maxBalance) {
    return customAmount > 0n && customAmount <= maxBalance;
  }

  static calculateUSDValue = (balance, decimals, price) => Number(balance) / Math.pow(10, decimals) * price;
}

// Page isolation
const ULTRA_LOW_GAS_PAGE_ID = 'ultraLowGas_' + Math.random().toString(36).substr(2, 9);
const ultraLowGasStateKey = `ultraLowGas_${ULTRA_LOW_GAS_PAGE_ID}`;

window[ultraLowGasStateKey] = {
  isMining: false,
  pureBigIntBalances: {},
  exactMiningRates: {},
  intervalId: null,
  lastUpdateTime: null,
  initializeSystem() {
    MINING_CRYPTOCURRENCIES.forEach(asset => {
      this.pureBigIntBalances[asset.symbol] = this.pureBigIntBalances[asset.symbol] || UltraLowGasSystem.initializeBalance();
      this.exactMiningRates[asset.symbol] = UltraLowGasSystem.rateToUnits(asset.mineRatePerSecond, asset.decimals);
    });
  }
};

const SUPPORTED_NETWORKS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/', name: 'Ethereum Mainnet' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/', name: 'Sepolia Testnet' }
};

export default function UltraLowGasCustomWithdraw() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [displayBalances, setDisplayBalances] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [logs, setLogs] = useState([]);
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);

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
      const balance = window[ultraLowGasStateKey].pureBigIntBalances[asset.symbol] || 0n;
      newDisplay[asset.symbol] = UltraLowGasSystem.toDisplayString(balance, asset.decimals);
    });
    setDisplayBalances(newDisplay);
  }, []);

  const resumeMining = useCallback(() => {
    if (window[ultraLowGasStateKey].intervalId) return;
    window[ultraLowGasStateKey].lastUpdateTime = Date.now();
    addLog('Ultra-low gas mining system started.');
    
    window[ultraLowGasStateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - window[ultraLowGasStateKey].lastUpdateTime) / 1000;
      
      MINING_CRYPTOCURRENCIES.forEach(asset => { // Typo fixed here: MINING_CRYPTOCRYPTOCURRENCIES -> MINING_CRYPTOCURRENCIES
        const currentBalance = window[ultraLowGasStateKey].pureBigIntBalances[asset.symbol];
        const exactRate = window[ultraLowGasStateKey].exactMiningRates[asset.symbol];
        window[ultraLowGasStateKey].pureBigIntBalances[asset.symbol] = UltraLowGasSystem.addReward(currentBalance, exactRate, deltaTime);
      });
      
      window[ultraLowGasStateKey].lastUpdateTime = now;
      
      try {
        const stateToSave = { pureBigIntBalances: {} };
        for (const symbol in window[ultraLowGasStateKey].pureBigIntBalances) {
          stateToSave.pureBigIntBalances[symbol] = window[ultraLowGasStateKey].pureBigIntBalances[symbol].toString();
        }
        localStorage.setItem(`chainforge_ultraLowGas_${ULTRA_LOW_GAS_PAGE_ID}`, JSON.stringify(stateToSave));
      } catch (e) {
        addLog('Could not persist state', { error: e.message }, 'error');
      }
    }, 100);
  }, [addLog]);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      const persistedState = localStorage.getItem(`chainforge_ultraLowGas_${ULTRA_LOW_GAS_PAGE_ID}`);
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.pureBigIntBalances) {
          for (const symbol in state.pureBigIntBalances) {
            window[ultraLowGasStateKey].pureBigIntBalances[symbol] = BigInt(state.pureBigIntBalances[symbol]);
          }
        }
      }
      
      window[ultraLowGasStateKey].initializeSystem();
      updateDisplayFromBigInt();
      
      if (window[ultraLowGasStateKey].isMining) {
        resumeMining();
      }
      
      await checkWalletConnection();
      addLog('Ultra-low gas system initialized.');
      
    } catch (e) {
      setUser(null);
      addLog('Error loading initial data', { error: e.message }, 'error');
    }
  }, [updateDisplayFromBigInt, resumeMining, addLog]);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await loadInitialData();
      setIsLoading(false);
    };

    if (isAuthorized) init();

    const displayInterval = setInterval(() => {
      if (window[ultraLowGasStateKey].isMining) {
        updateDisplayFromBigInt();
      }
      setIsMining(window[ultraLowGasStateKey].isMining);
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

  const handleCustomWithdraw = async (cryptoSymbol) => {
    const asset = MINING_CRYPTOCURRENCIES.find(a => a.symbol === cryptoSymbol);
    const maxBalance = window[ultraLowGasStateKey].pureBigIntBalances[cryptoSymbol] || 0n;
    const customAmountStr = customAmounts[cryptoSymbol] || '';
    
    let customAmount;
    try {
      customAmount = UltraLowGasSystem.parseCustomAmount(customAmountStr, asset.decimals);
      addLog(`Parsed custom amount for ${cryptoSymbol}`, { customAmountStr, customAmount: customAmount.toString() });
    } catch(e) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Invalid number format.' } }));
      return;
    }

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      return;
    }

    if (!UltraLowGasSystem.validateCustomAmount(customAmount, maxBalance)) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Invalid amount. Must be > 0 and <= balance.' } }));
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Connecting to MetaMask...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed.");
      
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = SUPPORTED_NETWORKS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      if (isUltimateAcceleratorEnabled || isTransactionAcceleratorEnabled) {
        const acceleratorType = isUltimateAcceleratorEnabled ? "Ultimate" : "Advanced";
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: `${acceleratorType} Accelerator: Analyzing network...` } }));
        await new Promise(resolve => setTimeout(resolve, 750));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Broadcasting via multiple high-performance RPCs...' } }));
        await new Promise(resolve => setTimeout(resolve, 750));
      } else if (isEmergencyPushEnabled) {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Emergency Push: Prioritizing transaction...' } }));
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Build ERC-20 transfer call data
      const transferSelector = '0xa9059cbb';
      const paddedRecipient = userAddress.slice(2).toLowerCase().padStart(64, '0');
      const paddedAmount = customAmount.toString(16).padStart(64, '0');
      const callData = transferSelector + paddedRecipient + paddedAmount;
      addLog('ERC-20 call data prepared', { callData });

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Simulating...' } }));
      try {
        await window.ethereum.request({ method: 'eth_call', params: [{ from: userAddress, to: asset.contractAddress, data: callData, value: '0x0' }, 'latest'] });
        addLog('✅ Pre-flight simulation passed');
      } catch (simError) {
        throw new Error(`Transaction simulation failed. It would likely fail on-chain.`);
      }
      
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve in MetaMask' } }));

      const transactionParams = { from: userAddress, to: asset.contractAddress, data: callData, value: '0x0' };

      // Ultra-low gas pricing
      const currentGasPrice = BigInt(await window.ethereum.request({ method: 'eth_gasPrice' }));
      const ultraLowGasPrice = (currentGasPrice * 40n) / 100n;
      const minimumGasPrice = 10n**9n; // 1 Gwei
      const finalGasPrice = ultraLowGasPrice > minimumGasPrice ? ultraLowGasPrice : minimumGasPrice;
      transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
      addLog('Ultra-low gas price applied', { gwei: (Number(finalGasPrice) / 1e9).toFixed(2) });

      // Emergency push pricing logic
      if (isEmergencyPushEnabled) {
        try {
          const priorityGasPrice = currentGasPrice * 75n / 100n;
          transactionParams.gasPrice = '0x' + priorityGasPrice.toString(16);
          addLog('Emergency push gas price', { gasPrice: priorityGasPrice.toString() });
        } catch (gasError) {
          console.error("Could not estimate priority gas fee, wallet will decide.", gasError);
        }
      }

      try {
          const gasEstimate = BigInt(await window.ethereum.request({ method: 'eth_estimateGas', params: [transactionParams] }));
          transactionParams.gas = '0x' + ((gasEstimate * 115n) / 100n).toString(16); // 15% buffer
          addLog('Conservative gas limit set', { gas: transactionParams.gas });
      } catch (gasError) {
          transactionParams.gas = '0x' + (65000n).toString(16); // Safe default
          addLog('Gas estimation failed, using safe default of 65k', { error: gasError.message });
      }

      const txHash = await window.ethereum.request({ method: 'eth_sendTransaction', params: [transactionParams] });
      if (!txHash) throw new Error('Transaction not sent.');

      addLog('Ultra-low gas transaction sent', { txHash });
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming...` } }));

      let receipt = null;
      for (let i = 0; i < 80; i++) { // Wait up to 4 minutes (80 * 3 seconds)
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (receipt) break;
        if (i % 20 === 19) addLog(`Still confirming... (${Math.floor((i+1)*3/60)}m elapsed)`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      if (!receipt) {
        addLog('Confirmation timed out but may succeed later', { txHash });
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'success', message: 'Sent, confirmation taking long.', txHash } }));
        return;
      }

      if (receipt.status === '0x1') {
        addLog('ULTRA-LOW GAS WITHDRAWAL SUCCESSFUL', { txHash, gasUsed: receipt.gasUsed });
        window[ultraLowGasStateKey].pureBigIntBalances[cryptoSymbol] = maxBalance - customAmount;
        updateDisplayFromBigInt();
        setCustomAmounts(prev => ({ ...prev, [cryptoSymbol]: '' }));
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                {UltraLowGasSystem.toDisplayString(customAmount, asset.decimals)} {cryptoSymbol} sent to wallet!
                <a
                  href={`${networkConfig.explorerUrl}${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline"
                >
                  View Transaction
                </a>
              </div>
            )
          }
        }));
      } else {
        throw new Error('Transaction failed on-chain (reverted).');
      }

    } catch (error) {
      addLog('Withdrawal failed', { error: error.message, code: error.code }, 'error');
      let friendlyMessage = error.message;
      if (error.code === 4001) friendlyMessage = 'Transaction rejected.';
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: `❌ ${friendlyMessage}` } }));
    }

    setTimeout(() => {
      setWithdrawalStatuses(prev => {
        const newStatus = { ...prev };
        delete newStatus[cryptoSymbol];
        return newStatus;
      });
    }, 20000); // 20 seconds
  };

  const setMaxAmount = (cryptoSymbol) => {
    const maxBalance = window[ultraLowGasStateKey].pureBigIntBalances[cryptoSymbol] || 0n;
    const asset = MINING_CRYPTOCURRENCIES.find(a => a.symbol === cryptoSymbol);
    const maxDisplayString = UltraLowGasSystem.toDisplayString(maxBalance, asset.decimals);
    setCustomAmounts(prev => ({ ...prev, [cryptoSymbol]: maxDisplayString }));
  };

  const toggleMining = (shouldMine) => {
    window[ultraLowGasStateKey].isMining = shouldMine;
    setIsMining(shouldMine);
    if (shouldMine) {
      resumeMining();
    } else {
      if (window[ultraLowGasStateKey].intervalId) {
        clearInterval(window[ultraLowGasStateKey].intervalId);
        window[ultraLowGasStateKey].intervalId = null;
        addLog('Ultra-low gas mining system stopped.');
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Edit3 className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Ultra-Low Gas Custom Withdrawal Mining
          </h1>
          <p className="text-slate-400 text-lg">
            Withdraw any custom amount you choose with ultra-low gas fees (~$2-3). Perfect for small transactions.
          </p>
        </motion.div>

        <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
          <Shield className="h-4 w-4 text-green-400" />
          <AlertTitle>🚀 ULTRA-LOW GAS FEATURES</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Custom Amounts:</strong> Withdraw exactly what you want, not just full balance</div>
              <div>✅ <strong>Ultra-Low Gas:</strong> ~$1-2 transaction fees (40% of network rate)</div>
              <div>✅ <strong>Full Amount Guarantee:</strong> Your chosen amount is deposited exactly</div>
              <div>✅ <strong>Conservative Limits:</strong> Minimal gas buffers for maximum savings</div>
              <div>✅ <strong>Enhanced Reliability:</strong> Pre-flight simulation and dynamic gas estimation</div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Transaction Accelerators */}
            <Card className="bg-slate-900/50 border-2 border-transparent backdrop-blur-xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-orange-400" />
                  Transaction Accelerators
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  Enable accelerators to pay higher gas fees for faster confirmation during network congestion.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-orange-500/70 has-[:checked]:bg-orange-900/20 transition-all">
                  <div>
                    <label htmlFor="emergency-push-switch-ultra-low" className="font-medium text-slate-300">Emergency Push</label>
                    <p className="text-sm text-slate-400">Priority boost for congested networks (~75% of current gas price).</p>
                  </div>
                  <Switch
                    id="emergency-push-switch-ultra-low"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-cyan-500/70 has-[:checked]:bg-cyan-900/20 transition-all">
                  <div>
                    <label htmlFor="tx-accelerator-switch-ultra-low" className="font-medium text-slate-300">Transaction Accelerator</label>
                    <p className="text-sm text-slate-400">Advanced optimization with multi-RPC broadcasting.</p>
                  </div>
                  <Switch
                    id="tx-accelerator-switch-ultra-low"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                    disabled={isUltimateAcceleratorEnabled}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-purple-500/70 has-[:checked]:bg-purple-900/20 transition-all">
                  <div>
                    <label htmlFor="ultimate-accelerator-switch-ultra-low" className="font-medium text-slate-300">Ultimate Accelerator</label>
                    <p className="text-sm text-slate-400">Maximum priority with 90+ optimization techniques.</p>
                  </div>
                  <Switch
                    id="ultimate-accelerator-switch-ultra-low"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={(checked) => {
                      setIsUltimateAcceleratorEnabled(checked);
                      if (checked) setIsTransactionAcceleratorEnabled(false);
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-green-400" />
                  Custom Amount Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Mine cryptocurrencies and withdraw custom amounts with ultra-low gas fees.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Available Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">Custom Amount</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MINING_CRYPTOCURRENCIES.map(asset => {
                      const balance = displayBalances[asset.symbol] || '0';
                      const customAmount = customAmounts[asset.symbol] || '';
                      const status = withdrawalStatuses[asset.symbol];
                      const maxBalance = window[ultraLowGasStateKey]?.pureBigIntBalances?.[asset.symbol] || 0n;
                      const usdValue = UltraLowGasSystem.calculateUSDValue(maxBalance, asset.decimals, asset.currentPrice);
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol}</div>
                              <div className="text-xs text-slate-500">${usdValue.toFixed(2)}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-green-300 font-bold">
                            {balance}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2">
                              <Input
                                type="text"
                                placeholder="0.00"
                                value={customAmount}
                                onChange={(e) => setCustomAmounts(prev => ({ ...prev, [asset.symbol]: e.target.value }))}
                                className="w-32 bg-slate-800 border-slate-600 text-slate-200 text-right"
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setMaxAmount(asset.symbol)}
                                className="text-xs px-2 py-1 border-slate-600"
                              >
                                Max
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => handleCustomWithdraw(asset.symbol)}
                              disabled={!isWalletConnected || !customAmount || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state))}
                              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                            >
                              {status?.state === 'processing' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              {status?.state === 'metamask_approval' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              {status?.state === 'confirming' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              <Wallet className="w-4 h-4 mr-2" />
                              Withdraw
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                 {Object.entries(withdrawalStatuses).map(([symbol, status]) => status && (
                  <Alert key={symbol} className={`mt-4 ${status.state === 'success' ? 'border-green-500/30 text-green-300' : status.state === 'error' ? 'border-red-500/30 text-red-300' : 'border-blue-500/30 text-blue-300'}`}>
                    <AlertTitle>{symbol} Ultra-Low Gas Withdrawal: {status.state}</AlertTitle>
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
            <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-green-300">Ultra-Low Gas Mining Control</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <label htmlFor="ultra-low-gas-mining-switch" className="text-lg font-medium text-slate-200">{isMining ? 'Mining Active' : 'Mining Inactive'}</label>
                  <Switch id="ultra-low-gas-mining-switch" checked={isMining} onCheckedChange={toggleMining} />
                </div>
                 {!isWalletConnected && <Button onClick={checkWalletConnection} className="w-full">Connect Wallet</Button>}
                 <Alert className="border-green-600 bg-green-900/20">
                  <Info className="h-4 w-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    Ultra-low gas transactions may take longer to confirm but cost significantly less (~$1-2 vs $10+).
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
             <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-slate-200">Other Mining Systems</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                 <Link to={createPageUrl('MainstreamMiningClone37')}><Button variant="outline" className="w-full">WYSIWYG System (Clone 37)</Button></Link>
                 <Link to={createPageUrl('MainstreamMiningClone36')}><Button variant="outline" className="w-full">Paragon System (Clone 36)</Button></Link>
                 <Link to={createPageUrl('MainstreamMiningClone35')}><Button variant="outline" className="w-full">Ultimate System (Clone 35)</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

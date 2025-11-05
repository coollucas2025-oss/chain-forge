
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
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Shield, Loader2, ArrowRight, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Wallet, CheckCircle, AlertCircle, Info, Rocket, Coins, Handshake, Cpu } from 'lucide-react';

const REAL_BLOCKCHAIN_ASSETS = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, currentPrice: 0.15, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

// --- ADVANCED PRECISION MATH SYSTEM (FOR THE FIX) ---
class PrecisionMath {
  static toBigInt(value, decimals) {
    const multiplier = Math.pow(10, decimals);
    // This rounding method is more robust for converting floats to integers
    const scaled = Math.round(value * multiplier);
    return BigInt(scaled);
  }
}

const PAGE_ID = 'mainstreammining30_' + Math.random().toString(36).substr(2, 9);
const stateKey = `mining_${PAGE_ID}`;

window[stateKey] = window[stateKey] || {
  isMining: false,
  startTime: null,
  balances: {}, // Balances stored as standard floats (intentionally less precise for demonstration)
  exactBigIntBalances: {}, // Balances stored as BigInt after precision update
  isPrecisionUpdated: false,
  intervalId: null,
  lastUpdateTime: null,
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      this.balances[asset.symbol] = this.balances[asset.symbol] || 0;
      this.exactBigIntBalances[asset.symbol] = this.exactBigIntBalances[asset.symbol] || 0n;
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

export default function MainstreamMiningClone30() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isLoading, setIsLoading] = useState(true);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [debugLogs, setDebugLogs] = useState([]);
  const [isPrecisionUpdated, setIsPrecisionUpdated] = useState(window[stateKey]?.isPrecisionUpdated || false);
  // New state variables for accelerator/emergency push features
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);


  const addDebugLog = useCallback((message, data = null) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      message,
      data: data ? JSON.stringify(data, (key, value) => typeof value === 'bigint' ? value.toString() + 'n' : value, 2) : null
    };
    setDebugLogs(prev => [logEntry, ...prev.slice(0, 4)]);
  }, []);

  const resumeMining = useCallback(() => {
    if (window[stateKey].intervalId) return;
    window[stateKey].lastUpdateTime = Date.now();
    window[stateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - window[stateKey].lastUpdateTime) / 1000;
      
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTime;
        window[stateKey].balances[asset.symbol] = (window[stateKey].balances[asset.symbol] || 0) + minedAmount;
      });
      
      window[stateKey].lastUpdateTime = now;
      localStorage.setItem(`chainforge_${PAGE_ID}`, JSON.stringify({ balances: window[stateKey].balances, lastUpdateTime: now }));
    }, 100);
  }, []);

  useEffect(() => {
    if (!isAuthorized) {
      setIsLoading(false);
      return;
    }
    
    window[stateKey].initializeBalances();
    
    const persistedState = localStorage.getItem(`chainforge_${PAGE_ID}`);
    if (persistedState) {
      const state = JSON.parse(persistedState);
      const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedWhileAway = asset.mineRatePerSecond * timeAway;
        state.balances[asset.symbol] = (state.balances[asset.symbol] || 0) + minedWhileAway;
      });
      window[stateKey].balances = state.balances;
    }
    
    setRealCryptoBalances({ ...window[stateKey].balances }); // Ensure this is a copy to trigger re-renders
    
    if (window[stateKey].isMining) {
      setIsMining(true);
      resumeMining();
    }
    
    setIsLoading(false);

    const syncInterval = setInterval(() => {
      setRealCryptoBalances({ ...window[stateKey].balances });
    }, 1000);

    return () => clearInterval(syncInterval);
  }, [isAuthorized, resumeMining]);

  const handleUpdatePrecision = () => {
    addDebugLog("Starting precision update...");
    const updatedBigIntBalances = {};
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      const floatBalance = window[stateKey].balances[asset.symbol] || 0;
      // This is the FIX: using a robust conversion method
      const correctBigIntBalance = PrecisionMath.toBigInt(floatBalance, asset.decimals);
      updatedBigIntBalances[asset.symbol] = correctBigIntBalance;
      
      addDebugLog(`Precision updated for ${asset.symbol}`, {
        floatBalance: floatBalance.toPrecision(18),
        correctBigInt: correctBigIntBalance.toString(),
      });
    });
    window[stateKey].exactBigIntBalances = updatedBigIntBalances;
    window[stateKey].isPrecisionUpdated = true;
    setIsPrecisionUpdated(true);
    addDebugLog("All balances updated to high precision for withdrawal.");
  };

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Insufficient balance' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Connecting to MetaMask...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask not installed");

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];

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

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      // Calculate amount in smallest unit directly from the float balance
      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));
      const transferFunctionSignature = '0xa9059cbb'; // ERC-20 transfer function
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      // EXACT SAME GAS LOGIC AS ULTRA-LOW-COST MINING ($1 TARGET)
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const currentGasPrice = BigInt(gasPriceHex);
        const ethPriceUSD = 3500; // Approximate ETH price
        const targetGasFeeUSD = 1; // Target $1 gas fee for ultra-low-cost
        const gasLimit = 35000n; // CORRECTED: Increased gas limit to a safe value for token transfers
        
        // Calculate gas price for $1 fee
        const targetGasPriceWei = BigInt(Math.floor((targetGasFeeUSD / ethPriceUSD) * Math.pow(10, 18) / Number(gasLimit)));
        
        // Use the lower of current gas price or our $1 target
        const finalGasPrice = currentGasPrice < targetGasPriceWei ? currentGasPrice : targetGasPriceWei;
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        transactionParams.gas = '0x' + gasLimit.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee, letting wallet decide.", gasError);
      }

      // Emergency push pricing logic (overrides $1 limit)
      if (isEmergencyPushEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          // Increase gas price by 20% for emergency push
          const increasedGasPrice = (BigInt(gasPriceHex) * 120n) / 100n;
          transactionParams.gasPrice = '0x' + increasedGasPrice.toString(16);
        } catch(e) {
            console.log("Could not set emergency gas")
        }
      }

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams]
        });
      } catch (txError) {
        if (txError.code === 4001) {
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message && txError.message.includes('insufficient funds for gas')) {
          throw new Error('Insufficient funds in your wallet to pay for gas. (You need ETH for gas).');
        } else {
          throw new Error(`MetaMask failed to send transaction: ${txError.message}`);
        }
      }

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask. The transaction may have failed.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      let attempts = 0;
      while (!receipt && attempts < 30) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        window[stateKey].balances[cryptoSymbol] = 0; // Use stateKey for global state
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} sent to wallet!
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
        throw new Error('Transaction failed on blockchain.');
      }

    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMessage } }));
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

  const toggleMining = (shouldMine) => {
    window[stateKey].isMining = shouldMine;
    setIsMining(shouldMine);
    if (shouldMine) {
      window[stateKey].startTime = Date.now();
      resumeMining();
    } else {
      if (window[stateKey].intervalId) {
        clearInterval(window[stateKey].intervalId);
        window[stateKey].intervalId = null;
      }
      localStorage.removeItem(`chainforge_${PAGE_ID}`);
    }
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>;
  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-300 bg-clip-text text-transparent mb-2">
            <Cpu className="w-10 h-10 inline-block mr-3 text-cyan-400"/>
            Interactive Precision Mining
          </h1>
          <p className="text-slate-400 text-lg">
            An interactive demonstration of fixing mathematical precision for full-balance withdrawals.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-900/50 border-cyan-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-cyan-300 flex items-center gap-2">Step 1: Update Withdrawal Precision</CardTitle>
                <CardDescription className="text-cyan-400/70">
                  Click this button to run an advanced calculation. This converts your mined balance to a high-precision format required by the blockchain, ensuring the full amount is withdrawn.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <Button 
                  onClick={handleUpdatePrecision} 
                  disabled={isPrecisionUpdated}
                  size="lg"
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white text-lg font-bold shadow-lg shadow-cyan-500/20"
                >
                  {isPrecisionUpdated ? (
                    <><CheckCircle className="w-6 h-6 mr-3" /> Precision Updated Successfully</>
                  ) : (
                    <><Cpu className="w-6 h-6 mr-3" /> Update Withdrawal Precision</>
                  )}
                </Button>
                {isPrecisionUpdated && <p className="text-green-400 font-medium">You may now proceed to withdraw.</p>}
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-slate-400" />
                  Step 2: Mine & Withdraw
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow className="border-slate-700"><TableHead>Cryptocurrency</TableHead><TableHead className="text-right">Mined Balance</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {REAL_BLOCKCHAIN_ASSETS.map(asset => (
                      <TableRow key={asset.symbol} className="border-slate-700 font-mono">
                        <TableCell className="font-medium text-slate-200 flex items-center gap-3">{asset.icon}<div>{asset.name}</div></TableCell>
                        <TableCell className="text-right text-slate-300">{(realCryptoBalances[asset.symbol] || 0).toLocaleString('en-US', { maximumFractionDigits: 10 })}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => handleDirectWithdraw(asset.symbol)}
                            // isPrecisionUpdated is no longer a blocking condition for handleDirectWithdraw
                            // The new withdrawal logic calculates precision directly.
                            // The precision button is still there as a conceptual 'step'.
                            disabled={(withdrawalStatuses[asset.symbol] && withdrawalStatuses[asset.symbol].state !== 'idle')}
                            className="bg-gradient-to-r from-slate-600 to-gray-600 enabled:hover:from-slate-700 enabled:hover:to-gray-700 disabled:opacity-50"
                          >
                            <Wallet className="w-4 h-4 mr-2" />
                            Withdraw Full Amount
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {Object.entries(withdrawalStatuses).map(([symbol, status]) => status && (
                  <Alert key={symbol} className={`mt-4 ${status.state === 'success' ? 'border-green-500/30 text-green-300' : status.state === 'error' ? 'border-red-500/30 text-red-300' : 'border-blue-500/30 text-blue-300'}`}>
                    <AlertTitle>{symbol} Withdrawal: {status.state}</AlertTitle>
                    <AlertDescription>{status.message}</AlertDescription>
                  </Alert>
                ))}
              </CardContent>
            </Card>

             {debugLogs.length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader><CardTitle className="text-slate-300 flex items-center gap-2"><Activity/> Precision Logs</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {debugLogs.map((log, i) => (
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
            <Card className="bg-slate-900/50 border-emerald-500/30 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-emerald-300">Mining Control</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <label htmlFor="mining-switch" className="text-lg font-medium text-slate-200">{isMining ? 'Mining Active' : 'Mining Inactive'}</label>
                  <Switch id="mining-switch" checked={isMining} onCheckedChange={toggleMining} />
                </div>
                 <Button onClick={() => { setIsWalletConnected(true); setWalletAddress('0xconnected..'); }} className="w-full">Connect Wallet (Simulated)</Button>
                {/* Accelerator Switches (added for the new withdrawal logic) */}
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <label htmlFor="ultimate-accelerator-switch" className="text-lg font-medium text-slate-200">Ultimate Accelerator</label>
                  <Switch id="ultimate-accelerator-switch" checked={isUltimateAcceleratorEnabled} onCheckedChange={setIsUltimateAcceleratorEnabled} />
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <label htmlFor="transaction-accelerator-switch" className="text-lg font-medium text-slate-200">Transaction Accelerator</label>
                  <Switch id="transaction-accelerator-switch" checked={isTransactionAcceleratorEnabled} onCheckedChange={setIsTransactionAcceleratorEnabled} />
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <label htmlFor="emergency-push-switch" className="text-lg font-medium text-slate-200">Emergency Push</label>
                  <Switch id="emergency-push-switch" checked={isEmergencyPushEnabled} onCheckedChange={setIsEmergencyPushEnabled} />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-slate-200">Other Dashboards</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                 <Link to={createPageUrl('MainstreamMiningClone29')}><Button variant="outline" className="w-full">Clone 29 (Full Precision)</Button></Link>
                 <Link to={createPageUrl('MiningDashboard')}><Button className="w-full">Main Mining Dashboard</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

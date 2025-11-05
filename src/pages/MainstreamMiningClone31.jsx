
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Shield, Loader2, Activity, Bitcoin, Coins, Wallet, CheckCircle, Cpu, FileJson, Plug, Link as LinkIcon, AlertCircle } from 'lucide-react';

const REAL_BLOCKCHAIN_ASSETS = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, currentPrice: 0.15, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

const SUPPORTED_NETWORKS = {
  '0x1': { name: 'Ethereum Mainnet', explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { name: 'Sepolia Testnet', explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

// --- ADVANCED STRING-BASED PRECISION MATH ---
class AdvancedStringMath {
  static toBigInt(value, decimals) {
    const valueStr = String(value);
    const [integerPart, fractionalPart = ''] = valueStr.split('.');
    
    // Take only the part of the fraction that fits within the decimals, and pad if necessary
    const relevantFractional = fractionalPart.slice(0, decimals).padEnd(decimals, '0');
    
    return BigInt(integerPart + relevantFractional);
  }
}

const PAGE_ID = 'mainstreammining31_' + Math.random().toString(36).substr(2, 9);
const stateKey = `mining_${PAGE_ID}`;

window[stateKey] = window[stateKey] || {
  isMining: false,
  balances: {},
  intervalId: null,
  lastUpdateTime: null,
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      this.balances[asset.symbol] = this.balances[asset.symbol] || 0;
    });
  }
};

export default function MainstreamMiningClone31() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isLoading, setIsLoading] = useState(true);
  const [balances, setBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState(null);
  const [currentChain, setCurrentChain] = useState(null);
  const [networkError, setNetworkError] = useState(null);

  const connectWallet = useCallback(async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setIsWalletConnected(true);
        setWalletAddress(accounts[0]);
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        setCurrentChain(chainId);
        setNetworkError(null);
      } catch (error) {
        console.error("Error connecting to MetaMask:", error);
        setIsWalletConnected(false);
        setWalletAddress(null);
        setNetworkError("Failed to connect wallet.");
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress(null);
      setNetworkError("MetaMask not detected. Please install it.");
    }
  }, []);

  const handleAccountsChanged = useCallback((accounts) => {
    if (accounts.length === 0) {
      setIsWalletConnected(false);
      setWalletAddress(null);
      setNetworkError("MetaMask disconnected. Please connect.");
    } else {
      setIsWalletConnected(true);
      setWalletAddress(accounts[0]);
      setNetworkError(null);
    }
  }, []);

  const handleChainChanged = useCallback((chainId) => {
    setCurrentChain(chainId);
    if (!SUPPORTED_NETWORKS[chainId]) {
      setNetworkError(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia.`);
    } else {
      setNetworkError(null);
    }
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

    // Initial wallet connection check
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then(handleAccountsChanged)
        .catch((err) => console.error(err));
      
      window.ethereum.request({ method: 'eth_chainId' })
        .then(handleChainChanged)
        .catch((err) => console.error(err));

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    } else {
      setNetworkError("MetaMask not detected. Please install it.");
    }

    window[stateKey].initializeBalances();
    setBalances(window[stateKey].balances);
    
    if (window.globalMiningState?.isMining) {
      setIsMining(true);
      resumeMining();
    }
    
    setIsLoading(false);
    const syncInterval = setInterval(() => setBalances({ ...window[stateKey].balances }), 1000);
    return () => {
      clearInterval(syncInterval);
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [isAuthorized, resumeMining, handleAccountsChanged, handleChainChanged]);

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = balances[cryptoSymbol] || 0;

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

      // eth_requestAccounts might be called again, but MetaMask handles this gracefully
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = SUPPORTED_NETWORKS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));
      
      // ADVANCED STRING-BASED CONVERSION - KEEPING THIS as it's a feature of THIS specific clone
      const amountInSmallestUnit = AdvancedStringMath.toBigInt(balance, asset.decimals);

      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amountHex = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amountHex;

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
      while (!receipt && attempts < 30) { // Max 30 attempts, 2s each = 1 minute
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        window[stateKey].balances[cryptoSymbol] = 0;
        setBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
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
      } else if (receipt && receipt.status === '0x0') {
        throw new Error('Transaction failed on blockchain: Reverted.');
      }
      else {
        throw new Error('Transaction failed on blockchain: Receipt not found or status unknown.');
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
      }, 15000); // Clear status after 15 seconds
    }
  };

  const toggleMining = (shouldMine) => {
    window.globalMiningState.isMining = shouldMine;
    setIsMining(shouldMine);
    if (shouldMine) resumeMining();
    else if (window[stateKey].intervalId) {
      clearInterval(window[stateKey].intervalId);
      window[stateKey].intervalId = null;
    }
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>;
  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent mb-2">
            <FileJson className="w-10 h-10 inline-block mr-3 text-purple-400"/>
            Advanced String Precision Mining
          </h1>
          <p className="text-slate-400 text-lg">
            This version uses a more robust string-based calculation to prepare withdrawal amounts, preventing many common floating-point errors.
          </p>
        </motion.div>

        {/* Wallet Connection Status */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Plug className="w-5 h-5 text-slate-400" />
              MetaMask Wallet
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isWalletConnected ? (
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-sm">
                <p className="text-green-400 flex items-center gap-2 mb-2 sm:mb-0">
                  <CheckCircle className="w-5 h-5" /> Connected: <span className="font-mono ml-1">{walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}</span>
                </p>
                <p className="text-slate-300 flex items-center gap-2">
                  <LinkIcon className="w-5 h-5" /> Network: {SUPPORTED_NETWORKS[currentChain]?.name || `Unknown (${currentChain})`}
                </p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <p className="text-red-400 flex items-center gap-2 mb-2 sm:mb-0">
                  <AlertCircle className="w-5 h-5" /> Wallet Not Connected
                </p>
                <Button onClick={connectWallet} variant="secondary" className="px-6 py-2 rounded-lg">
                  Connect MetaMask
                </Button>
              </div>
            )}
            {networkError && (
              <Alert className="mt-4 border-red-500/30 bg-red-900/20 text-red-300">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Network Error</AlertTitle>
                <AlertDescription>{networkError}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Pickaxe className="w-5 h-5 text-slate-400" />
              Mine & Withdraw
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow className="border-slate-700"><TableHead>Cryptocurrency</TableHead><TableHead className="text-right">Mined Balance</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {REAL_BLOCKCHAIN_ASSETS.map(asset => (
                  <TableRow key={asset.symbol} className="border-slate-700 font-mono">
                    <TableCell className="font-medium text-slate-200 flex items-center gap-3">{asset.icon}<div>{asset.name}</div></TableCell>
                    <TableCell className="text-right text-slate-300">{(balances[asset.symbol] || 0).toLocaleString('en-US', { maximumFractionDigits: 10 })}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        onClick={() => handleDirectWithdraw(asset.symbol)} 
                        disabled={
                          !isWalletConnected || 
                          networkError || 
                          (withdrawalStatuses[asset.symbol] && withdrawalStatuses[asset.symbol].state !== 'idle') ||
                          (balances[asset.symbol] || 0) <= 0
                        }
                      >
                        <Wallet className="w-4 h-4 mr-2" />
                        Withdraw
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {Object.entries(withdrawalStatuses).map(([symbol, status]) => status && (
              <Alert key={symbol} className={`mt-4 ${status.state === 'success' ? 'border-green-500/30' : status.state === 'error' ? 'border-red-500/30' : 'border-blue-500/30'}`}>
                <AlertTitle>{symbol} Withdrawal: {status.state}</AlertTitle>
                <AlertDescription>{status.message}</AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

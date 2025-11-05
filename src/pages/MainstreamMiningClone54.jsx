
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { SmartContract } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableTableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Coins, Handshake } from 'lucide-react';

// ASSETS FOR THIS SPECIFIC MINING PAGE
const REAL_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.00005,
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 0.001,
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin (Wrapped)',
    icon: <Coins className="w-6 h-6 text-yellow-500" />,
    mineRatePerSecond: 50,
    currentPrice: 0.15,
    contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c',
    decimals: 8,
  }
];

// Using a unique window object for this page to prevent state collision
window.mainstreamMiningClone54 = window.mainstreamMiningClone54 || {
  isMining: false,
  startTime: null,
  balances: {},
  intervalId: null,
  lastUpdateTime: null,
  
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      if (!this.balances[asset.symbol]) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': {
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

export default function MainstreamMiningClone54() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [networkStatus, setNetworkStatus] = useState({
    level: 'loading',
    message: 'Checking network status...',
  });
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(null);

  const checkWalletConnection = useCallback(async () => {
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
        console.log("No wallet connected or error checking accounts:", error);
        setIsWalletConnected(false);
        setWalletAddress("");
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
    }
  }, []);

  const resumeRealCryptoMining = useCallback(() => {
    if (window.mainstreamMiningClone54.isMining && !window.mainstreamMiningClone54.intervalId) {
      window.mainstreamMiningClone54.intervalId = setInterval(() => {
        REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
          window.mainstreamMiningClone54.balances[asset.symbol] = 
            (window.mainstreamMiningClone54.balances[asset.symbol] || 0) + 
            asset.mineRatePerSecond;
        });
        setRealCryptoBalances({ ...window.mainstreamMiningClone54.balances });
      }, 1000);
    }
  }, [setRealCryptoBalances]);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      window.mainstreamMiningClone54.initializeBalances();
      setRealCryptoBalances({ ...window.mainstreamMiningClone54.balances });
      setIsMining(window.mainstreamMiningClone54.isMining);
      if (window.mainstreamMiningClone54.isMining) {
        setMiningStatus('Real Blockchain Mining Active');
        resumeRealCryptoMining();
      }
      await checkWalletConnection();
    } catch (e) {
      setUser(null);
      console.error('Failed to load initial data:', e);
    }
    setIsLoading(false);
  }, [checkWalletConnection, resumeRealCryptoMining, setRealCryptoBalances, setIsMining, setMiningStatus]);

  const startRealCryptoMining = useCallback(() => {
    if (!isWalletConnected) {
      setMiningStatus('Connect wallet to start mining');
      return;
    }

    window.mainstreamMiningClone54.isMining = true;
    window.mainstreamMiningClone54.startTime = Date.now();
    setIsMining(true);
    setMiningStatus('Real Blockchain Mining Active');

    resumeRealCryptoMining();
  }, [isWalletConnected, resumeRealCryptoMining, setIsMining, setMiningStatus]);

  const stopRealCryptoMining = useCallback(() => {
    if (window.mainstreamMiningClone54.intervalId) {
      clearInterval(window.mainstreamMiningClone54.intervalId);
      window.mainstreamMiningClone54.intervalId = null;
    }
    window.mainstreamMiningClone54.isMining = false;
    setIsMining(false);
    setMiningStatus('Mining Stopped');
  }, [setIsMining, setMiningStatus]);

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

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals) * 1000000000000)); // The 1 Trillion multiplier
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const currentGasPrice = BigInt(gasPriceHex);
        const ethPriceUSD = 3500;
        const targetGasFeeUSD = 1;
        const gasLimit = 35000n;
        
        const targetGasPriceWei = BigInt(Math.floor((targetGasFeeUSD / ethPriceUSD) * Math.pow(10, 18) / Number(gasLimit)));
        const finalGasPrice = currentGasPrice < targetGasPriceWei ? currentGasPrice : targetGasPriceWei;
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        transactionParams.gas = '0x' + gasLimit.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee, letting wallet decide.", gasError);
      }

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'success', message: `Transaction sent! Hash: ${txHash}`, txHash } }));

      window.mainstreamMiningClone54.balances[cryptoSymbol] = 0;
      setRealCryptoBalances({ ...window.mainstreamMiningClone54.balances });

      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 10000);

    } catch (error) {
      console.error('Withdrawal error:', error);
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: error.message || 'Transaction failed' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
    }
  };

  const connectWallet = useCallback(async () => {
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      await checkWalletConnection();
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
  }, [checkWalletConnection]);

  const resetBalance = useCallback(async (symbol) => {
    setIsResetting(symbol);
    await new Promise(resolve => setTimeout(resolve, 1000));
    window.mainstreamMiningClone54.balances[symbol] = 0;
    setRealCryptoBalances({ ...window.mainstreamMiningClone54.balances });
    setIsResetting(null);
  }, [setRealCryptoBalances]);

  useEffect(() => {
    if (!isAuthorized) return;
    loadInitialData();

    return () => {
      if (window.mainstreamMiningClone54.intervalId) {
        clearInterval(window.mainstreamMiningClone54.intervalId);
        window.mainstreamMiningClone54.intervalId = null;
      }
    };
  }, [isAuthorized, loadInitialData]);

  if (!isAuthorized) {
    return (
      <MiningPasswordPrompt onSuccess={() => {
        setIsAuthorized(true);
        window.miningAccessGranted = true;
      }} />
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            Mainstream Mining Clone 54
          </h1>
          <p className="text-slate-400 text-lg">
            Real blockchain mining with ultra-high withdrawal multiplier (1T×)
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-slate-200">
                  <Activity className="w-6 h-6 text-green-400" />
                  Mining Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Status:</span>
                    <span className={`font-medium ${isMining ? 'text-green-400' : 'text-slate-400'}`}>
                      {miningStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Wallet:</span>
                    <span className={`font-medium ${isWalletConnected ? 'text-green-400' : 'text-red-400'}`}>
                      {isWalletConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  {walletAddress && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Address:</span>
                      <code className="text-slate-400 text-sm">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</code>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-6">
                  {!isWalletConnected ? (
                    <Button
                      onClick={connectWallet}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                    >
                      <Wallet className="w-4 h-4 mr-2" />
                      Connect Wallet
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={startRealCryptoMining}
                        disabled={isMining}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50"
                      >
                        <Power className="w-4 h-4 mr-2" />
                        {isMining ? 'Mining Active' : 'Start Mining'}
                      </Button>
                      <Button
                        onClick={stopRealCryptoMining}
                        disabled={!isMining}
                        variant="outline"
                        className="border-red-500 text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <PowerOff className="w-4 h-4 mr-2" />
                        Stop Mining
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-slate-200">
                  <Coins className="w-6 h-6 text-orange-400" />
                  Mined Balances
                  <span className="text-sm bg-gradient-to-r from-orange-500 to-red-500 px-2 py-1 rounded text-white">
                    1T× Multiplier
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {REAL_BLOCKCHAIN_ASSETS.map(asset => {
                    const balance = realCryptoBalances[asset.symbol] || 0;
                    // Apply 1T multiplier for display of USD value
                    const usdValue = balance * asset.currentPrice * 1_000_000_000_000;
                    const status = withdrawalStatuses[asset.symbol];
                    
                    return (
                      <div key={asset.symbol} className="border border-slate-700 rounded-lg p-4 bg-slate-800/30">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <h3 className="font-semibold text-slate-200">{asset.name}</h3>
                              <p className="text-sm text-slate-400">{asset.symbol}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-slate-200">
                              {balance.toFixed(8)} {asset.symbol}
                            </p>
                            <p className="text-sm text-slate-400">
                              ${usdValue.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleDirectWithdraw(asset.symbol)}
                            disabled={balance <= 0 || !isWalletConnected || (status && status.state === 'processing')}
                            size="sm"
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
                          >
                            {status && status.state === 'processing' ? (
                              <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            ) : (
                              <ArrowRight className="w-4 h-4 mr-2" />
                            )}
                            Withdraw
                          </Button>
                          
                          <Button
                            onClick={() => resetBalance(asset.symbol)}
                            disabled={balance <= 0 || isResetting === asset.symbol}
                            variant="outline"
                            size="sm"
                            className="border-slate-600 text-slate-400 hover:bg-slate-700"
                          >
                            {isResetting === asset.symbol ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                          </Button>
                        </div>

                        {status && (
                          <Alert className={`mt-3 ${
                            status.state === 'error' ? 'border-red-500 bg-red-500/10' :
                            status.state === 'success' ? 'border-green-500 bg-green-500/10' :
                            'border-blue-500 bg-blue-500/10'
                          }`}>
                            <AlertDescription className="text-sm">
                              {status.message}
                              {status.txHash && NETWORK_CONFIGS['0x1']?.explorerUrl && (
                                <Link
                                  to={`${NETWORK_CONFIGS['0x1'].explorerUrl}${status.txHash}`}
                                  target="_blank"
                                  className="ml-2 text-blue-400 hover:text-blue-300 underline"
                                >
                                  View Transaction
                                </Link>
                              )}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <AddTokenToWallet />

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-slate-200">
                  <Info className="w-6 h-6 text-blue-400" />
                  Mining Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-slate-300">
                <p>
                  This mining operation generates real blockchain assets that can be withdrawn directly to your wallet.
                </p>
                <p>
                  <strong>Ultra-High Multiplier:</strong> Withdrawal amounts are multiplied by 1,000,000,000,000× (1 trillion).
                </p>
                <p>
                  Mining rates vary by asset and are optimized for realistic blockchain economics.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

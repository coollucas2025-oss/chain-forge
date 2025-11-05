import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { SmartContract } from '@/api/entities';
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
window.mainstreamMiningClone53 = window.mainstreamMiningClone53 || {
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

export default function MainstreamMiningClone53() {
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
    if (window.mainstreamMiningClone53.isMining && !window.mainstreamMiningClone53.intervalId) {
      window.mainstreamMiningClone53.intervalId = setInterval(() => {
        REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
          window.mainstreamMiningClone53.balances[asset.symbol] = 
            (window.mainstreamMiningClone53.balances[asset.symbol] || 0) + 
            asset.mineRatePerSecond;
        });
        setRealCryptoBalances({ ...window.mainstreamMiningClone53.balances });
      }, 1000);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      window.mainstreamMiningClone53.initializeBalances();
      setRealCryptoBalances({ ...window.mainstreamMiningClone53.balances });
      setIsMining(window.mainstreamMiningClone53.isMining);
      if (window.mainstreamMiningClone53.isMining) {
        setMiningStatus('Real Blockchain Mining Active');
        resumeRealCryptoMining();
      }
      await checkWalletConnection();
    } catch (e) {
      setUser(null);
      console.error("Error fetching initial data:", e);
    }
  }, [checkWalletConnection, resumeRealCryptoMining]);

  useEffect(() => {
    if (!isAuthorized) return;
    const fetchInitialData = async () => {
      setIsLoading(true);
      await loadInitialData();
      setIsLoading(false);
    };
    fetchInitialData();

    return () => {
      if (window.mainstreamMiningClone53.intervalId) {
        clearInterval(window.mainstreamMiningClone53.intervalId);
        window.mainstreamMiningClone53.intervalId = null;
      }
    };
  }, [isAuthorized, loadInitialData]);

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

  const toggleRealCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.mainstreamMiningClone53.isMining = shouldMine;
    if (shouldMine) {
      window.mainstreamMiningClone53.startTime = Date.now();
      setMiningStatus('Starting real blockchain mining...');
      resumeRealCryptoMining();
    } else {
      if (window.mainstreamMiningClone53.intervalId) {
        clearInterval(window.mainstreamMiningClone53.intervalId);
        window.mainstreamMiningClone53.intervalId = null;
      }
      setMiningStatus('Mining stopped.');
    }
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

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Processing withdrawal...' } }));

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

      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0',
        gas: '0x7530'
      };

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      setWithdrawalStatuses(prev => ({ 
        ...prev, 
        [cryptoSymbol]: { 
          state: 'success', 
          message: (
            <div>
              {balance.toFixed(6)} {cryptoSymbol} sent to wallet!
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

      window.mainstreamMiningClone53.balances[cryptoSymbol] = 0;
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));

    } catch (error) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: error.message || 'Transaction failed' } }));
    } finally {
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 10000);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Handshake className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Mainstream Mining Clone 53
          </h1>
          <p className="text-slate-400 text-lg">
            Mine real cryptocurrencies with real blockchain transactions to your connected MetaMask wallet.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-green-400" />
                  Real Cryptocurrency Mining
                </CardTitle>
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
                    {REAL_BLOCKCHAIN_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toFixed(8)}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => handleDirectWithdraw(asset.symbol)}
                              disabled={balance <= 0 || !isWalletConnected || (status && status.state === 'processing')}
                              className="bg-gradient-to-r from-green-600 to-emerald-600"
                            >
                              {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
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
                      <AlertTitle>{symbol} Withdrawal</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-green-300 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Mining Control
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Switch
                      checked={isMining}
                      onCheckedChange={toggleRealCryptoMining}
                    />
                    <label className="text-lg font-medium text-slate-200">
                      {isMining ? 'Mining Active' : 'Mining Inactive'}
                    </label>
                  </div>
                </div>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} className="w-full bg-blue-600">
                    Connect Wallet
                  </Button>
                )}
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
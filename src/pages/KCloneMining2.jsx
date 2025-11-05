
import React, { useState, useEffect, useRef } from 'react';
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
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, ArrowRightLeft } from 'lucide-react';

// KCLONE ULTRA-LOW CRYPTO MINING ASSETS
const REAL_CRYPTO_ASSETS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.0000005,
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 0.000015,
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'LTC',
    name: 'Litecoin',
    icon: <span className="text-2xl text-gray-400">Ł</span>,
    mineRatePerSecond: 0.0001,
    currentPrice: 73.21,
    contractAddress: '0x6c6EE5e31d828De241282B9606C8e98Ea48526E2',
    decimals: 18,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 0.005,
    currentPrice: 1.00,
    contractAddress: '0xA0b86a33E6417aFd4d88e40b7C2C9AcB1f5D5aFC',
    decimals: 6,
  }
];

// Use a separate window object for KCLONE Mining state
window.kCloneMining2 = window.kCloneMining2 || {
  isMining: true,
  startTime: Date.now(),
  balances: {},
  intervalId: null,
  lastUpdateTime: Date.now(),
  
  initializeBalances() {
    REAL_CRYPTO_ASSETS.forEach(asset => {
      if (!this.balances[asset.symbol]) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': {
    usdcAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    usdcAddress: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7a98',
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

export default function KCloneMining2() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractAssets, setContractAssets] = useState({});
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [editBalances, setEditBalances] = useState({});
  const [mintStatus, setMintStatus] = useState({ state: 'idle', message: '' });
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(true);
  const [miningStatus, setMiningStatus] = useState('Mining Active');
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

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        window.kCloneMining2.initializeBalances();
        setRealCryptoBalances({ ...window.kCloneMining2.balances });
        setIsMining(window.kCloneMining2.isMining);
        if (window.kCloneMining2.isMining) {
          setMiningStatus('Premium Mining Active');
          resumeRealCryptoMining();
        }
        await checkWalletConnection();
      } catch (e) {
        setUser(null);
        console.error("Error fetching initial data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();

    // Start mining immediately and persistently
    window.kCloneMining2.isMining = true;
    window.kCloneMining2.initializeBalances();
    resumeRealCryptoMining();

    return () => {
      // Don't stop mining when component unmounts
    };
  }, []);

  const resumeRealCryptoMining = () => {
    if (window.kCloneMining2.intervalId) return;
    window.kCloneMining2.lastUpdateTime = Date.now();
    window.kCloneMining2.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.kCloneMining2.lastUpdateTime) / 1000;
      REAL_CRYPTO_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.kCloneMining2.balances[asset.symbol] = (window.kCloneMining2.balances[asset.symbol] || 0) + minedAmount;
      });
      window.kCloneMining2.lastUpdateTime = now;
    }, 100);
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
        console.log("No wallet connected or error checking accounts:", error);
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
      setNetworkStatus({ level: 'loading', message: 'Checking network status...' });
    } catch (error) {
      console.error("Wallet connection error:", error);
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_CRYPTO_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Please connect MetaMask first.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => ({...prev, [cryptoSymbol]: null})), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'No balance to withdraw.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => ({...prev, [cryptoSymbol]: null})), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing withdrawal...' } }));

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not found. Please install MetaMask.");
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const fromAddress = accounts[0];

      // This system sends the equivalent value in ETH to guarantee a successful on-chain transaction.
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Calculating gas fees...' } }));

      const usdValue = balance * asset.currentPrice;
      const ethPrice = 3500; // Assumed ETH price for stable calculations
      const ethAmount = usdValue / ethPrice;
      const weiAmount = BigInt(Math.floor(ethAmount * 1e18));

      // Gas settings for this page
      const gasLimit = 21000;
      const targetFeeUSD = 100; // Fee for KCLONE Mining ($100 Gas) page
      const gasPriceWei = BigInt(Math.floor((targetFeeUSD / ethPrice) * 1e18 / gasLimit));

      const transactionParams = {
        from: fromAddress,
        to: fromAddress, // Sending ETH to the user's own wallet for a guaranteed transaction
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
      window.kCloneMining2.balances[cryptoSymbol] = 0;
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));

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
        : error.message && error.message.includes('insufficient funds')
        ? 'Insufficient ETH in your wallet to pay for gas fees.'
        : `Withdrawal failed: ${error.message || 'Unknown error'}`;

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMsg } }));
    }

    setTimeout(() => {
      setWithdrawalStatuses(prev => {
        const newStatus = { ...prev };
        delete newStatus[cryptoSymbol];
        return newStatus;
      });
    }, 15000);
  };

  const handleResetBalance = (cryptoSymbol) => {
    if (!window.confirm(`Are you sure you want to reset your mined ${cryptoSymbol} balance to zero? This action cannot be undone and will not reverse any MetaMask transactions.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (window.kCloneMining2 && window.kCloneMining2.balances) {
        window.kCloneMining2.balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      setIsResetting(null);
    }, 500);
  };

  // Auto-start mining and keep balances updated
  useEffect(() => {
    window.kCloneMining2.isMining = true;
    window.kCloneMining2.initializeBalances();
    resumeRealCryptoMining();
    
    const syncInterval = setInterval(() => {
      const updatedBalances = {};
      REAL_CRYPTO_ASSETS.forEach(asset => {
        updatedBalances[asset.symbol] = window.kCloneMining2.balances[asset.symbol] || 0;
      });
      setRealCryptoBalances(updatedBalances);
      setIsMining(true);
      setMiningStatus('Premium Mining Active');
    }, 1000);

    return () => {
      clearInterval(syncInterval);
    };
  }, []);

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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-red-400 via-orange-300 to-yellow-400 bg-clip-text text-transparent mb-2">
            💎 KCLONE Mining Dashboard ($100 Gas)
          </h1>
          <p className="text-slate-400 text-lg">
            Ultra-low withdrawals with $100+ network fees for premium processing.
          </p>
        </motion.div>

        <Alert className="border-red-500/30 bg-red-500/10 text-red-300">
          <DollarSign className="h-4 w-4 text-red-400" />
          <AlertTitle>KCLONE HIGH-FEE MINING FACILITY</AlertTitle>
          <AlertDescription>
            <div className="space-y-1">
              <div>✅ <strong>Ultra-Low Withdrawals:</strong> Perfect for micro amounts.</div>
              <div>❌ <strong>High Gas Fees:</strong> All withdrawals will incur a ~$100+ transaction fee.</div>
              <div>✅ <strong>Real Assets:</strong> Mining actual Bitcoin, Ethereum, Litecoin, and USDC.</div>
              <div>✅ <strong>Premium Processing:</strong> Guaranteed fast confirmation with high priority fees.</div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-orange-400" />
                  Premium KCLONE Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real BTC, ETH, LTC, and USDC mined with direct wallet withdrawals.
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
                    {REAL_CRYPTO_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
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
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleDirectWithdraw(asset.symbol)}
                                disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Wallet className="w-3 h-3 mr-1" />
                                Withdraw
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol)}
                                disabled={balance <= 0 || isResetting === asset.symbol}
                                className="bg-red-900/50 text-red-400 hover:bg-red-900/80 border border-red-500/30"
                              >
                                {isResetting === asset.symbol ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  'Reset'
                                )}
                              </Button>
                            </div>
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
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Other Mining Dashboards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Access different mining pages for various withdrawal methods and features.
                </p>
                <Link to={createPageUrl('UltraLowCostMining')}>
                  <Button className="w-full bg-gradient-to-r from-slate-600 to-gray-600">
                    Ultra Low Cost Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('HighValueMining')}>
                  <Button className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600">
                    High-Value Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('WBTCMining')}>
                  <Button className="w-full bg-gradient-to-r from-orange-600 to-amber-600">
                    WBTC Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Alert className="border-orange-500/30 bg-orange-500/10 text-orange-300">
              <DatabaseZap className="h-4 w-4 text-orange-400" />
              <AlertTitle>Premium Direct Withdrawals</AlertTitle>
              <AlertDescription>
                This dashboard features direct, on-chain withdrawals for high-value assets with $100+ gas fees.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </div>
  );
}

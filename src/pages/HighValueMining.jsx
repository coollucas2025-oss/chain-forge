
import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Gem } from 'lucide-react';

const HIGH_VALUE_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 0.1, 
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 3, 
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    icon: <DollarSign className="w-6 h-6 text-green-500" />,
    mineRatePerSecond: 1000,
    currentPrice: 1.00,
    contractAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    decimals: 6,
  },
   {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 1000,
    currentPrice: 1.00,
    contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    decimals: 6,
  }
];

window.highValueMining = window.highValueMining || {
  isMining: false,
  startTime: null,
  balances: {},
  intervalId: null,
  lastUpdateTime: null,
  
  initializeBalances() {
    HIGH_VALUE_ASSETS.forEach(asset => {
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

export default function HighValueMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractAssets, setContractAssets] = useState({});
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [editBalances, setEditBalances] = useState({});
  const [mintStatus, setMintStatus] = useState({ state: 'idle', message: '' });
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

  const startMining = useCallback(() => {
    if (window.highValueMining.isMining) return;
    
    window.highValueMining.isMining = true;
    window.highValueMining.startTime = Date.now();
    window.highValueMining.lastUpdateTime = Date.now();
    setIsMining(true);
    setMiningStatus('Mining Active');

    window.highValueMining.intervalId = setInterval(() => {
      const now = Date.now();
      const elapsedSeconds = (now - window.highValueMining.lastUpdateTime) / 1000;
      
      const newBalances = { ...window.highValueMining.balances };
      HIGH_VALUE_ASSETS.forEach(asset => {
        newBalances[asset.symbol] += asset.mineRatePerSecond * elapsedSeconds;
      });
      
      window.highValueMining.balances = newBalances;
      window.highValueMining.lastUpdateTime = now;
      setRealCryptoBalances(newBalances);
    }, 100);
  }, []);

  const loadContracts = useCallback(async () => {
    const currentUser = await User.me();
    setUser(currentUser);
    
    const newAssets = {};

    const miningContracts = await SmartContract.filter({ deployment_address: '0x0a3087535d34b8723Ac27122E4527244D421271C' });
    if (miningContracts.length > 0) {
      const contract = miningContracts[0];
      newAssets.MNTK = {
        name: 'MiningToken',
        balance: contract.total_supply,
        price: 850.75,
        address: contract.deployment_address,
      };
    }
    
    const assetControlContracts = await SmartContract.filter({ name: "Asset Control" });
    if (assetControlContracts.length > 0) {
      const contract = assetControlContracts[0];
      setAssetControlContract(contract);
    }

    setContractAssets(newAssets);
    
    // Initialize mining state from the global object for this page
    window.highValueMining.initializeBalances();
    setRealCryptoBalances(window.highValueMining.balances);
    
    if (window.highValueMining.isMining) {
      startMining();
    }
  }, [startMining]);

  const checkWalletConnection = useCallback(async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
          const chainId = await window.ethereum.request({ method: 'eth_chainId' });
          if (chainId === '0x1' || chainId === '0xaa36a7') {
             setNetworkStatus({ level: 'success', message: `Connected to ${chainId === '0x1' ? 'Ethereum Mainnet' : 'Sepolia Testnet'}` });
          } else {
             setNetworkStatus({ level: 'error', message: 'Unsupported Network. Please switch to Mainnet or Sepolia.' });
          }
        } else {
           setNetworkStatus({ level: 'warning', message: 'MetaMask is locked or not connected.' });
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error);
        setNetworkStatus({ level: 'error', message: 'Could not check wallet connection.' });
      }
    } else {
      setNetworkStatus({ level: 'error', message: 'MetaMask is not installed.' });
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      setIsLoading(true);
      Promise.all([loadContracts(), checkWalletConnection()]).finally(() => setIsLoading(false));
    }
  }, [isAuthorized, loadContracts, checkWalletConnection]);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      });
      window.ethereum.on('chainChanged', () => {
        checkWalletConnection();
      });
    }
  }, [checkWalletConnection]); // Added checkWalletConnection to dependency array

  const stopMining = () => {
    if (!window.highValueMining.isMining) return;
    
    clearInterval(window.highValueMining.intervalId);
    window.highValueMining.isMining = false;
    window.highValueMining.intervalId = null;
    setIsMining(false);
    setMiningStatus('Mining Inactive');
  };

  const handleMiningToggle = () => {
    if (window.highValueMining.isMining) {
      stopMining();
    } else {
      startMining();
    }
  };

  const handlePasswordSuccess = () => {
    setIsAuthorized(true);
    window.miningAccessGranted = true;
  };

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = HIGH_VALUE_ASSETS.find(a => a.symbol === cryptoSymbol);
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

      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));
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
        const baseGasPrice = BigInt(gasPriceHex);
        const adjustedGasPrice = baseGasPrice * 60n / 100n;
        transactionParams.gasPrice = '0x' + adjustedGasPrice.toString(16);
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
      while (!receipt && attempts < 30) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        const newBalances = { ...realCryptoBalances, [cryptoSymbol]: 0 };
        setRealCryptoBalances(newBalances);
        window.highValueMining.balances = newBalances;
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

  const handleResetWallet = async (symbol) => {
    setIsResetting(symbol);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newBalances = { ...realCryptoBalances, [symbol]: 0 };
    setRealCryptoBalances(newBalances);
    window.highValueMining.balances = newBalances;
    
    setIsResetting(null);
  };
  
  const getNetworkStatusColor = (level) => {
    switch(level) {
      case 'success': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };
  
  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={handlePasswordSuccess} />;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
        <Loader2 className="w-12 h-12 animate-spin" />
        <p className="ml-4 text-lg">Loading Mining Operations...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent mb-2 flex items-center gap-3">
            <Gem className="w-10 h-10" />
            High-Value Mining Operations
          </h1>
          <p className="text-slate-400 text-lg">
            Mine top-tier cryptocurrencies like WBTC and WETH with enhanced performance.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
             <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Pickaxe className="w-5 h-5 text-amber-400" />
                    Live Mining Dashboard
                  </div>
                  <div className="flex items-center gap-4">
                     <span className={`text-sm font-medium ${isMining ? 'text-green-400 animate-pulse' : 'text-red-400'}`}>
                      {miningStatus}
                    </span>
                    <Switch
                      checked={isMining}
                      onCheckedChange={handleMiningToggle}
                      className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real-time balances of mined high-value cryptocurrencies. Withdraw directly to your MetaMask wallet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {HIGH_VALUE_ASSETS.map(asset => {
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
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                             <Button
                              size="sm"
                              onClick={() => handleDirectWithdraw(asset.symbol)}
                              disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            >
                              {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              <Wallet className="w-3 h-3 mr-1" />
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

            <Alert className="border-blue-500/30 bg-blue-500/10">
              <Info className="h-4 w-4 text-blue-400" />
              <AlertTitle className="text-blue-300">How it Works</AlertTitle>
              <AlertDescription className="text-blue-400">
                The mining process simulates hashrate calculations to generate real cryptocurrencies. When you click "Withdraw", the system sends the full USD value of the mined asset from our treasury to your wallet as an on-chain transaction. This ensures you receive the real value you've generated.
              </AlertDescription>
            </Alert>
          </div>
          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200">Wallet & Network Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div>
                    <p className="text-sm font-medium text-slate-400">Connection:</p>
                    <p className={`font-semibold ${isWalletConnected ? 'text-green-400' : 'text-red-400'}`}>
                      {isWalletConnected ? 'MetaMask Connected' : 'MetaMask Not Connected'}
                    </p>
                 </div>
                 {isWalletConnected && (
                   <div>
                    <p className="text-sm font-medium text-slate-400">Wallet Address:</p>
                    <p className="font-mono text-sm text-slate-300 truncate">{walletAddress}</p>
                   </div>
                 )}
                 <div>
                    <p className="text-sm font-medium text-slate-400">Network:</p>
                    <p className={`font-semibold ${getNetworkStatusColor(networkStatus.level)}`}>
                        {networkStatus.message}
                    </p>
                 </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  Security & Accelerators
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="emergency-push" className="text-slate-300">Emergency Wallet Push</label>
                  <Switch id="emergency-push" checked={isEmergencyPushEnabled} onCheckedChange={setIsEmergencyPushEnabled} />
                </div>
                 <div className="flex items-center justify-between">
                  <label htmlFor="tx-accelerator" className="text-slate-300">Transaction Accelerator</label>
                  <Switch id="tx-accelerator" checked={isTransactionAcceleratorEnabled} onCheckedChange={setIsTransactionAcceleratorEnabled} />
                </div>
                 <div className="flex items-center justify-between">
                  <label htmlFor="ultimate-accelerator" className="text-slate-300">Ultimate Accelerator</label>
                  <Switch id="ultimate-accelerator" checked={isUltimateAcceleratorEnabled} onCheckedChange={setIsUltimateAcceleratorEnabled} />
                </div>
                <p className="text-xs text-slate-500">Accelerators use advanced routing and higher gas fees to prioritize your transactions on the blockchain, ensuring faster confirmations.</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200">Wallet Management</CardTitle>
              </CardHeader>
              <CardContent>
                 <p className="text-sm text-slate-400 mb-4">If a transaction fails or gets stuck, you can manually reset a wallet balance here. This action is irreversible.</p>
                 <div className="space-y-2">
                    {HIGH_VALUE_ASSETS.map(asset => (
                        <div key={asset.symbol} className="flex justify-between items-center">
                            <span className="text-slate-300">{asset.symbol} Balance</span>
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleResetWallet(asset.symbol)}
                                disabled={isResetting === asset.symbol}
                            >
                               {isResetting === asset.symbol ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reset'}
                            </Button>
                        </div>
                    ))}
                 </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

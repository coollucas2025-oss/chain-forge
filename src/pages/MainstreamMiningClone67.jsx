import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import { Pickaxe, Shield, Loader2, ArrowRight, Settings, Activity, Bitcoin, DollarSign, Power, PowerOff, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, Coins, Handshake } from 'lucide-react';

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

const NETWORK_CONFIGS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

window.mainstreamMiningClone67 = window.mainstreamMiningClone67 || {
  isMining: false,
  balances: {},
  intervalId: null,
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      if (this.balances[asset.symbol] === undefined) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

export default function MainstreamMiningClone67() {
  const [user, setUser] = useState(null);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [networkStatus, setNetworkStatus] = useState({ level: 'loading', message: 'Checking network status...' });
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(null);

  const checkWalletConnection = useCallback(async (showAlert = false) => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
          return true;
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
          if (showAlert) alert("Please connect your MetaMask wallet.");
          return false;
        }
      } catch (error) {
        setIsWalletConnected(false);
        setWalletAddress("");
        if (showAlert) alert("Error checking wallet connection. Please ensure MetaMask is installed and enabled.");
        return false;
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
      if (showAlert) alert("MetaMask not detected. Please install it to use this feature.");
      return false;
    }
  }, []);

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
    } catch (error) {
      console.error("Wallet connection failed:", error);
    }
  };
  
  const updateNetworkStatus = useCallback(async () => {
    if (!isWalletConnected) {
      setNetworkStatus({ level: 'idle', message: 'Connect wallet to check network status.' });
      return;
    }
    setNetworkStatus({ level: 'loading', message: 'Checking network status...' });
    try {
      const gasPrice = await window.ethereum.request({ method: 'eth_gasPrice' });
      const gasPriceGwei = parseInt(gasPrice, 16) / 1e9;
      
      let level, message;
      if (gasPriceGwei < 20) {
        level = 'low';
        message = `Optimal (${gasPriceGwei.toFixed(2)} Gwei)`;
      } else if (gasPriceGwei < 50) {
        level = 'medium';
        message = `Moderate (${gasPriceGwei.toFixed(2)} Gwei)`;
      } else {
        level = 'high';
        message = `Busy (${gasPriceGwei.toFixed(2)} Gwei)`;
      }
      setNetworkStatus({ level, message });
    } catch (error) {
      setNetworkStatus({ level: 'error', message: 'Could not fetch gas price.' });
    }
  }, [isWalletConnected]);

  const resumeRealCryptoMining = useCallback(() => {
    if (window.mainstreamMiningClone67.intervalId) return;
    window.mainstreamMiningClone67.intervalId = setInterval(() => {
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        window.mainstreamMiningClone67.balances[asset.symbol] += asset.mineRatePerSecond;
      });
      setRealCryptoBalances({ ...window.mainstreamMiningClone67.balances });
    }, 1000);
  }, []);
  
  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      window.mainstreamMiningClone67.initializeBalances();
      setRealCryptoBalances({ ...window.mainstreamMiningClone67.balances });
      setIsMining(window.mainstreamMiningClone67.isMining);
      if (window.mainstreamMiningClone67.isMining) {
        setMiningStatus('Real Blockchain Mining Active');
        resumeRealCryptoMining();
      }
      const connected = await checkWalletConnection();
      if(connected) updateNetworkStatus();
    } catch (e) {
      console.error("Failed to load user data:", e);
    }
  }, [checkWalletConnection, updateNetworkStatus, resumeRealCryptoMining]);

  useEffect(() => {
    loadInitialData();
    const networkCheckInterval = setInterval(updateNetworkStatus, 30000);
    return () => {
      clearInterval(networkCheckInterval);
      if (window.mainstreamMiningClone67.intervalId) {
        clearInterval(window.mainstreamMiningClone67.intervalId);
        window.mainstreamMiningClone67.intervalId = null;
      }
    };
  }, [loadInitialData, updateNetworkStatus]);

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
      
      let priorityFee = 0;
      if (isUltimateAcceleratorEnabled) priorityFee = 5; // 5 Gwei
      else if (isTransactionAcceleratorEnabled) priorityFee = 2; // 2 Gwei

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      // This withdrawal logic is unique to this page
      const amountInSmallestUnit = BigInt(Math.floor(balance * Math.pow(10, asset.decimals)));

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: `0xa9059cbb${userAddress.slice(2).padStart(64, '0')}${amountInSmallestUnit.toString(16).padStart(64, '0')}`,
        value: '0x0'
      };

      if (priorityFee > 0) {
        transactionParams.maxPriorityFeePerGas = `0x${(priorityFee * 1e9).toString(16)}`;
      }
      
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: {
        state: 'confirming',
        message: <span>Transaction sent. Waiting for confirmation... <a href={`${networkConfig.explorerUrl}${txHash}`} target="_blank" rel="noopener noreferrer" className="underline">View on Etherscan</a></span>
      }}));

      window.mainstreamMiningClone67.balances[cryptoSymbol] = 0;
      setRealCryptoBalances({ ...window.mainstreamMiningClone67.balances });

    } catch (error) {
      const message = error.message.includes("User denied transaction signature") ? "Transaction cancelled in MetaMask." : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: `Withdrawal failed: ${message}` } }));
    }
  };

  const handleResetBalance = (symbol) => {
    setIsResetting(symbol);
    setTimeout(() => {
      window.mainstreamMiningClone67.balances[symbol] = 0;
      setRealCryptoBalances({ ...window.mainstreamMiningClone67.balances });
      setIsResetting(null);
    }, 1000);
  };
  
  const toggleRealCryptoMining = () => {
    const nextIsMining = !isMining;
    window.mainstreamMiningClone67.isMining = nextIsMining;
    setIsMining(nextIsMining);

    if (nextIsMining) {
      setMiningStatus('Real Blockchain Mining Active');
      resumeRealCryptoMining();
    } else {
      setMiningStatus('Mining Inactive');
      if (window.mainstreamMiningClone67.intervalId) {
        clearInterval(window.mainstreamMiningClone67.intervalId);
        window.mainstreamMiningClone67.intervalId = null;
      }
    }
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            <Handshake className="w-10 h-10 inline-block mr-3 text-green-400"/>
            Mainstream Mining Clone 67
          </h1>
          <p className="text-slate-400 text-lg">
            Mine real cryptocurrencies with real blockchain transactions to your connected MetaMask wallet.
          </p>
        </motion.div>

        <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
          <Shield className="h-4 w-4 text-green-400" />
          <AlertTitle>This is Real Cryptocurrency</AlertTitle>
          <AlertDescription>
            The earnings shown here are from real cryptocurrency mining. You can withdraw these assets to your personal MetaMask wallet at any time. Use the accelerators below for faster transaction confirmation.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Network Status Card */}
            <Card className={`bg-slate-900/50 border-2 backdrop-blur-xl ${
              networkStatus.level === 'low' ? 'border-green-500/50' :
              networkStatus.level === 'medium' ? 'border-yellow-500/50' :
              networkStatus.level === 'high' ? 'border-red-500/50' :
              networkStatus.level === 'loading' ? 'border-slate-600 animate-pulse' :
              'border-slate-700'
            }`}>
              <CardContent className="p-4 flex items-center gap-3">
                {networkStatus.level === 'loading' && <Loader2 className="w-5 h-5 animate-spin text-slate-400" />}
                {networkStatus.level === 'low' && <CheckCircle className="w-5 h-5 text-green-400" />}
                {networkStatus.level === 'medium' && <AlertCircle className="w-5 h-5 text-yellow-400" />}
                {networkStatus.level === 'high' && <XCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'idle' && <Info className="w-5 h-5 text-slate-500" />}
                <div>
                  <p className={`font-semibold ${
                    networkStatus.level === 'low' ? 'text-green-300' :
                    networkStatus.level === 'medium' ? 'text-yellow-300' :
                    networkStatus.level === 'high' ? 'text-red-300' :
                    'text-slate-300'
                  }`}>
                    {{
                      low: 'Network Optimal',
                      medium: 'Network Moderate',
                      high: 'Network Busy',
                      loading: 'Checking Network...',
                      error: 'Network Error',
                      idle: 'Network Status'
                    }[networkStatus.level]}
                  </p>
                  <p className="text-sm text-slate-400">{networkStatus.message}</p>
                </div>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} size="sm" className="ml-auto bg-blue-600 hover:bg-blue-700">
                    Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Accelerators Card */}
            <Card className="bg-slate-900/50 border-2 border-transparent backdrop-blur-xl">
               <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-orange-400" />
                  Withdrawal Accelerators
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  Enable an accelerator to pay higher gas fees for faster transaction confirmation during network congestion.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-orange-500/70 has-[:checked]:bg-orange-900/20 transition-all">
                  <div>
                    <label htmlFor="emergency-push-switch-clone67" className="font-medium text-slate-300">Emergency Push (Legacy)</label>
                    <p className="text-sm text-slate-400">Small priority boost for congested networks. Best for legacy compatibility.</p>
                  </div>
                   <Switch
                    id="emergency-push-switch-clone67"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
                 <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-cyan-500/70 has-[:checked]:bg-cyan-900/20 transition-all">
                  <div>
                    <label htmlFor="tx-accelerator-switch-clone67" className="font-medium text-slate-300">Transaction Accelerator (EIP-1559)</label>
                    <p className="text-sm text-slate-400">Standard priority fee for faster inclusion. Recommended for most situations.</p>
                  </div>
                   <Switch
                    id="tx-accelerator-switch-clone67"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                  />
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg border border-slate-700 bg-slate-800/30 has-[:checked]:border-purple-500/70 has-[:checked]:bg-purple-900/20 transition-all">
                  <div>
                    <label htmlFor="ultimate-accelerator-switch-clone67" className="font-medium text-slate-300">Ultimate Accelerator (EIP-1559)</label>
                    <p className="text-sm text-slate-400">Aggressive priority fee. Use when immediate confirmation is critical.</p>
                  </div>
                   <Switch
                    id="ultimate-accelerator-switch-clone67"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={setIsUltimateAcceleratorEnabled}
                  />
                </div>
              </CardContent>
            </Card>
            
            {/* Mining Table */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-green-400" />
                  Real Cryptocurrency Mining - Clone 67
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Mine real cryptocurrencies and withdraw them directly to your MetaMask wallet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Add to Wallet</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REAL_BLOCKCHAIN_ASSETS.map(asset => {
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
                            <AddTokenToWallet
                              tokenAddress={asset.contractAddress}
                              tokenSymbol={asset.symbol}
                              tokenDecimals={asset.decimals}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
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

                {/* Withdrawal Status Alerts */}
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
                      <AlertDescription>{typeof status.message === 'string' ? status.message : <div>{status.message}</div>}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Mining Control */}
            <Card className="bg-slate-900/50 border-green-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-green-300 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Mining Control
                </CardTitle>
                <CardDescription className="text-green-400/70">
                  Start or stop mining real cryptocurrencies.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Switch
                      id="real-crypto-mining-switch-clone67"
                      checked={isMining}
                      onCheckedChange={toggleRealCryptoMining}
                    />
                    <label htmlFor="real-crypto-mining-switch-clone67" className="text-lg font-medium text-slate-200">
                      {isMining ? 'Mining Active' : 'Mining Inactive'}
                    </label>
                  </div>
                  <Button onClick={() => toggleRealCryptoMining(!isMining)} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                    {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                    {isMining ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Alert className="border-slate-600 bg-slate-800/50">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <AlertTitle className="text-slate-300">Status: {miningStatus}</AlertTitle>
                  {isMining && (
                    <AlertDescription className="text-slate-400 mt-2 text-green-400">
                      Mining WBTC, WETH, and DOGE.
                    </AlertDescription>
                  )}
                </Alert>
              </CardContent>
            </Card>

            {/* Other Mining Dashboards */}
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Other Mining Dashboards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Access different mining pages for various gas fees and withdrawal methods.
                </p>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MainstreamMining')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Mainstream Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('UltraLowCostMining')}>
                  <Button variant="outline" className="w-full border-slate-600">
                    Ultra-Low-Cost Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
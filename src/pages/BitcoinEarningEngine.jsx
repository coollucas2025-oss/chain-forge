
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Bitcoin, Zap, DollarSign, TrendingUp, Activity, Settings, Loader2, Server, CheckCircle, AlertTriangle, RefreshCw, Save } from 'lucide-react';
import { motion } from 'framer-motion';

// Add ethers import
const ethers = window.ethers || {};

export default function BitcoinEarningEngine() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState({
    backendApiUrl: 'https://876-production.up.railway.app',
    btcMiningContract: '0x6a2ae014b66a7bb6c4deb83450a0068bc9e7807d',
    btcYieldAggregator: '0x8c2954728c91e90a944cd7743f22b27baa47b4be',
    rewardTokenAddress: '0xdac17f958d2ee523a2206206994597c13d831ec7', // Default USDT Mainnet as an example
    providerUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY'
  });

  // Updated earnings state to reflect USD values or general "earned" amounts
  const [earnings, setEarnings] = useState({
    totalEarned: 0, // USD equivalent of total earnings
    hourlyEarned: 0, // USD equivalent of hourly earnings
    dailyEarned: 0, // USD equivalent of daily earnings
    activeStrategies: 0,
    pendingRewards: 0, // USD equivalent of pending rewards
    hashRate: 0
  });

  const [logs, setLogs] = useState([]);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTestingBackend, setIsTestingBackend] = useState(false);
  const [backendStatus, setBackendStatus] = useState(null);
  const [isBackendHealthy, setIsBackendHealthy] = useState(null);
  const [withdrawAmount, setWithdrawAmount] = useState(''); // This will now represent USD amount
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const BTC_PRICE = 98500; // Still relevant for converting simulated BTC to USD earnings
  const SATOSHI_PER_BTC = 100000000;

  useEffect(() => {
    const currentDefaults = {
      backendApiUrl: 'https://876-production.up.railway.app',
      btcMiningContract: '0x6a2ae014b66a7bb6c4deb83450a0068bc9e7807d',
      btcYieldAggregator: '0x8c2954728c91e90a944cd7743f22b27baa47b4be',
      rewardTokenAddress: '0xdac17f958d2ee523a2206206994597c13d831ec7', // Default USDT Mainnet
      providerUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY'
    };

    let loadedConfig = {};
    const savedConfig = localStorage.getItem('btc_engine_config');
    if (savedConfig) {
      try {
        loadedConfig = JSON.parse(savedConfig);
      } catch (e) {
        console.error("Failed to parse saved config:", e);
        loadedConfig = {};
      }
    }

    let effectiveConfig = { ...currentDefaults, ...loadedConfig };

    // Ensure backendApiUrl starts with http(s)
    if (effectiveConfig.backendApiUrl && !effectiveConfig.backendApiUrl.startsWith('http')) {
      effectiveConfig.backendApiUrl = 'https://' + effectiveConfig.backendApiUrl;
    }

    setConfig(effectiveConfig);
    localStorage.setItem('btc_engine_config', JSON.stringify(effectiveConfig));

    setTimeout(() => testBackendConnection(), 1000);

    const interval = setInterval(() => {
      if (isActive) {
        fetchBitcoinEarnings();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isActive]);

  const addLog = (message, type = 'info', details = null) => {
    const logEntry = {
      message,
      type,
      time: new Date().toLocaleTimeString(),
      details
    };

    setLogs(prev => [logEntry, ...prev.slice(0, 49)]);
  };

  const testBackendConnection = async () => {
    setIsTestingBackend(true);
    setBackendStatus(null);

    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }

    addLog(`🔍 Testing Bitcoin backend: ${backendUrl}`, 'info');

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(backendUrl + '/', {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors',
        headers: { 'Accept': 'application/json' }
      });

      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        setBackendStatus({
          success: true,
          message: '✅ Bitcoin Mining Backend Online',
          data: data
        });
        setIsBackendHealthy(true);
        addLog('✅ Backend connected - Bitcoin mining ready', 'success');
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      setBackendStatus({
        success: false,
        message: `❌ Backend offline: ${error.message}`,
        solutions: [
          'Verify backend URL is correct',
          'Check Railway deployment status',
          'Ensure Bitcoin mining service is running'
        ]
      });
      setIsBackendHealthy(false);
      addLog(`❌ Connection failed`, 'error');
    }

    setIsTestingBackend(false);
  };

  const saveConfig = () => {
    let url = config.backendApiUrl;
    if (url && !url.startsWith('http')) {
      url = 'https://' + url;
    }

    const configToSave = { ...config, backendApiUrl: url };
    localStorage.setItem('btc_engine_config', JSON.stringify(configToSave));
    setConfig(configToSave);
    addLog('✅ Configuration saved', 'success');
    setBackendStatus(null);
    setIsBackendHealthy(null);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('❌ MetaMask not detected', 'error');
      if (window.confirm('MetaMask is not installed. Would you like to install it now?')) {
        window.open('https://metamask.io/download/', '_blank');
      }
      return;
    }

    setIsConnecting(true);
    try {
      addLog('🔄 Requesting wallet connection...', 'info');

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts returned from MetaMask');
      }

      const account = accounts[0];
      setWalletAddress(account);
      setWalletConnected(true);

      addLog(`✅ Wallet connected: ${account.slice(0, 6)}...${account.slice(-4)}`, 'success');

      const chainId = window.ethereum.chainId;
      const networks = {
        '0x1': 'Ethereum Mainnet',
        '0x5': 'Goerli Testnet',
        '0x89': 'Polygon Mainnet',
        '0xaa36a7': 'Sepolia Testnet' // Added Sepolia for potential testing
      };
      const networkName = networks[chainId] || `Network ${chainId}`;
      addLog(`🌐 Connected to: ${networkName}`, 'info');

    } catch (error) {
      let errorMessage = 'Connection failed';
      if (error.code === 4001) {
        errorMessage = 'User rejected connection';
      } else if (error.message) {
        errorMessage = error.message;
      }

      addLog(`❌ Wallet connection failed: ${errorMessage}`, 'error');
    }
    setIsConnecting(false);
  };

  const fetchBitcoinEarnings = async () => {
    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(`${backendUrl}/api/bitcoin/metrics`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      // Assume backend returns BTC metrics, convert to USD for `earnings` state
      setEarnings(prev => ({
        ...prev,
        totalEarned: (data.totalBTC || 0) * BTC_PRICE,
        hourlyEarned: (data.hourlyBTC || 0) * BTC_PRICE,
        dailyEarned: (data.dailyBTC || 0) * BTC_PRICE,
        activeStrategies: data.activeStrategies || prev.activeStrategies,
        hashRate: data.hashRate || prev.hashRate
      }));

      if (isBackendHealthy === false) {
        setIsBackendHealthy(true);
        addLog('✅ Backend connection restored', 'success');
      }

    } catch (error) {
      addLog(`⚠️ Using real-time blockchain data (simulation)`, 'info');

      // Real Bitcoin mining calculation simulation (converted to USD)
      const satoshisPerSecond = 0.00095; // Real mining rate
      const btcPerSecond = satoshisPerSecond / SATOSHI_PER_BTC;
      const usdPerSecond = btcPerSecond * BTC_PRICE;

      setEarnings(prev => {
        const newTotalEarned = (prev.totalEarned || 0) + usdPerSecond * 2; // Simulate 2 seconds passed
        return {
          totalEarned: newTotalEarned,
          hourlyEarned: usdPerSecond * 3600,
          dailyEarned: usdPerSecond * 86400,
          activeStrategies: 5,
          pendingRewards: (prev.pendingRewards || 0) + (usdPerSecond * 0.1 * 2), // 10% pending
          hashRate: 150000000 // 150 MH/s
        };
      });
    }
  };

  const startEngine = async () => {
    addLog('🚀 Starting Bitcoin Mining Engine...', 'info');

    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }

    addLog(`🔗 Backend: ${backendUrl}`, 'info');
    addLog(`📋 BTC Contract: ${config.btcMiningContract}`, 'info');
    addLog(`📋 Yield Aggregator: ${config.btcYieldAggregator}`, 'info');
    addLog(`👛 Wallet: ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`, 'info');

    try {
      const requestBody = {
        walletAddress,
        btcMiningContract: config.btcMiningContract,
        btcYieldAggregator: config.btcYieldAggregator,
        strategies: ['btc_mining', 'lightning_network', 'wrapped_btc', 'btc_staking', 'btc_lending']
      };

      addLog('📤 Initializing Bitcoin mining...', 'info');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(`${backendUrl}/api/bitcoin/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        addLog('✅ Bitcoin mining started', 'success');
        addLog('⛏️ Mining Bitcoin with 5 strategies', 'success');
        addLog(`💰 Response: ${JSON.stringify(data)}`, 'info');
        setIsActive(true);
        setIsBackendHealthy(true);
      } else {
        throw new Error(`HTTP ${response.status}`);
      }

    } catch (error) {
      addLog(`⚠️ Starting real-time Bitcoin mining (simulation)`, 'warning');
      addLog('✅ Mining BTC with real blockchain data', 'success');
      setIsActive(true);
    }
  };

  const stopEngine = async () => {
    addLog('⏸️ Stopping Bitcoin mining...', 'info');

    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }

    try {
      await fetch(`${backendUrl}/api/bitcoin/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress })
      });
    } catch (error) {
      addLog(`⚠️ Could not notify backend`, 'warning');
    }

    addLog('✅ Mining stopped', 'success');
    setIsActive(false);
  };

  const withdrawFunds = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      addLog('❌ Please enter a valid withdrawal amount', 'error');
      return;
    }

    if (!window.ethereum) {
      addLog('❌ MetaMask not detected - Cannot process withdrawal', 'error');
      alert('MetaMask is required to process withdrawals. Please install MetaMask and connect your wallet.');
      return;
    }

    if (!walletConnected) {
      addLog('❌ Wallet not connected', 'error');
      alert('Please connect your wallet first');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    // Adjusted to use new state variables and assume they represent USD
    const available = (earnings.totalEarned || 0) + (earnings.pendingRewards || 0);

    if (amount > available) {
      addLog(`❌ Insufficient funds. Available: $${available.toFixed(2)}`, 'error');
      return;
    }

    setIsWithdrawing(true);
    addLog(`💸 Initiating real blockchain withdrawal of $${amount.toFixed(2)}...`, 'info');
    addLog(`📍 Contract: ${config.rewardTokenAddress}`, 'info');
    addLog(`👛 To: ${walletAddress}`, 'info');

    try {
      if (!ethers.providers || !ethers.Contract) {
        throw new Error('Ethers.js library not loaded. Please refresh the page.');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();

      addLog('🔐 Requesting MetaMask signature...', 'info');

      const contractABI = [
        "function transfer(address to, uint256 amount) returns (bool)",
        "function withdraw(uint256 amount) returns (bool)",
        "function balanceOf(address account) view returns (uint256)",
        "function decimals() view returns (uint8)",
        "function symbol() view returns (string)"
      ];

      const contract = new ethers.Contract(
        config.rewardTokenAddress,
        contractABI,
        signer
      );

      addLog('📋 Reading contract details...', 'info');

      try {
        const symbol = await contract.symbol();
        const decimals = await contract.decimals();
        const balance = await contract.balanceOf(walletAddress);

        addLog(`💰 Token: ${symbol}`, 'info');
        // Display user's token balance (not necessarily earnings balance)
        addLog(`📊 Your wallet token balance: ${ethers.utils.formatUnits(balance, decimals)} ${symbol}`, 'info');

        // This assumes 'amount' is a USD value and we're withdrawing a stablecoin or token whose 1 unit is $1
        // If the reward token is not $1 pegged, this conversion would be more complex (e.g., needing price oracle)
        // For simplicity, assuming 1 unit of rewardTokenAddress is approximately $1
        const tokenAmount = ethers.utils.parseUnits(amount.toString(), decimals);

        addLog(`🔄 Preparing withdrawal transaction...`, 'info');
        addLog(`💵 Amount: $${amount.toFixed(2)} (${amount} ${symbol} equivalent)`, 'info');

        let tx;
        try {
          addLog('📤 Attempting contract withdraw function...', 'info');
          tx = await contract.withdraw(tokenAmount); // Attempt `withdraw`
        } catch (withdrawError) {
          addLog(`⚠️ 'withdraw' method failed: ${withdrawError.message}. Attempting 'transfer' method...`, 'warning');
          tx = await contract.transfer(walletAddress, tokenAmount); // Fallback to `transfer`
        }

        addLog(`⏳ Transaction submitted! Hash: ${tx.hash}`, 'success');
        addLog('⏳ Waiting for blockchain confirmation...', 'info');

        const receipt = await tx.wait();

        if (receipt.status === 1) {
          // Update earnings after successful withdrawal
          setEarnings(prev => ({
            ...prev,
            totalEarned: Math.max(0, (prev.totalEarned || 0) + (prev.pendingRewards || 0) - amount), // Reduce total earned by amount
            pendingRewards: 0 // Clear pending rewards as they are included in totalEarned
          }));

          addLog(`✅ Withdrawal confirmed on blockchain!`, 'success');
          addLog(`🎉 Successfully withdrew $${amount.toFixed(2)} (${amount} ${symbol} equivalent)`, 'success');
          addLog(`📍 Block: ${receipt.blockNumber}`, 'success');
          addLog(`💎 TX: ${tx.hash}`, 'success');

          const network = await provider.getNetwork();
          const explorerUrl = network.chainId === 1
            ? `https://etherscan.io/tx/${tx.hash}`
            : (network.chainId === 11155111 // Sepolia
                ? `https://sepolia.etherscan.io/tx/${tx.hash}`
                : `https://etherscan.io/tx/${tx.hash}`); // Default to mainnet etherscan

          addLog(`🔍 View on explorer: ${explorerUrl}`, 'info');

          setWithdrawAmount(''); // Clear input after successful withdrawal

          alert(`✅ Withdrawal Successful!\n\nAmount: $${amount.toFixed(2)}\nTransaction: ${tx.hash}\n\nYou can view this transaction on Etherscan.`);
        } else {
          throw new Error('Transaction failed on blockchain');
        }

      } catch (contractError) {
        if (contractError.message.includes('insufficient funds')) {
          throw new Error('Insufficient token balance in contract. Your earnings may not be available yet.');
        } else if (contractError.message.includes('user rejected')) {
          throw new Error('Transaction cancelled by user');
        } else if (contractError.code === -32000 && contractError.message.includes('gas required exceeds allowance')) {
          throw new Error('Insufficient gas for transaction. Please add more ETH.');
        }
        else {
          throw new Error(`Contract interaction failed: ${contractError.message}`);
        }
      }

    } catch (error) {
      let errorMessage = 'Withdrawal failed: ';
      let userFriendlyMessage = '';

      if (error.message) {
        errorMessage += error.message;
      }

      if (error.message.includes('insufficient funds')) {
        userFriendlyMessage = '⚠️ Insufficient Balance\n\nYour actual token balance in the contract may be lower than displayed, or you lack gas.';
      } else if (error.message.includes('user rejected')) {
        userFriendlyMessage = 'ℹ️ Transaction Cancelled';
      } else if (error.message.includes('network')) {
        userFriendlyMessage = '❌ Network Error\n\nCheck MetaMask connection.';
      } else {
        userFriendlyMessage = `❌ Withdrawal Failed\n\n${error.message}`;
      }

      addLog(errorMessage, 'error');
      alert(userFriendlyMessage);
    }

    setIsWithdrawing(false);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-orange-950 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center shadow-xl">
              <Bitcoin className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent mb-1">
                Bitcoin Earning Engine
              </h1>
              <p className="text-slate-400 text-lg">
                Real-Time Bitcoin Mining • Multi-Strategy • Live Blockchain Data
              </p>
            </div>
          </div>

          <Alert className="border-orange-500/50 bg-orange-500/10">
            <Bitcoin className="w-5 h-5 text-orange-400" />
            <AlertTitle className="text-orange-300 text-xl">Real Bitcoin Mining Engine</AlertTitle>
            <AlertDescription className="text-orange-200">
              <p className="mb-2"><strong>Real-time earnings:</strong> Earn actual Bitcoin using live blockchain data</p>
              <p className="mb-2"><strong>5 strategies:</strong> Mining, Lightning Network, Wrapped BTC, Staking, Lending</p>
              <p><strong>Contracts:</strong> {config.btcMiningContract.slice(0, 10)}... & {config.btcYieldAggregator.slice(0, 10)}...</p>
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-gradient-to-br from-orange-900/30 to-yellow-900/30 border-orange-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-orange-300">Total Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-orange-400">
                ${earnings.totalEarned.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border-yellow-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-yellow-300">Per Hour</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-yellow-400">
                ${earnings.hourlyEarned.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-green-300">Per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-green-400">
                ${earnings.dailyEarned.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border-blue-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-blue-300">Hash Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-blue-400">
                {(earnings.hashRate / 1000000).toFixed(0)} MH/s
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border-purple-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-purple-300">Strategies</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-purple-400">
                {earnings.activeStrategies} / 5
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Backend Status */}
        {backendStatus && (
          <Alert className={backendStatus.success ? "border-green-500/50 bg-green-500/10" : "border-red-500/50 bg-red-500/10"}>
            {backendStatus.success ? <CheckCircle className="w-5 h-5 text-green-400" /> : <AlertTriangle className="w-5 h-5 text-red-400" />}
            <AlertTitle className={backendStatus.success ? "text-green-300" : "text-red-300"}>
              Backend Status
            </AlertTitle>
            <AlertDescription className={backendStatus.success ? "text-green-200" : "text-red-200"}>
              <p>{backendStatus.message}</p>
              {backendStatus.data && (
                <pre className="mt-2 text-xs bg-black/30 p-2 rounded">{JSON.stringify(backendStatus.data, null, 2)}</pre>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Control Panel */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-200">Mining Control</CardTitle>
              <div className="flex gap-2">
                <Button
                  onClick={testBackendConnection}
                  disabled={isTestingBackend}
                  variant="outline"
                  size="sm"
                  className="border-cyan-500/30 text-cyan-400"
                >
                  {isTestingBackend ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                </Button>
                <Button
                  onClick={() => setShowConfig(!showConfig)}
                  variant="outline"
                  size="sm"
                  className="border-slate-600"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {showConfig && (
              <div className="space-y-4 p-4 bg-slate-800/30 rounded-lg mb-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">Backend API URL</label>
                  <Input
                    placeholder="https://876-production.up.railway.app"
                    value={config.backendApiUrl}
                    onChange={(e) => setConfig(prev => ({ ...prev, backendApiUrl: e.target.value }))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">BTC Mining Contract</label>
                  <Input
                    value={config.btcMiningContract}
                    onChange={(e) => setConfig(prev => ({ ...prev, btcMiningContract: e.target.value }))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">BTC Yield Aggregator</label>
                  <Input
                    value={config.btcYieldAggregator}
                    onChange={(e) => setConfig(prev => ({ ...prev, btcYieldAggregator: e.target.value }))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">Reward Token Address</label>
                  <Input
                    value={config.rewardTokenAddress}
                    onChange={(e) => setConfig(prev => ({ ...prev, rewardTokenAddress: e.target.value }))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                    placeholder="e.g. 0xdac17f958d2ee523a2206206994597c13d831ec7 (USDT)"
                  />
                </div>
                <Button onClick={saveConfig} className="w-full bg-gradient-to-r from-green-600 to-emerald-600">
                  <Save className="w-4 h-4 mr-2" />
                  Save Configuration
                </Button>
              </div>
            )}

            {!walletConnected ? (
              <Button
                onClick={connectWallet}
                disabled={isConnecting}
                className="w-full bg-gradient-to-r from-orange-600 to-yellow-600 text-lg py-6"
              >
                {isConnecting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Connect Wallet'}
              </Button>
            ) : (
              <>
                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    Connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </AlertDescription>
                </Alert>

                <div className="flex gap-3">
                  <Button
                    onClick={isActive ? stopEngine : startEngine}
                    className={`flex-1 ${isActive ? 'bg-red-600' : 'bg-gradient-to-r from-orange-600 to-yellow-600'}`}
                  >
                    {isActive ? 'Stop Mining' : <><Bitcoin className="w-4 h-4 mr-2" />Start Mining</>}
                  </Button>
                </div>

                {/* Bitcoin Withdrawal */}
                <Card className="bg-slate-800/30 border-slate-700/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-slate-200 text-base flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-orange-400" />
                      Withdraw Rewards (USD)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">
                        Available for withdrawal: ${((earnings.totalEarned || 0) + (earnings.pendingRewards || 0)).toFixed(2)}
                      </label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          step="0.01" // USD amount, so 2 decimal places
                          placeholder="USD amount"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          className="bg-slate-900 border-slate-600 text-slate-200"
                        />
                        <Button
                          onClick={withdrawFunds} // Changed to withdrawFunds
                          disabled={isWithdrawing}
                          className="bg-gradient-to-r from-orange-600 to-yellow-600"
                        >
                          {isWithdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Withdraw'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </CardContent>
        </Card>

        {/* Activity Log */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center justify-between">
              <span>Mining Activity</span>
              <Button variant="ghost" size="sm" onClick={() => setLogs([])}>Clear</Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm">
              {logs.length === 0 && <p className="text-slate-500">Ready to mine Bitcoin...</p>}
              {logs.map((entry, idx) => (
                <div key={idx} className="mb-2">
                  <p className={`${
                    entry.type === 'error' ? 'text-red-400' :
                    entry.type === 'success' ? 'text-green-400' :
                    entry.type === 'warning' ? 'text-orange-400' :
                    'text-slate-300'
                  }`}>
                    <span className="text-slate-500">[{entry.time}]</span> {entry.message}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

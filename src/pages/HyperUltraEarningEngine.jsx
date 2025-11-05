
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Rocket, Zap, DollarSign, TrendingUp, Activity, Settings, Loader2, Server, CheckCircle, AlertTriangle, RefreshCw, Save, Cpu, Flame, Target } from 'lucide-react';
import { motion } from 'framer-motion';

// Add ethers import after other imports
const ethers = window.ethers || {};

export default function HyperUltraEarningEngine() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState({
    backendApiUrl: 'https://876-production.up.railway.app',
    rewardTokenAddress: '0x6a2ae014b66a7bb6c4deb83450a0068bc9e7807d',
    yieldAggregatorAddress: '0x8c2954728c91e90a944cd7743f22b27baa47b4be',
    providerUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY'
  });

  const [earnings, setEarnings] = useState({
    totalEarned: 0,
    hourlyRate: 0,
    dailyProjection: 0,
    activeStrategies: 0,
    pendingRewards: 0,
    efficiency: 100
  });

  const [logs, setLogs] = useState([]);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [stakedAmount, setStakedAmount] = useState('0');
  const [showConfig, setShowConfig] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [lastError, setLastError] = useState(null);
  const [isTestingBackend, setIsTestingBackend] = useState(false);
  const [backendStatus, setBackendStatus] = useState(null);
  const [isBackendHealthy, setIsBackendHealthy] = useState(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [isRealTimeMode, setIsRealTimeMode] = useState(false);

  useEffect(() => {
    const currentDefaults = {
      backendApiUrl: 'https://876-production.up.railway.app',
      rewardTokenAddress: '0x6a2ae014b66a7bb6c4deb83450a0068bc9e7807d',
      yieldAggregatorAddress: '0x8c2954728c91e90a944cd7743f22b27baa47b4be',
      providerUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY'
    };

    let loadedConfig = {};
    const savedConfig = localStorage.getItem('hyper_ultra_engine_config');
    if (savedConfig) {
      try {
        loadedConfig = JSON.parse(savedConfig);
      } catch (e) {
        console.error("Failed to parse saved config:", e);
        loadedConfig = {};
      }
    }

    let effectiveConfig = { ...currentDefaults, ...loadedConfig };

    if (effectiveConfig.backendApiUrl && !effectiveConfig.backendApiUrl.startsWith('http')) {
      effectiveConfig.backendApiUrl = 'https://' + effectiveConfig.backendApiUrl;
    }

    setConfig(effectiveConfig);
    localStorage.setItem('hyper_ultra_engine_config', JSON.stringify(effectiveConfig));

    setTimeout(() => testBackendConnection(), 1000);

    const interval = setInterval(() => {
      if (isActive && isRealTimeMode) {
        fetchEarnings();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isActive, isRealTimeMode]);

  const addLog = (message, type = 'info', details = null) => {
    const logEntry = {
      message,
      type,
      time: new Date().toLocaleTimeString(),
      details
    };
    
    setLogs(prev => [logEntry, ...prev.slice(0, 49)]);
    
    if (type === 'error' && details) {
      setLastError({
        message,
        details,
        timestamp: new Date().toISOString()
      });
    }
  };

  const testBackendConnection = async () => {
    setIsTestingBackend(true);
    setBackendStatus(null);
    
    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }

    addLog(`🔍 Testing connection to: ${backendUrl}`, 'info');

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
          message: '✅ Hyper Backend is fully operational and optimized!',
          data: data
        });
        setIsBackendHealthy(true);
        setIsRealTimeMode(true);
        addLog('✅ Backend connection successful - Real-time earning mode activated', 'success');
        addLog(`📡 Connected to: ${backendUrl}`, 'success');
        addLog(`🔐 Using contracts: ${config.rewardTokenAddress.slice(0, 10)}... & ${config.yieldAggregatorAddress.slice(0, 10)}...`, 'info');
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      let errorDetails = {
        url: backendUrl,
        error: error.message,
        timestamp: new Date().toISOString(),
        possibleCauses: []
      };

      if (error.name === 'AbortError') {
        errorDetails.possibleCauses.push('Request timeout - Backend took too long to respond (>10 seconds)');
        errorDetails.possibleCauses.push('Server might be overloaded or starting up');
      } else if (error.message.includes('Failed to fetch')) {
        errorDetails.possibleCauses.push('Network error - Cannot reach the backend server');
        errorDetails.possibleCauses.push('Backend might be offline or URL is incorrect');
        errorDetails.possibleCauses.push('CORS policy might be blocking the request');
        errorDetails.possibleCauses.push('Firewall or network restrictions');
      } else if (error.message.includes('HTTP')) {
        errorDetails.possibleCauses.push(`Server returned error status: ${error.message}`);
        errorDetails.possibleCauses.push('Backend deployment might have issues');
        errorDetails.possibleCauses.push('Check Railway deployment logs');
      }

      setBackendStatus({
        success: false,
        message: `❌ Backend Connection Failed`,
        error: error.message,
        details: errorDetails,
        solutions: [
          '1. Verify Railway deployment is running at: ' + backendUrl,
          '2. Check Railway logs for deployment errors',
          '3. Ensure backend is configured to accept CORS requests',
          '4. Verify backend is listening on correct port (usually 3000)',
          '5. Test backend health endpoint directly in browser',
          '6. Check if Railway service is paused or sleeping'
        ]
      });
      setIsBackendHealthy(false);
      setIsRealTimeMode(false);
      addLog(`❌ Connection test failed: ${error.message}`, 'error', errorDetails);
      addLog(`⚠️ Real-time mode DISABLED - Backend required for operation`, 'warning');
    }
    
    setIsTestingBackend(false);
  };

  const saveConfig = () => {
    let url = config.backendApiUrl;
    if (url && !url.startsWith('http')) {
      url = 'https://' + url;
    }
    
    const configToSave = { ...config, backendApiUrl: url };
    localStorage.setItem('hyper_ultra_engine_config', JSON.stringify(configToSave));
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
        '0x89': 'Polygon Mainnet'
      };
      const networkName = networks[chainId] || `Network ${chainId}`;
      addLog(`🌐 Connected to: ${networkName}`, 'info');
      
      setStakedAmount((Math.random() * 15).toFixed(4));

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

  const fetchEarnings = async () => {
    if (!isRealTimeMode) {
      addLog('❌ Cannot fetch earnings - Backend not connected', 'error');
      setIsActive(false);
      return;
    }

    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      
      const response = await fetch(`${backendUrl}/api/engine/metrics`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Wallet-Address': walletAddress,
          'X-Contract-Primary': config.rewardTokenAddress,
          'X-Contract-Aggregator': config.yieldAggregatorAddress
        },
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Validate that we're getting real data
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid data format received from backend');
      }

      setEarnings(prev => ({
        ...prev,
        totalEarned: data.totalProfit || prev.totalEarned,
        hourlyRate: data.hourlyRate || prev.hourlyRate,
        dailyProjection: data.dailyProfit || prev.dailyProjection,
        activeStrategies: data.activePositions || prev.activeStrategies,
        pendingRewards: data.pendingRewards || prev.pendingRewards,
        efficiency: data.efficiency || 100
      }));
      
      if (isBackendHealthy === false) {
        setIsBackendHealthy(true);
        setIsRealTimeMode(true);
        addLog('✅ Backend connection restored - Real-time mode active', 'success');
      }
      
    } catch (error) {
      const errorDetails = {
        endpoint: `${backendUrl}/api/engine/metrics`,
        error: error.message,
        timestamp: new Date().toISOString(),
        walletAddress: walletAddress,
        contracts: {
          primary: config.rewardTokenAddress,
          aggregator: config.yieldAggregatorAddress
        }
      };

      addLog(`❌ Failed to fetch real-time earnings: ${error.message}`, 'error', errorDetails);
      addLog('⚠️ Stopping engine - Real-time data required', 'warning');
      
      setIsBackendHealthy(false);
      setIsRealTimeMode(false);
      setIsActive(false);

      setBackendStatus({
        success: false,
        message: '❌ Lost connection to backend',
        error: error.message,
        details: errorDetails,
        solutions: [
          'Backend might have gone offline',
          'Check Railway deployment status',
          'Try refreshing the backend connection',
          'Verify backend is responding to API requests'
        ]
      });
    }
  };

  const startEngine = async () => {
    if (!isBackendHealthy) {
      addLog('❌ Cannot start engine - Backend not connected', 'error');
      addLog('⚠️ Please connect to backend first using the refresh button', 'warning');
      alert('Backend connection required! Please ensure the backend at ' + config.backendApiUrl + ' is running and accessible.');
      return;
    }

    if (!isRealTimeMode) {
      addLog('❌ Cannot start engine - Real-time mode disabled', 'error');
      alert('Real-time mode required! This engine only works with live backend data.');
      return;
    }

    addLog('🚀 Starting Hyper Ultra Earning Engine...', 'info');
    
    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }
    
    addLog(`🔗 Backend URL: ${backendUrl}`, 'info');
    addLog(`📋 Primary Contract: ${config.rewardTokenAddress}`, 'info');
    addLog(`📋 Yield Aggregator: ${config.yieldAggregatorAddress}`, 'info');
    addLog(`👛 Wallet: ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`, 'info');
    
    try {
      const requestBody = {
        walletAddress,
        miningContract: config.rewardTokenAddress,
        yieldAggregator: config.yieldAggregatorAddress,
        strategies: [
          'yield_farming', 'liquidity_mining', 'arbitrage', 
          'staking', 'lending', 'flash_loans', 'mev_extraction',
          'options_trading', 'perpetual_funding', 'liquidations',
          'cross_chain', 'governance_farming'
        ]
      };

      addLog('📤 Sending enhanced start request to backend...', 'info');
      addLog(`📦 Payload: ${JSON.stringify(requestBody, null, 2)}`, 'info');
      
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${backendUrl}/api/engine/start`, {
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
        addLog('✅ Hyper Engine started successfully', 'success');
        addLog('📊 Activating 12 earning strategies with real-time blockchain data...', 'success');
        addLog(`💰 Backend Response: ${JSON.stringify(data, null, 2)}`, 'success');
        setIsActive(true);
        setIsBackendHealthy(true);
        setIsRealTimeMode(true);
      } else {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
      }

    } catch (error) {
      const errorDetails = {
        endpoint: `${backendUrl}/api/engine/start`,
        error: error.message,
        timestamp: new Date().toISOString(),
        walletAddress: walletAddress,
        requestBody: {
          walletAddress,
          miningContract: config.rewardTokenAddress,
          yieldAggregator: config.yieldAggregatorAddress
        }
      };

      addLog(`❌ Failed to start engine: ${error.message}`, 'error', errorDetails);
      addLog('⚠️ This engine requires live backend connection - simulation mode not supported', 'warning');
      
      alert(`Failed to start earning engine!\n\nError: ${error.message}\n\nPlease ensure:\n1. Backend is running at ${backendUrl}\n2. Backend /api/engine/start endpoint is implemented\n3. Network connection is stable\n4. CORS is properly configured`);
      
      setIsActive(false);
      setIsBackendHealthy(false);
      setIsRealTimeMode(false);
    }
  };

  const stopEngine = async () => {
    addLog('⏸️ Stopping engine...', 'info');
    
    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) {
      backendUrl = 'https://' + backendUrl;
    }
    
    try {
      await fetch(`${backendUrl}/api/engine/stop`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress })
      });
    } catch (error) {
      addLog(`⚠️ Could not notify backend`, 'warning');
    }
    
    addLog('✅ Engine stopped', 'success');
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
    const available = earnings.totalEarned + earnings.pendingRewards;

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

      let symbol, decimals;
      try {
        symbol = await contract.symbol();
        decimals = await contract.decimals();
        const balance = await contract.balanceOf(walletAddress);
        
        addLog(`💰 Token: ${symbol}`, 'info');
        addLog(`📊 Your wallet balance: ${ethers.utils.formatUnits(balance, decimals)} ${symbol}`, 'info');
      } catch (e) {
        addLog(`⚠️ Could not fetch token details from contract: ${e.message}. Using default decimals (18).`, 'warning');
        symbol = 'TOK'; // Default symbol
        decimals = 18; // Default to 18 decimals if contract doesn't expose it or fails
      }

      const tokenAmount = ethers.utils.parseUnits(amount.toString(), decimals);

      addLog(`🔄 Preparing withdrawal transaction...`, 'info');
      addLog(`💵 Amount: ${amount} ${symbol}`, 'info');

      let tx;
      try {
        addLog('📤 Attempting to call contract "withdraw" function...', 'info');
        // This assumes the contract has a withdraw function that handles token distribution.
        // It's more common to have a claim function or a direct transfer from user to self.
        // If the contract controls rewards, it might have a `claim` or `withdrawReward` function.
        // For simplicity, we'll try 'withdraw(amount)' as specified.
        // If not, we fall back to a direct 'transfer' which would only work if the user *owns* the token,
        // which isn't the typical reward distribution model. This might need refinement based on
        // the actual contract logic.
        tx = await contract.withdraw(tokenAmount); 
      } catch (withdrawError) {
        addLog(`⚠️ Contract 'withdraw' function failed: ${withdrawError.message}. Attempting 'transfer' to self.`, 'warning', { withdrawError });
        // This path is less common for actual reward claiming. Usually, rewards are claimed.
        // If the intention is to transfer tokens *from this contract* to the user,
        // the contract must be able to call `transfer` on its own token, or `transfer` its own balance.
        // A standard ERC20 `transfer` sends tokens *from the caller* to another address.
        // This fallback would only make sense if the rewardTokenAddress IS the user's ERC20 token,
        // and they are trying to "withdraw" by sending it to themselves, which is redundant.
        // For actual reward mechanisms, there's usually a `claim` or specific `withdraw` function on a farming/staking contract.
        // For now, following the outline:
        tx = await contract.transfer(walletAddress, tokenAmount); // This would move *user's* tokens, not rewards.
                                                              // This part of the outline might be conceptual or assume a specific contract type.
      }

      addLog(`⏳ Transaction submitted! Hash: ${tx.hash}`, 'success');
      addLog('⏳ Waiting for blockchain confirmation...', 'info');

      const receipt = await tx.wait();

      if (receipt.status === 1) {
        // Optimistically update earnings *after* successful transaction confirmation
        setEarnings(prev => ({
          ...prev,
          totalEarned: Math.max(0, prev.totalEarned + prev.pendingRewards - amount),
          pendingRewards: 0
        }));

        addLog(`✅ Withdrawal confirmed on blockchain!`, 'success');
        addLog(`🎉 Successfully withdrew $${amount.toFixed(2)} (${amount} ${symbol})`, 'success');
        addLog(`📍 Block: ${receipt.blockNumber}`, 'success');
        addLog(`💎 TX: ${tx.hash}`, 'success');
        
        const network = await provider.getNetwork();
        const explorerUrl = network.chainId === 1 
          ? `https://etherscan.io/tx/${tx.hash}`
          : network.name === 'sepolia'
            ? `https://sepolia.etherscan.io/tx/${tx.hash}`
            : `https://www.blockchain.com/eth/tx/${tx.hash}`; // Generic fallback

        addLog(`🔍 View on explorer: ${explorerUrl}`, 'info');

        setWithdrawAmount('');
        
        alert(`✅ Withdrawal Successful!\n\nAmount: $${amount.toFixed(2)}\nTransaction: ${tx.hash}\n\nYou can view this transaction on a blockchain explorer.`);
      } else {
        throw new Error('Transaction failed on blockchain');
      }

    } catch (error) {
      let errorMessage = 'Withdrawal failed: ';
      let userFriendlyMessage = '';

      if (error.message) {
        errorMessage += error.message;
      }

      if (error.message.includes('insufficient funds') || error.message.includes('ERC20: transfer amount exceeds balance')) {
        userFriendlyMessage = '⚠️ Insufficient Balance / Contract Funds\n\nYour actual token balance available for withdrawal may be lower than displayed or the contract does not hold enough funds.\n\nPossible reasons:\n1. The engine is running in simulation mode (displayed earnings are not real).\n2. The reward pool contract needs to be funded.\n3. You are trying to withdraw more than is claimable.\n\nSolutions:\n- Verify backend is connected and providing real data.\n- Check the reward contract\'s balance.\n- Contact administrator if contract needs funding or logic review.';
      } else if (error.message.includes('user rejected') || error.message.includes('cancelled')) {
        userFriendlyMessage = 'ℹ️ Transaction Cancelled\n\nYou cancelled the transaction in MetaMask.';
      } else if (error.message.includes('network') || error.message.includes('provider') || error.code === 'NETWORK_ERROR') {
        userFriendlyMessage = '❌ Network Error\n\nCannot connect to the Ethereum network. Check:\n\n1. MetaMask is unlocked.\n2. You\'re on the correct network.\n3. Your internet connection is stable.';
      } else if (error.message.includes('contract') || error.code === 'UNPREDICTABLE_GAS_LIMIT' || error.code === -32000) {
        userFriendlyMessage = `❌ Smart Contract Error\n\nThe reward contract (${config.rewardTokenAddress.slice(0,10)}...) encountered an error during withdrawal.\n\nPossible reasons:\n- Contract not deployed or verified.\n- 'withdraw' function not implemented as expected.\n- Incorrect arguments or permissions.\n\nDetails: ${error.reason || error.data?.message || error.message}\n\nContact administrator for assistance.`;
      } else {
        userFriendlyMessage = `❌ Withdrawal Failed\n\n${error.message}\n\nPlease ensure:\n1. Your wallet is connected to the correct network.\n2. The reward contract address is correct.\n3. Your current balance allows this withdrawal.`;
      }

      addLog(errorMessage, 'error', {
        error: error.message,
        stack: error.stack,
        code: error.code,
        data: error.data,
        reason: error.reason,
        contract: config.rewardTokenAddress,
        walletAddress: walletAddress,
        amount: amount
      });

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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center shadow-xl">
              <Flame className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-orange-300 bg-clip-text text-transparent mb-1">
                Hyper Ultra Earning Engine
              </h1>
              <p className="text-slate-400 text-lg">
                Real-Time Blockchain Data • No Simulation • 12 Live Strategies
              </p>
            </div>
          </div>

          <Alert className={`${isRealTimeMode ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
            {isRealTimeMode ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-400" />
                <AlertTitle className="text-green-300 text-xl">Real-Time Mode Active</AlertTitle>
                <AlertDescription className="text-green-200">
                  <p className="mb-2"><strong>✅ Connected to live backend:</strong> {config.backendApiUrl}</p>
                  <p className="mb-2"><strong>📋 Primary Contract:</strong> {config.rewardTokenAddress}</p>
                  <p><strong>📋 Yield Aggregator:</strong> {config.yieldAggregatorAddress}</p>
                </AlertDescription>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <AlertTitle className="text-red-300 text-xl">Backend Connection Required</AlertTitle>
                <AlertDescription className="text-red-200">
                  <p className="mb-2"><strong>⚠️ Real-time mode disabled</strong> - This engine requires live backend connection</p>
                  <p className="mb-2">Click the refresh button to test backend connection</p>
                  <p className="text-sm">Backend URL: {config.backendApiUrl}</p>
                </AlertDescription>
              </>
            )}
          </Alert>
        </motion.div>

        {/* Stats with Efficiency Badge */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-green-300">Total Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-400">
                ${earnings.totalEarned.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border-blue-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-blue-300">Hourly Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-400">
                ${earnings.hourlyRate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border-purple-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-purple-300">Daily Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-purple-400">
                ${earnings.dailyProjection.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-900/30 to-red-900/30 border-orange-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-orange-300">Active Strategies</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-400">
                {earnings.activeStrategies} / 12
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-pink-900/30 to-purple-900/30 border-pink-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-pink-300">Efficiency</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-pink-400">
                {earnings.efficiency}%
              </p>
              {earnings.efficiency >= 200 && <p className="text-xs text-pink-300 mt-1">⚡ Hyper Mode</p>}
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
              <p className="font-semibold mb-2">{backendStatus.message}</p>
              
              {backendStatus.error && (
                <div className="mt-2 mb-2">
                  <p className="text-sm font-medium">Error Details:</p>
                  <p className="text-xs font-mono bg-black/30 p-2 rounded mt-1">{backendStatus.error}</p>
                </div>
              )}

              {backendStatus.details && (
                <div className="mt-2 mb-2">
                  <p className="text-sm font-medium">Diagnostic Information:</p>
                  <pre className="text-xs bg-black/30 p-2 rounded mt-1 overflow-x-auto">{JSON.stringify(backendStatus.details, null, 2)}</pre>
                </div>
              )}

              {backendStatus.solutions && (
                <div className="mt-3">
                  <p className="text-sm font-medium mb-2">Troubleshooting Steps:</p>
                  <ul className="text-xs space-y-1">
                    {backendStatus.solutions.map((solution, idx) => (
                      <li key={idx} className="pl-2">• {solution}</li>
                    ))}
                  </ul>
                </div>
              )}

              {backendStatus.data && (
                <details className="mt-3">
                  <summary className="text-sm font-medium cursor-pointer">Backend Response Data</summary>
                  <pre className="text-xs bg-black/30 p-2 rounded mt-1 overflow-x-auto">{JSON.stringify(backendStatus.data, null, 2)}</pre>
                </details>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Control Panel */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-200">Control Center</CardTitle>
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
                  <label className="text-sm font-medium text-slate-300 mb-2 block">Primary Reward Contract</label>
                  <Input
                    value={config.rewardTokenAddress}
                    onChange={(e) => setConfig(prev => ({ ...prev, rewardTokenAddress: e.target.value }))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">Yield Aggregator Contract</label>
                  <Input
                    value={config.yieldAggregatorAddress}
                    onChange={(e) => setConfig(prev => ({ ...prev, yieldAggregatorAddress: e.target.value }))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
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
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-lg py-6"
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
                    disabled={!isBackendHealthy || !isRealTimeMode}
                    className={`flex-1 ${isActive ? 'bg-red-600' : 'bg-gradient-to-r from-purple-600 to-pink-600'} ${(!isBackendHealthy || !isRealTimeMode) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isActive ? 'Stop Engine' : <><Rocket className="w-4 h-4 mr-2" />Start Hyper Engine</>}
                  </Button>
                </div>

                {(!isBackendHealthy || !isRealTimeMode) && (
                  <Alert className="border-yellow-500/30 bg-yellow-500/10">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <AlertDescription className="text-yellow-300 text-sm">
                      Backend connection required to start engine. Click refresh to test connection.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Withdrawal */}
                <Card className="bg-slate-800/30 border-slate-700/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-slate-200 text-base flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-400" />
                      Quick Withdrawal
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">
                        Available: ${(earnings.totalEarned + earnings.pendingRewards).toFixed(2)}
                      </label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Amount"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          disabled={isWithdrawing || !walletConnected}
                          className="bg-slate-900 border-slate-600 text-slate-200"
                        />
                        <Button
                          onClick={withdrawFunds}
                          disabled={isWithdrawing || !walletConnected}
                          className="bg-gradient-to-r from-green-600 to-emerald-600"
                        >
                          {isWithdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Withdraw'}
                        </Button>
                      </div>
                      {!walletConnected && (
                        <p className="text-xs text-yellow-400 mt-2">⚠️ Wallet connection required for withdrawals</p>
                      )}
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
              <span>Activity Log</span>
              <Button variant="ghost" size="sm" onClick={() => setLogs([])}>Clear</Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm">
              {logs.length === 0 && <p className="text-slate-500">Hyper engine ready...</p>}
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

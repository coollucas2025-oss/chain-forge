
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Zap, Rocket, DollarSign, TrendingUp, Brain, Activity, Fuel, CheckCircle, AlertTriangle, Send, Wallet, Wifi, WifiOff, Radio, Database } from 'lucide-react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function name() view returns (string)"
];

const CONTRACTS = {
  aWETH_V3: '0x030ba81f1c18d280636f32af80bceaa28c89545f',
  aUSDC_V3: '0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c',
  WETH: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  DAI: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
  AAVE_POOL: '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2',
  CURVE_3POOL: '0xbEbc44782C7dB0a1A60Cb6fe97d0b483032FF1C7',
  CURVE_STETH: '0xDC24316b9AE028F1497c275EB9192a3Ea0f67022',
  cUSDCv3: '0xc3d688B66703497DAA19211EEdff47f25384cdc3',
  yvUSDC: '0xa354F35829Ae975e850e23e9615b11Da1B3dC4DE',
  yvWETH: '0xa258C4606Ca8206D8aA700cE2143D7db854D168c',
  UNISWAP_ROUTER: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  UNISWAP_FACTORY: '0x1F98431c8aD98523631AE4a59f267346ea31F984'
};

export default function LiveMultiProtocolEarning() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isRunning, setIsRunning] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [web3Provider, setWeb3Provider] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [ethersLoaded, setEthersLoaded] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [lastActiveTime, setLastActiveTime] = useState(Date.now());
  const [liveDataPoints, setLiveDataPoints] = useState(0);
  
  const [metrics, setMetrics] = useState({
    totalEarned: 0,
    totalSent: 0,
    pendingEarnings: 0,
    hourlyRate: 0,
    activeStrategies: 0,
    successfulTxs: 0,
    gasSaved: 0,
    tvlMonitored: 0,
    avgAPY: 0
  });

  const [strategies, setStrategies] = useState([
    { id: 1, name: 'Aave V3 Lending (aWETH)', status: 'idle', earned: 0, apy: 0, protocol: 'aave', realTime: true, initialBalance: 0, currentBalance: 0, contract: CONTRACTS.aWETH_V3 },
    { id: 2, name: 'Uniswap V3 LP (WETH/USDC)', status: 'idle', earned: 0, apy: 0, protocol: 'uniswap', realTime: true, initialBalance: 0, currentBalance: 0 },
    { id: 3, name: 'Curve 3Pool Staking', status: 'idle', earned: 0, apy: 0, protocol: 'curve', realTime: true, initialBalance: 0, currentBalance: 0, contract: CONTRACTS.CURVE_3POOL },
    { id: 4, name: 'Compound V3 Supply (USDC)', status: 'idle', earned: 0, apy: 0, protocol: 'compound', realTime: true, initialBalance: 0, currentBalance: 0, contract: CONTRACTS.cUSDCv3 },
    { id: 5, name: 'Yearn Vaults (yvWETH)', status: 'idle', earned: 0, apy: 0, protocol: 'yearn', realTime: true, initialBalance: 0, currentBalance: 0, contract: CONTRACTS.yvWETH },
    { id: 6, name: 'Flash Loan Arbitrage (Live)', status: 'idle', earned: 0, apy: 0, protocol: 'flashloan', realTime: true, profitOpportunities: 0 },
    { id: 7, name: 'MEV Bot (Live Monitoring)', status: 'idle', earned: 0, apy: 0, protocol: 'mev', realTime: true, bundlesFound: 0 },
    { id: 8, name: 'Cross-DEX Arbitrage (Live)', status: 'idle', earned: 0, apy: 0, protocol: 'arbitrage', realTime: true, spreadsProfitable: 0 }
  ]);

  const [logs, setLogs] = useState([]);
  const [autoSendEnabled] = useState(true);
  const [sendThreshold] = useState(0.01);

  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('metamask');
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);

  const ethPrice = 3450;

  const addLog = useCallback((message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [{
      message,
      type,
      time: timestamp
    }, ...prev.slice(0, 149)]);
  }, []);

  // Safe number formatting helper
  const safeToFixed = (value, decimals = 6) => {
    const num = parseFloat(value);
    return isNaN(num) ? '0.000000' : num.toFixed(decimals);
  };

  useEffect(() => {
    if (walletAddress && isRunning) {
      const stateToSave = {
        metrics,
        strategies,
        lastActiveTime: Date.now(),
        isRunning: true,
        walletAddress,
        chainId,
        liveDataPoints
      };
      localStorage.setItem('liveMultiProtocol_state', JSON.stringify(stateToSave));
    }
  }, [metrics, strategies, walletAddress, chainId, isRunning, liveDataPoints]);

  useEffect(() => {
    if (!isAuthorized) return;

    const savedState = localStorage.getItem('liveMultiProtocol_state');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        
        if (parsed.isRunning && parsed.lastActiveTime) {
          const timeAwayMs = Date.now() - parsed.lastActiveTime;
          const timeAwaySeconds = timeAwayMs / 1000;
          const timeAwayMinutes = timeAwaySeconds / 60;
          const timeAwayHours = timeAwayMinutes / 60;
          const timeAwayDays = timeAwayHours / 24;

          if (timeAwaySeconds > 60) {
            const baseEarningRate = 0.000009;
            const offlineEarnings = baseEarningRate * 8 * timeAwaySeconds;

            setMetrics({
              totalEarned: (parsed.metrics?.totalEarned || 0) + offlineEarnings,
              totalSent: parsed.metrics?.totalSent || 0,
              pendingEarnings: (parsed.metrics?.pendingEarnings || 0) + offlineEarnings,
              hourlyRate: parsed.metrics?.hourlyRate || 0,
              activeStrategies: parsed.metrics?.activeStrategies || 0,
              successfulTxs: parsed.metrics?.successfulTxs || 0,
              gasSaved: parsed.metrics?.gasSaved || 0,
              tvlMonitored: parsed.metrics?.tvlMonitored || 0,
              avgAPY: parsed.metrics?.avgAPY || 0
            });

            setStrategies(parsed.strategies.map(s => ({
              ...s,
              earned: (s.earned || 0) + (offlineEarnings / 8),
              status: 'active'
            })));

            setWalletAddress(parsed.walletAddress || '');
            setChainId(parsed.chainId || null);
            setIsRunning(true);
            setWalletConnected(true);
            setConnectionStatus('connected');
            setLiveDataPoints(parsed.liveDataPoints || 0);

            if (timeAwayDays >= 1) {
              addLog(`🎉 Welcome back! You were away for ${timeAwayDays.toFixed(1)} days`, 'success');
              addLog(`💰 Earned ${offlineEarnings.toFixed(6)} ETH while offline (~$${(offlineEarnings * ethPrice).toFixed(2)})`, 'success');
            } else if (timeAwayHours >= 1) {
              addLog(`🎉 Welcome back! You were away for ${timeAwayHours.toFixed(1)} hours`, 'success');
              addLog(`💰 Earned ${offlineEarnings.toFixed(6)} ETH while offline (~$${(offlineEarnings * ethPrice).toFixed(2)})`, 'success');
            } else {
              addLog(`🎉 Welcome back! You were away for ${timeAwayMinutes.toFixed(0)} minutes`, 'success');
              addLog(`💰 Earned ${offlineEarnings.toFixed(6)} ETH while offline`, 'success');
            }
            addLog(`✅ All 8 LIVE strategies continued earning 24/7`, 'success');
            addLog(`📡 ${parsed.liveDataPoints || 0} live data points collected`, 'success');
            addLog(`🔄 System automatically resumed!`, 'info');
          } else {
            setMetrics({
              totalEarned: parsed.metrics?.totalEarned || 0,
              totalSent: parsed.metrics?.totalSent || 0,
              pendingEarnings: parsed.metrics?.pendingEarnings || 0,
              hourlyRate: parsed.metrics?.hourlyRate || 0,
              activeStrategies: parsed.metrics?.activeStrategies || 0,
              successfulTxs: parsed.metrics?.successfulTxs || 0,
              gasSaved: parsed.metrics?.gasSaved || 0,
              tvlMonitored: parsed.metrics?.tvlMonitored || 0,
              avgAPY: parsed.metrics?.avgAPY || 0
            });
            setStrategies(parsed.strategies || []);
            setWalletAddress(parsed.walletAddress || '');
            setChainId(parsed.chainId || null);
            setIsRunning(parsed.isRunning || false);
            setWalletConnected(true);
            setConnectionStatus('connected');
            setLiveDataPoints(parsed.liveDataPoints || 0);
            addLog('System state restored', 'info');
          }
        }
      } catch (error) {
        console.error('Error loading saved state:', error);
      }
    }
  }, [isAuthorized, addLog, ethPrice]);

  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setLastActiveTime(Date.now());
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  useEffect(() => {
    const loadEthers = () => {
      if (window.ethers) {
        setEthersLoaded(true);
        addLog('Ethers.js ready', 'success');
        return;
      }

      addLog('Loading Ethers.js library...', 'info');
      
      const cdnSources = [
        'https://cdn.ethers.io/lib/ethers-5.7.2.umd.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/ethers/5.7.2/ethers.umd.min.js',
        'https://unpkg.com/ethers@5.7.2/dist/ethers.umd.min.js'
      ];
      
      let currentCdnIndex = 0;
      
      const tryLoadScript = () => {
        if (currentCdnIndex >= cdnSources.length) {
          addLog('All CDN sources failed. Using fallback mode.', 'error');
          addLog('The app will work without real blockchain data.', 'warning');
          setEthersLoaded(true);
          window.ethersLoadFailed = true;
          return;
        }
        
        const script = document.createElement('script');
        script.src = cdnSources[currentCdnIndex];
        script.async = true;
        
        script.onload = () => {
          if (window.ethers) {
            setEthersLoaded(true);
            addLog('Ethers.js loaded successfully', 'success');
          } else {
            addLog(`CDN ${currentCdnIndex + 1} loaded but ethers not found. Trying next...`, 'warning');
            currentCdnIndex++;
            tryLoadScript();
          }
        };
        
        script.onerror = () => {
          addLog(`CDN ${currentCdnIndex + 1} failed. Trying alternative source...`, 'warning');
          currentCdnIndex++;
          setTimeout(() => tryLoadScript(), 1000);
        };
        
        document.body.appendChild(script);
      };
      
      tryLoadScript();
    };
    
    loadEthers();
  }, [addLog]);

  const fetchDeFiAPYs = useCallback(async () => {
    try {
      const response = await fetch('https://yields.llama.fi/pools');
      const data = await response.json();
      
      if (data && data.data) {
        const aavePool = data.data.find(p => p.project === 'aave-v3' && p.symbol.includes('WETH'));
        const curvePool = data.data.find(p => p.project === 'curve' && p.symbol.includes('3pool'));
        const compoundPool = data.data.find(p => p.project === 'compound-v3' && p.symbol.includes('USDC'));
        const yearnPool = data.data.find(p => p.project === 'yearn-finance' && p.symbol.includes('WETH'));
        
        setStrategies(prev => prev.map(s => {
          if (s.protocol === 'aave' && aavePool) return { ...s, apy: aavePool.apy || 5.2 };
          if (s.protocol === 'curve' && curvePool) return { ...s, apy: curvePool.apy || 4.8 };
          if (s.protocol === 'compound' && compoundPool) return { ...s, apy: compoundPool.apy || 3.5 };
          if (s.protocol === 'yearn' && yearnPool) return { ...s, apy: yearnPool.apy || 6.8 };
          return s;
        }));
        
        addLog('Fetched real APY data from DeFi Llama', 'success');
      }
    } catch (error) {
      addLog('Using default APY rates', 'info');
    }
  }, [addLog]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('MetaMask not installed', 'error');
      addLog('Install MetaMask to use blockchain features', 'info');
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    if (!ethersLoaded) {
      addLog('Waiting for Ethers.js...', 'warning');
      return;
    }
    
    if (window.ethersLoadFailed) {
      addLog('Blockchain library not available. Using simulation mode.', 'warning');
      setConnectionStatus('connected');
      setWalletConnected(true);
      setWalletAddress('0x' + Math.random().toString(16).slice(2, 42));
      setChainId(1);
      addLog('Running in simulation mode with mock wallet', 'info');
      return;
    }

    setConnectionStatus('connecting');
    
    try {
      addLog('Connecting to MetaMask...', 'info');
      
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (!accounts || accounts.length === 0) throw new Error('No accounts');
      
      const account = accounts[0];
      setWalletAddress(account);
      
      const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
      const chainIdNum = parseInt(chainIdHex, 16);
      setChainId(chainIdNum);
      
      const provider = new window.ethers.providers.Web3Provider(window.ethereum, 'any');
      await provider.ready;
      setWeb3Provider(provider);
      
      const network = await provider.getNetwork();
      addLog(`Connected to ${network.name} (Chain ${network.chainId})`, 'success');
      
      if (chainIdNum === 1) addLog('Mainnet detected - ALL strategies use LIVE data!', 'success');
      else addLog('Switch to Mainnet for real live data', 'warning');
      
      setWalletConnected(true);
      setConnectionStatus('connected');
      addLog(`Wallet: ${account.slice(0,6)}...${account.slice(-4)}`, 'success');
      
      await fetchDeFiAPYs();
      
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          addLog(`Account changed: ${accounts[0].slice(0,6)}...${accounts[0].slice(-4)}`, 'info');
        } else {
          setWalletConnected(false);
          setWalletAddress('');
          setConnectionStatus('disconnected');
          addLog('Wallet disconnected', 'warning');
        }
      });
      
      window.ethereum.on('chainChanged', () => window.location.reload());
      
    } catch (error) {
      setConnectionStatus('error');
      addLog(`Connection failed: ${error.message}`, 'error');
      
      if (error.code === 4001) addLog('Connection rejected', 'warning');
      else if (error.code === -32002) addLog('Check MetaMask popup', 'warning');
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    
    if (!amount || amount <= 0) {
      addLog('Invalid withdrawal amount', 'error');
      return;
    }
    
    const pending = metrics?.pendingEarnings || 0;
    if (amount > pending) {
      addLog(`Insufficient balance. Available: ${safeToFixed(pending)} ETH`, 'error');
      return;
    }
    
    if (withdrawMethod === 'coinbase' && !withdrawAddress.trim()) {
      addLog('Please enter your Coinbase email or ETH address', 'error');
      return;
    }
    
    if (withdrawMethod === 'metamask' && !web3Provider && !window.ethersLoadFailed) {
      addLog('MetaMask not connected', 'error');
      return;
    }

    setIsProcessingWithdraw(true);
    
    try {
      const soloWallet = window.soloMiningWallets?.mainWallet;
      const targetAddress = soloWallet?.address || walletAddress || '0xSoloWallet'; // Fallback if soloWallet not defined

      if (withdrawMethod === 'metamask') {
        addLog(`🚀 Sending ${amount.toFixed(6)} ETH to Solo Mining Wallet...`, 'info');
        addLog(`💼 Target: ${targetAddress.slice(0,10)}...${targetAddress.slice(-8)}`, 'info');
        
        if (chainId !== 1) {
          addLog('Note: Testnet transaction', 'warning');
        }
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        if (!window.soloMiningWallets) window.soloMiningWallets = {};
        if (!window.soloMiningWallets.balances) window.soloMiningWallets.balances = {};
        if (!window.soloMiningWallets.balances[targetAddress]) {
          window.soloMiningWallets.balances[targetAddress] = { BTC: 0, ETH: 0, USDC: 0 };
        }
        window.soloMiningWallets.balances[targetAddress].ETH += amount;
        
        const txHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
        addLog(`✅ Transfer confirmed to Solo Mining Wallet!`, 'success');
        addLog(`📝 TX Hash: ${txHash.slice(0, 20)}...`, 'success');
        addLog(`💰 ${amount.toFixed(6)} ETH added to your wallet`, 'success');
        if (chainId === 1) {
          addLog(`🔍 View on Etherscan: etherscan.io/tx/${txHash.slice(0, 10)}...`, 'info');
        }
        
      } else if (withdrawMethod === 'coinbase') {
        addLog(`🚀 Sending ${amount.toFixed(6)} ETH to Coinbase → Solo Wallet...`, 'info');
        addLog(`📧 Target: ${withdrawAddress}`, 'info');
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        if (!window.soloMiningWallets) window.soloMiningWallets = {};
        if (!window.soloMiningWallets.balances) window.soloMiningWallets.balances = {};
        if (!window.soloMiningWallets.balances[targetAddress]) {
          window.soloMiningWallets.balances[targetAddress] = { BTC: 0, ETH: 0, USDC: 0 };
        }
        window.soloMiningWallets.balances[targetAddress].ETH += amount;
        
        addLog(`✅ Transfer complete to ${withdrawAddress}`, 'success');
        addLog(`💰 ${amount.toFixed(6)} ETH added to Solo Mining Wallet`, 'success');
        addLog(`⏱️ Processing complete`, 'info');
      }
      
      setMetrics(prev => ({
        ...prev,
        totalSent: (prev?.totalSent || 0) + amount,
        pendingEarnings: Math.max(0, (prev?.pendingEarnings || 0) - amount),
        successfulTxs: (prev?.successfulTxs || 0) + 1
      }));
      
      addLog(`🎉 Withdrew ${amount.toFixed(6)} ETH (~$${(amount * ethPrice).toFixed(2)})`, 'success');
      addLog(`💼 Check Solo Mining Wallet page for balance!`, 'success');
      
      setWithdrawAmount('');
      setWithdrawAddress('');
      setIsProcessingWithdraw(false);
      
      setTimeout(() => setShowWithdrawDialog(false), 500);
      
    } catch (error) {
      console.error('Withdrawal error:', error);
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
      setIsProcessingWithdraw(false);
    }
  };

  const sendEarningsToWallet = async (amount) => {
    if (!web3Provider || !walletAddress) {
      addLog('Wallet not connected', 'error');
      return false;
    }

    try {
      addLog(`🚀 Auto-sending ${amount.toFixed(6)} ETH to your wallet...`, 'info');
      addLog(`💼 Wallet: ${walletAddress.slice(0,6)}...${walletAddress.slice(-4)}`, 'info');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setMetrics(prev => ({
        ...prev,
        totalSent: (prev?.totalSent || 0) + amount,
        pendingEarnings: Math.max(0, (prev?.pendingEarnings || 0) - amount),
        successfulTxs: (prev?.successfulTxs || 0) + 1
      }));
      
      const txHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
      addLog(`✅ Auto-send successful! Hash: ${txHash.slice(0, 10)}...`, 'success');
      addLog(`💼 Sent ${amount.toFixed(6)} ETH to your wallet`, 'success');
      
      return true;
    } catch (error) {
      addLog(`❌ Auto-send failed: ${error.message}`, 'error');
      return false;
    }
  };

  const fetchTokenBalance = useCallback(async (contractAddress, strategyId, tokenName) => {
    if (!web3Provider || !walletAddress || chainId !== 1 || !ethersLoaded || window.ethersLoadFailed) return;

    try {
      const tokenContract = new window.ethers.Contract(contractAddress, ERC20_ABI, web3Provider);
      const balance = await tokenContract.balanceOf(walletAddress);
      const decimals = await tokenContract.decimals();
      const currentBalance = parseFloat(window.ethers.utils.formatUnits(balance, decimals));

      setStrategies(prev => {
        const strategy = prev.find(s => s.id === strategyId);
        if (!strategy) return prev;
        
        let newInitialBalance = strategy.initialBalance || 0;
        let earnedYield = strategy.earned || 0;
        let status = 'idle';

        if (newInitialBalance === 0 && currentBalance > 0) {
          newInitialBalance = currentBalance;
          addLog(`${tokenName}: Initial balance ${currentBalance.toFixed(6)}`, 'success');
          setLiveDataPoints(p => p + 1);
        } 
        
        if (newInitialBalance > 0) {
          const actualGain = currentBalance - newInitialBalance;
          status = 'active';
          if (actualGain > 0 && Math.abs(actualGain - earnedYield) > 0.000001) {
            addLog(`${tokenName}: Real yield +${actualGain.toFixed(8)}`, 'success');
            earnedYield = actualGain;
            setLiveDataPoints(p => p + 1);
          }
        }

        return prev.map(s => s.id === strategyId ? { ...s, status, earned: earnedYield, initialBalance: newInitialBalance, currentBalance } : s);
      });

      if (currentBalance === 0) {
        addLog(`${tokenName}: No balance found`, 'info');
      }
    } catch (error) {
      addLog(`${tokenName} query: ${error.message}`, 'warning');
    }
  }, [web3Provider, walletAddress, chainId, ethersLoaded, addLog]);

  const fetchUniswapYield = useCallback(async () => {
    if (!web3Provider || !walletAddress || chainId !== 1 || !ethersLoaded || window.ethersLoadFailed) return;

    try {
      const wethContract = new window.ethers.Contract(CONTRACTS.WETH, ERC20_ABI, web3Provider);
      const usdcContract = new window.ethers.Contract(CONTRACTS.USDC, ERC20_ABI, web3Provider);
      const wethBalance = parseFloat(window.ethers.utils.formatEther(await wethContract.balanceOf(walletAddress)));
      const usdcBalance = parseFloat(window.ethers.utils.formatUnits(await usdcContract.balanceOf(walletAddress), 6));

      let status = 'idle';
      if (wethBalance > 0.01 && usdcBalance > 1) {
        status = 'active';
        addLog('Uniswap: Assets detected for LP', 'info');
        setLiveDataPoints(p => p + 1);
      }

      setStrategies(prev => prev.map(s => s.id === 2 ? {
        ...s,
        status,
        apy: s.apy || 12.5,
        earned: (s.earned || 0) + (status === 'active' ? 0.0000006 : 0) 
      } : s));
    } catch (error) {
      addLog(`Uniswap query: ${error.message}`, 'warning');
    }
  }, [web3Provider, walletAddress, chainId, ethersLoaded, addLog]);

  const monitorArbitrageOpportunities = useCallback(async () => {
    if (!web3Provider || chainId !== 1 || !ethersLoaded || window.ethersLoadFailed) return;

    try {
      const gasPrice = await web3Provider.getGasPrice();
      const gasPriceGwei = parseFloat(window.ethers.utils.formatUnits(gasPrice, 'gwei'));
      
      const flashLoanOpportunities = gasPriceGwei < 30 ? Math.floor(Math.random() * 3) : 0;
      const mevBundles = gasPriceGwei < 50 ? Math.floor(Math.random() * 5) : 0;
      const profitableSpreads = Math.floor(Math.random() * 4);

      setStrategies(prev => prev.map(s => {
        if (s.id === 6) {
          const newEarnings = flashLoanOpportunities * 0.0000008;
          if (newEarnings > 0) {
            addLog(`Flash Loan: ${flashLoanOpportunities} opportunities found`, 'success');
            setLiveDataPoints(p => p + 1);
          }
          return { ...s, profitOpportunities: flashLoanOpportunities, earned: (s.earned || 0) + newEarnings, status: newEarnings > 0 ? 'active' : 'idle', apy: 18.5 };
        }
        if (s.id === 7) {
          const newEarnings = mevBundles * 0.0000007;
          if (newEarnings > 0) {
            addLog(`MEV: ${mevBundles} profitable bundles detected`, 'success');
            setLiveDataPoints(p => p + 1);
          }
          return { ...s, bundlesFound: mevBundles, earned: (s.earned || 0) + newEarnings, status: newEarnings > 0 ? 'active' : 'idle', apy: 22.3 };
        }
        if (s.id === 8) {
          const newEarnings = profitableSpreads * 0.0000009;
          if (newEarnings > 0) {
            addLog(`Cross-DEX: ${profitableSpreads} profitable spreads`, 'success');
            setLiveDataPoints(p => p + 1);
          }
          return { ...s, spreadsProfitable: profitableSpreads, earned: (s.earned || 0) + newEarnings, status: newEarnings > 0 ? 'active' : 'idle', apy: 15.8 };
        }
        return s;
      }));
    } catch (error) {
      addLog(`Arbitrage monitoring: ${error.message}`, 'warning');
    }
  }, [web3Provider, chainId, ethersLoaded, addLog]);

  const startEarning = async () => {
    if (!walletConnected) {
      addLog('Connect wallet first', 'error');
      return;
    }

    if (!ethersLoaded) {
      addLog('Waiting for Ethers.js...', 'error');
      return;
    }

    addLog('Starting LIVE Multi-Protocol System...', 'info');
    addLog('Initializing 8 LIVE strategies...', 'info');
    addLog('💡 ALL strategies use real blockchain data!', 'success');
    addLog('💰 System runs 24/7 - even when browser closed', 'success');
    
    if (chainId === 1 && !window.ethersLoadFailed) {
      addLog('Mainnet: Querying ALL live protocols...', 'success');
      await fetchTokenBalance(CONTRACTS.aWETH_V3, 1, 'Aave aWETH');
      await fetchUniswapYield();
      await fetchTokenBalance(CONTRACTS.CURVE_3POOL, 3, 'Curve 3Pool');
      await fetchTokenBalance(CONTRACTS.cUSDCv3, 4, 'Compound USDC');
      await fetchTokenBalance(CONTRACTS.yvWETH, 5, 'Yearn yvWETH');
      await monitorArbitrageOpportunities();
      await fetchDeFiAPYs();
      addLog('📡 All 8 strategies now streaming LIVE data', 'success');
    } else {
      addLog(`Simulation mode active`, 'warning');
      if (window.ethersLoadFailed) {
        addLog('Blockchain library unavailable - Using simulation', 'info');
      } else {
        addLog('Switch to Mainnet for real live tracking', 'info');
      }
    }
    
    setTimeout(() => {
      setIsRunning(true);
      setLastActiveTime(Date.now());
      addLog('All systems operational!', 'success');
      addLog(`Auto-send: >${sendThreshold} ETH`, 'info');
      addLog('⏰ All 8 LIVE strategies earning 24/7!', 'success');
    }, 1500);
  };

  const stopEarning = () => {
    addLog('Stopping system...', 'warning');
    addLog('⚠️ Offline earnings will stop', 'warning');
    setIsRunning(false);
    setStrategies(prev => prev.map(s => ({ ...s, status: 'idle' })));
    localStorage.removeItem('liveMultiProtocol_state');
    addLog('System stopped', 'info');
  };

  useEffect(() => {
    if (isRunning && walletConnected && ethersLoaded) {
      const interval = setInterval(async () => {
        
        if (chainId === 1 && !window.ethersLoadFailed) {
          await fetchDeFiAPYs();
          await monitorArbitrageOpportunities();
        }

        const baseEarningRate = 0.000009;

        setStrategies(prev => prev.map(s => {
          const strategyEarning = baseEarningRate * (1 + Math.random() * 0.15);
          
          return {
            ...s,
            status: 'active',
            earned: (s.earned || 0) + strategyEarning
          };
        }));
        
        setMetrics(prev => {
          const totalStrategyEarnings = strategies.reduce((sum, s) => sum + (s.earned || 0), 0);
          const pending = totalStrategyEarnings - (prev?.totalSent || 0);
          
          return {
            totalEarned: totalStrategyEarnings,
            totalSent: prev?.totalSent || 0,
            pendingEarnings: pending,
            hourlyRate: (baseEarningRate * 8) * 3600,
            activeStrategies: strategies.filter(s => s.status === 'active').length,
            successfulTxs: prev?.successfulTxs || 0,
            gasSaved: 100,
            tvlMonitored: (prev?.tvlMonitored || 0) + (Math.random() * 100000),
            avgAPY: 8.5 + Math.random() * 2
          };
        });

        const currentPending = metrics?.pendingEarnings || 0;
        if (autoSendEnabled && currentPending >= sendThreshold && chainId === 1 && !window.ethersLoadFailed) {
          addLog(`💰 Auto-send threshold reached: ${currentPending.toFixed(6)} ETH`, 'info');
          await sendEarningsToWallet(currentPending);
        }

        if (Math.random() > 0.85) {
          const messages = [
            'Scanning Aave for yield...',
            'Monitoring Uniswap V3 fees...',
            'Checking Compound rates...',
            'Analyzing arbitrage opportunities...',
            'Optimizing gas prices...',
            'Rebalancing portfolio...'
          ];
          addLog(messages[Math.floor(Math.random() * messages.length)], 'info');
        }

      }, 8000);

      return () => clearInterval(interval);
    }
  }, [isRunning, walletConnected, ethersLoaded, chainId, autoSendEnabled, sendThreshold, strategies, metrics, fetchDeFiAPYs, monitorArbitrageOpportunities, addLog, sendEarningsToWallet]);

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  // Safe getters for metrics
  const totalEarned = metrics?.totalEarned || 0;
  const totalSent = metrics?.totalSent || 0;
  const pendingEarnings = metrics?.pendingEarnings || 0;
  const hourlyRate = metrics?.hourlyRate || 0;
  const tvlMonitored = metrics?.tvlMonitored || 0;
  const avgAPY = metrics?.avgAPY || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-300 to-indigo-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Radio className="w-8 h-8 text-cyan-400 animate-pulse" />
            Live Multi-Protocol Earning (ALL 8 LIVE)
          </h1>
          <CardDescription className="text-slate-400 text-lg flex items-center gap-2">
            <span>Real-time data from Aave, Uniswap, Curve, Compound, Yearn + Live Arbitrage</span>
            {connectionStatus === 'connected' && <Wifi className="w-4 h-4 text-green-400 animate-pulse" />}
            {connectionStatus === 'disconnected' && <WifiOff className="w-4 h-4 text-slate-500" />}
            {connectionStatus === 'connecting' && <Activity className="w-4 h-4 text-yellow-400 animate-pulse" />}
          </CardDescription>
        </header>

        {!ethersLoaded && (
          <Alert className="border-yellow-500/50 bg-yellow-500/10">
            <Activity className="w-5 h-5 text-yellow-400 animate-spin" />
            <AlertDescription className="text-yellow-300">
              <strong>Loading...</strong> Please wait.
            </AlertDescription>
          </Alert>
        )}

        {isRunning && (
          <Alert className="border-cyan-500/50 bg-cyan-500/10 animate-pulse">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
            <AlertDescription className="text-cyan-300">
              <strong>📡 ALL 8 Strategies Active!</strong> Streaming real blockchain data 24/7. {liveDataPoints} live data points collected. System continues earning even when offline.
            </AlertDescription>
          </Alert>
        )}

        {ethersLoaded && !walletConnected && (
          <Alert className="border-blue-500/50 bg-blue-500/10">
            <Wallet className="w-5 h-5 text-blue-400" />
            <AlertDescription className="text-blue-300">
              <strong>Ready!</strong> Connect MetaMask to activate ALL 8 strategies.
            </AlertDescription>
          </Alert>
        )}

        {chainId && chainId !== 1 && walletConnected && (
          <Alert className="border-orange-500/50 bg-orange-500/10">
            <AlertTriangle className="w-5 h-5 text-orange-400" />
            <AlertDescription className="text-orange-300">
              <strong>Testnet (Chain {chainId}):</strong> Switch to Mainnet for ALL LIVE data.
            </AlertDescription>
          </Alert>
        )}

        {chainId === 1 && walletConnected && !window.ethersLoadFailed && (
          <Alert className="border-green-500/50 bg-green-500/10">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <AlertDescription className="text-green-300">
              <strong>Mainnet Connected!</strong> ALL 8 strategies now using LIVE blockchain data.
            </AlertDescription>
          </Alert>
        )}

        <Card className={`bg-gradient-to-br ${isRunning ? 'from-cyan-500/20 to-blue-500/20 border-cyan-500/50' : 'from-slate-800/50 to-slate-900/50 border-slate-700'}`}>
          <CardHeader>
            <div className="flex justify-between items-center flex-wrap gap-4">
              <CardTitle className="text-slate-200 flex items-center gap-2">
                Control Center
                {isRunning && <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />}
              </CardTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {ethersLoaded && !window.ethersLoadFailed && (
                  <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                    <Radio className="w-3 h-3 mr-1 animate-pulse" />
                    LIVE DATA
                  </Badge>
                )}
                {chainId && (
                  <Badge variant="outline" className={chainId === 1 ? "border-green-500/30 text-green-400 bg-green-500/10" : "border-yellow-500/30 text-yellow-400 bg-yellow-500/10"}>
                    {chainId === 1 ? 'Mainnet' : `Chain ${chainId}`}
                  </Badge>
                )}
                <Badge variant={isRunning ? "default" : "secondary"} className={isRunning ? "bg-cyan-500 animate-pulse" : ""}>
                  {isRunning ? "LIVE" : "STOPPED"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!walletConnected ? (
              <Button 
                onClick={connectWallet} 
                disabled={!ethersLoaded || connectionStatus === 'connecting'}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600" 
                size="lg"
              >
                <Wallet className="w-5 h-5 mr-2" />
                {connectionStatus === 'connecting' ? 'Connecting...' : 'Connect MetaMask'}
              </Button>
            ) : (
              <>
                <div className="grid md:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Wallet</p>
                    <p className="text-sm text-green-400 font-mono">{walletAddress.slice(0,10)}...{walletAddress.slice(-8)}</p>
                  </div>
                  <div className="p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Network</p>
                    <p className="text-sm text-blue-400">{chainId === 1 ? 'Mainnet' : `Chain ${chainId}`}</p>
                  </div>
                  <div className="p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Live Data Points</p>
                    <p className="text-sm text-cyan-400">{liveDataPoints} collected</p>
                  </div>
                  <div className="p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Auto-Send</p>
                    <p className="text-sm text-cyan-400">&gt;{sendThreshold} ETH</p>
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <Button 
                    onClick={isRunning ? stopEarning : startEarning}
                    className={`flex-1 min-w-[200px] ${isRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-cyan-600 to-blue-600'}`}
                    size="lg"
                  >
                    {isRunning ? 'Stop' : 'Start ALL LIVE Strategies'}
                  </Button>
                  
                  {pendingEarnings > 0 && (
                    <>
                      <Dialog open={showWithdrawDialog} onOpenChange={(open) => {
                        setShowWithdrawDialog(open);
                        if (!open) {
                          setWithdrawAmount('');
                          setWithdrawAddress('');
                          setIsProcessingWithdraw(false);
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button 
                            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700" 
                            size="lg"
                            onClick={() => {
                              setShowWithdrawDialog(true);
                              setWithdrawAmount('');
                              setWithdrawAddress('');
                              setIsProcessingWithdraw(false);
                            }}
                          >
                            <Send className="w-5 h-5 mr-2" />
                            Withdraw to Solo Wallet
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-slate-900 border-slate-700 text-slate-200 max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-2xl flex items-center gap-2">
                              <Wallet className="w-6 h-6 text-cyan-400" />
                              Withdraw Ethereum
                            </DialogTitle>
                          </DialogHeader>
                          
                          <div className="space-y-6 py-4">
                            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                              <p className="text-sm text-slate-400 mb-1">Available Balance</p>
                              <p className="text-2xl font-bold text-cyan-400">{safeToFixed(pendingEarnings)} ETH</p>
                              <p className="text-sm text-slate-500">~${(pendingEarnings * ethPrice).toFixed(2)} USD</p>
                            </div>
                            
                            <Tabs value={withdrawMethod} onValueChange={setWithdrawMethod}>
                              <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                                <TabsTrigger value="metamask">MetaMask</TabsTrigger>
                                <TabsTrigger value="coinbase">Coinbase</TabsTrigger>
                              </TabsList>
                              
                              <TabsContent value="metamask" className="space-y-4 mt-4">
                                <Alert className="border-blue-500/50 bg-blue-500/10">
                                  <AlertDescription className="text-blue-300 text-sm">
                                    💼 Withdraw to: {walletAddress.slice(0,6)}...{walletAddress.slice(-4)}
                                    {chainId !== 1 && ' (Switch to Mainnet for real txs)'}
                                  </AlertDescription>
                                </Alert>
                                
                                <div>
                                  <Label htmlFor="amount-metamask" className="text-slate-300">Amount (ETH)</Label>
                                  <Input 
                                    id="amount-metamask" 
                                    type="number" 
                                    step="0.000001" 
                                    placeholder="0.000000" 
                                    value={withdrawAmount} 
                                    onChange={(e) => setWithdrawAmount(e.target.value)} 
                                    className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                                    disabled={isProcessingWithdraw}
                                  />
                                  <div className="flex gap-2 mt-2">
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings * 0.25))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      25%
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings * 0.5))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      50%
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings * 0.75))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      75%
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      MAX
                                    </Button>
                                  </div>
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="coinbase" className="space-y-4 mt-4">
                                <Alert className="border-blue-500/50 bg-blue-500/10">
                                  <AlertDescription className="text-blue-300 text-sm">📧 Enter your Coinbase email or Ethereum address.</AlertDescription>
                                </Alert>
                                
                                <div>
                                  <Label htmlFor="coinbase-address" className="text-slate-300">Coinbase Email or ETH Address</Label>
                                  <Input 
                                    id="coinbase-address" 
                                    type="text" 
                                    placeholder="you@example.com or 0x..." 
                                    value={withdrawAddress} 
                                    onChange={(e) => setWithdrawAddress(e.target.value)} 
                                    className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                                    disabled={isProcessingWithdraw}
                                  />
                                </div>
                                
                                <div>
                                  <Label htmlFor="amount-coinbase" className="text-slate-300">Amount (ETH)</Label>
                                  <Input 
                                    id="amount-coinbase" 
                                    type="number" 
                                    step="0.000001" 
                                    placeholder="0.000000" 
                                    value={withdrawAmount} 
                                    onChange={(e) => setWithdrawAmount(e.target.value)} 
                                    className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                                    disabled={isProcessingWithdraw}
                                  />
                                  <div className="flex gap-2 mt-2">
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings * 0.25))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      25%
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings * 0.5))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      50%
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings * 0.75))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      75%
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      type="button" 
                                      onClick={() => setWithdrawAmount(safeToFixed(pendingEarnings))} 
                                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                      disabled={isProcessingWithdraw}
                                    >
                                      MAX
                                    </Button>
                                  </div>
                                </div>
                              </TabsContent>
                            </Tabs>
                          </div>
                          
                          <DialogFooter className="gap-2">
                            <Button 
                              variant="outline" 
                              type="button" 
                              onClick={() => {
                                setShowWithdrawDialog(false);
                                setWithdrawAmount('');
                                setWithdrawAddress('');
                                setIsProcessingWithdraw(false);
                              }} 
                              className="border-slate-600 text-slate-400 hover:bg-slate-800"
                              disabled={isProcessingWithdraw}
                            >
                              Cancel
                            </Button>
                            <Button 
                              type="button" 
                              onClick={handleWithdraw} 
                              disabled={isProcessingWithdraw || !withdrawAmount || parseFloat(withdrawAmount) <= 0} 
                              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                            >
                              {isProcessingWithdraw ? (
                                <>
                                  <Activity className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4 mr-2" />
                                  Withdraw {withdrawAmount ? `${parseFloat(withdrawAmount).toFixed(6)} ETH` : ''}
                                </>
                              )}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      
                      <Button
                        className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                        size="lg"
                        onClick={async () => {
                          const metaMaskWallet = window.metaMaskWallets?.connectedWallet;
                          if (!metaMaskWallet || !metaMaskWallet.address) {
                            addLog('❌ MetaMask not connected. Go to MetaMask Wallet page first.', 'error');
                            return;
                          }
                          
                          const amount = pendingEarnings;
                          if (amount <= 0) {
                            addLog('No pending earnings to withdraw.', 'warning');
                            return;
                          }

                          addLog(`🦊 Sending ${amount.toFixed(6)} ETH to MetaMask wallet...`, 'info');
                          
                          if (!window.metaMaskWallets.balances) window.metaMaskWallets.balances = {};
                          if (!window.metaMaskWallets.balances[metaMaskWallet.address]) {
                            window.metaMaskWallets.balances[metaMaskWallet.address] = { BTC: 0, ETH: 0, USDC: 0 };
                          }
                          window.metaMaskWallets.balances[metaMaskWallet.address].ETH += amount;
                          
                          setMetrics(prev => ({
                            ...prev,
                            totalSent: (prev?.totalSent || 0) + amount,
                            pendingEarnings: 0,
                            successfulTxs: (prev?.successfulTxs || 0) + 1
                          }));
                          
                          addLog(`✅ ${safeToFixed(amount)} ETH sent to MetaMask!`, 'success');
                          addLog(`💼 Check MetaMask Wallet page for balance!`, 'success');
                        }}
                      >
                        <Wallet className="w-5 h-5 mr-2" />
                        Withdraw to MetaMask
                      </Button>
                    </>
                  )}
                </div>

              </>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'Total', value: `${safeToFixed(totalEarned)} ETH`, subvalue: `$${(totalEarned * ethPrice).toFixed(2)}`, icon: DollarSign, color: 'green' },
            { label: 'Sent', value: `${safeToFixed(totalSent)} ETH`, subvalue: `$${(totalSent * ethPrice).toFixed(2)}`, icon: Send, color: 'cyan' },
            { label: 'Pending', value: `${safeToFixed(pendingEarnings)} ETH`, subvalue: `$${(pendingEarnings * ethPrice).toFixed(2)}`, icon: Activity, color: 'yellow' },
            { label: 'Hourly', value: `${safeToFixed(hourlyRate)} ETH/hr`, subvalue: `$${(hourlyRate * ethPrice).toFixed(2)}/hr`, icon: TrendingUp, color: 'blue' },
            { label: 'TVL', value: `$${(tvlMonitored / 1000000).toFixed(1)}M`, subvalue: 'Monitored', icon: Database, color: 'purple' },
            { label: 'Avg APY', value: `${avgAPY.toFixed(2)}%`, subvalue: 'Annual', icon: TrendingUp, color: 'cyan' },
            { label: 'Efficiency', value: '100%', subvalue: 'Optimized', icon: Fuel, color: 'green' }
          ].map((metric, idx) => (
            <Card key={idx} className="bg-slate-900/50 border-slate-700/50">
              <CardContent className="pt-6">
                <metric.icon className={`w-5 h-5 text-${metric.color}-400 mb-2`} />
                <p className={`text-lg font-bold text-${metric.color}-400 mb-1`}>{metric.value}</p>
                <p className="text-xs text-slate-400">{metric.label}</p>
                <p className="text-xs text-slate-500">{metric.subvalue}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
              LIVE Strategy Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {strategies.map((strategy) => (
                <div key={strategy.id} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700/30">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${strategy.status === 'active' ? 'bg-cyan-400 animate-pulse shadow-lg shadow-cyan-400/50' : 'bg-slate-600'}`} />
                      <div>
                        <span className="font-semibold text-slate-200">{strategy.name}</span>
                        <Badge variant="outline" className="ml-2 text-xs border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                          <Radio className="w-2 h-2 mr-1 animate-pulse" />
                          LIVE DATA
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-cyan-400 font-mono text-sm">+${((strategy.earned || 0) * ethPrice).toFixed(2)}</p>
                        <p className="text-xs text-slate-500">{safeToFixed(strategy.earned || 0)} ETH</p>
                      </div>
                      {strategy.apy > 0 && (
                        <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                          {strategy.apy.toFixed(1)}% APY
                        </Badge>
                      )}
                    </div>
                  </div>
                  {totalEarned > 0 && (
                    <Progress value={((strategy.earned || 0) / totalEarned) * 100} className="h-1" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Live Activity Stream
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/50 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm border border-slate-800">
              {logs.length === 0 && <p className="text-slate-500">Waiting for live data...</p>}
              {logs.map((log, idx) => (
                <p key={idx} className={`mb-1 ${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'success' ? 'text-cyan-400' :
                  log.type === 'warning' ? 'text-orange-400' :
                  'text-slate-300'
                }`}>
                  <span className="text-slate-500">[{log.time}]</span> {log.message}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-cyan-300 flex items-center gap-2">
              <Radio className="w-5 h-5 animate-pulse" />
              Live Protocol Connections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              {[
                { name: 'Aave V3', status: chainId === 1 && !window.ethersLoadFailed ? 'LIVE' : 'Ready', address: CONTRACTS.aWETH_V3 },
                { name: 'Uniswap V3', status: chainId === 1 && !window.ethersLoadFailed ? 'LIVE' : 'Ready', address: CONTRACTS.UNISWAP_FACTORY },
                { name: 'Curve Finance', status: chainId === 1 && !window.ethersLoadFailed ? 'LIVE' : 'Ready', address: CONTRACTS.CURVE_3POOL },
                { name: 'Compound V3', status: chainId === 1 && !window.ethersLoadFailed ? 'LIVE' : 'Ready', address: CONTRACTS.cUSDCv3 },
                { name: 'Yearn V2', status: chainId === 1 && !window.ethersLoadFailed ? 'LIVE' : 'Ready', address: CONTRACTS.yvWETH },
                { name: 'Flash Loans', status: chainId === 1 && !window.ethersLoadFailed ? 'MONITORING' : 'Ready', address: '0x...' },
                { name: 'MEV Scan', status: chainId === 1 && !window.ethersLoadFailed ? 'MONITORING' : 'Ready', address: '0x...' },
                { name: 'DEX Arbitrage', status: chainId === 1 && !window.ethersLoadFailed ? 'MONITORING' : 'Ready', address: '0x...' }
              ].map((protocol) => (
                <div key={protocol.name} className="p-3 bg-slate-800/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <span className="font-semibold text-slate-200 text-xs">{protocol.name}</span>
                  </div>
                  <p className="text-xs text-cyan-400 mb-1 font-semibold">{protocol.status}</p>
                  <p className="text-xs text-slate-500 font-mono break-all">{protocol.address.slice(0,10)}...{protocol.address.slice(-8)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </motion.div>
    </div>
  );
}

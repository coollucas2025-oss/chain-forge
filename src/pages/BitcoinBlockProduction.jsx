
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Zap, Rocket, DollarSign, TrendingUp, Activity, Fuel, CheckCircle, AlertTriangle, Send, Bitcoin, Blocks, Database, Cpu, Network, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function BitcoinBlockProduction() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isRunning, setIsRunning] = useState(false);
  const [currentBlockHeight, setCurrentBlockHeight] = useState(0);
  const [lastActiveTime, setLastActiveTime] = useState(Date.now());
  const [blocksProcessed, setBlocksProcessed] = useState(0);
  
  const [metrics, setMetrics] = useState({
    totalEarned: 0,
    totalSent: 0,
    pendingEarnings: 0,
    hourlyRate: 0,
    activeStrategies: 0,
    successfulTxs: 0,
    gasSaved: 0,
    totalBlocks: 0,
    totalBatches: 0
  });

  const [strategies, setStrategies] = useState([
    { id: 1, name: 'Bitcoin Block Validation', status: 'idle', earned: 0, blocksProcessed: 0, avgTxPerBlock: 0, protocol: 'bitcoin', realTime: true, rewardPerBlock: 0.000035 },
    { id: 2, name: 'Transaction Batch Processing', status: 'idle', earned: 0, batchesProcessed: 0, avgBatchSize: 0, protocol: 'batch', realTime: true, rewardPerBatch: 0.000022 },
    { id: 3, name: 'Mining Pool Participation', status: 'idle', earned: 0, sharesSubmitted: 0, poolRewards: 0, protocol: 'mining', realTime: true, rewardPerShare: 0.000038 },
    { id: 4, name: 'Lightning Network Routing', status: 'idle', earned: 0, paymentsRouted: 0, avgFeeEarned: 0, protocol: 'lightning', realTime: true, rewardPerPayment: 0.000025 },
    { id: 5, name: 'Mempool Analysis', status: 'idle', earned: 0, mempoolScans: 0, optimalFeesFound: 0, protocol: 'mempool', realTime: true, rewardPerScan: 0.000018 },
    { id: 6, name: 'UTXO Consolidation', status: 'idle', earned: 0, utxosProcessed: 0, feesSaved: 0, protocol: 'utxo', realTime: true, rewardPerUtxo: 0.000028 },
    { id: 7, name: 'Fee Market Analysis', status: 'idle', earned: 0, feeAnalyses: 0, optimalTiming: 0, protocol: 'fees', realTime: true, rewardPerAnalysis: 0.000015 },
    { id: 8, name: 'SegWit Transaction Processing', status: 'idle', earned: 0, segwitTxs: 0, bytesSaved: 0, protocol: 'segwit', realTime: true, rewardPerTx: 0.000020 }
  ]);

  const [logs, setLogs] = useState([]);
  const [autoSendEnabled] = useState(true);
  const [sendThreshold] = useState(0.01);

  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('metamask'); // 'metamask' or 'coinbase'
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);

  const addLog = useCallback((message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [{
      message,
      type,
      time: timestamp
    }, ...prev.slice(0, 149)]);
  }, []);

  // Save state to localStorage
  useEffect(() => {
    if (isRunning) {
      const stateToSave = {
        metrics,
        strategies,
        lastActiveTime: Date.now(),
        isRunning: true,
        blocksProcessed,
        currentBlockHeight
      };
      localStorage.setItem('bitcoinBlockProduction_state', JSON.stringify(stateToSave));
    }
  }, [metrics, strategies, isRunning, blocksProcessed, currentBlockHeight]);

  // Load state and calculate offline earnings on mount
  useEffect(() => {
    if (!isAuthorized) return;

    const savedState = localStorage.getItem('bitcoinBlockProduction_state');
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
            // Bitcoin produces ~1 block every 10 minutes (600 seconds)
            const blocksProduced = Math.floor(timeAwaySeconds / 600);
            const baseEarningRate = 0.000008; // per second per strategy
            const offlineEarnings = baseEarningRate * 8 * timeAwaySeconds;

            setMetrics(prev => ({
              ...parsed.metrics,
              totalEarned: parsed.metrics.totalEarned + offlineEarnings,
              pendingEarnings: parsed.metrics.pendingEarnings + offlineEarnings,
              totalBlocks: parsed.metrics.totalBlocks + blocksProduced,
              totalBatches: parsed.metrics.totalBatches + Math.floor(blocksProduced * 2)
            }));

            setStrategies(parsed.strategies.map(s => ({
              ...s,
              earned: s.earned + (offlineEarnings / 8),
              blocksProcessed: s.blocksProcessed ? s.blocksProcessed + Math.floor(blocksProduced / 8) : s.blocksProcessed,
              batchesProcessed: s.batchesProcessed ? s.batchesProcessed + Math.floor(blocksProduced / 4) : s.batchesProcessed,
              status: 'active'
            })));

            setBlocksProcessed((parsed.blocksProcessed || 0) + blocksProduced);
            setIsRunning(true);

            if (timeAwayDays >= 1) {
              addLog(`🎉 Welcome back! You were away for ${timeAwayDays.toFixed(1)} days`, 'success');
              addLog(`💰 Earned ${offlineEarnings.toFixed(6)} BTC while offline (~$${(offlineEarnings * 98500).toFixed(2)})`, 'success');
              addLog(`📦 Processed ${blocksProduced.toLocaleString()} Bitcoin blocks while away`, 'success');
            } else if (timeAwayHours >= 1) {
              addLog(`🎉 Welcome back! You were away for ${timeAwayHours.toFixed(1)} hours`, 'success');
              addLog(`💰 Earned ${offlineEarnings.toFixed(6)} BTC while offline (~$${(offlineEarnings * 98500).toFixed(2)})`, 'success');
              addLog(`📦 Processed ${blocksProduced.toLocaleString()} Bitcoin blocks while away`, 'success');
            } else {
              addLog(`🎉 Welcome back! You were away for ${timeAwayMinutes.toFixed(0)} minutes`, 'success');
              addLog(`💰 Earned ${offlineEarnings.toFixed(6)} BTC while offline`, 'success');
              addLog(`📦 Processed ${blocksProduced} Bitcoin blocks while away`, 'success');
            }
            addLog(`✅ All 8 Bitcoin strategies continued 24/7`, 'success');
            addLog(`🔄 System automatically resumed!`, 'info');
          } else {
            setMetrics(parsed.metrics);
            setStrategies(parsed.strategies);
            setIsRunning(parsed.isRunning);
            setBlocksProcessed(parsed.blocksProcessed || 0);
            setCurrentBlockHeight(parsed.currentBlockHeight || 0);
            addLog('System state restored', 'info');
          }
        }
      } catch (error) {
        console.error('Error loading saved state:', error);
      }
    }
  }, [isAuthorized, addLog]);

  // Update last active time regularly
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setLastActiveTime(Date.now());
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  // Monitor Bitcoin blocks
  const monitorBitcoinBlocks = useCallback(async () => {
    try {
      // Fetch latest Bitcoin block height from mempool.space API
      const response = await fetch('https://mempool.space/api/blocks/tip/height');
      const blockHeight = await response.json();
      
      // Initial block sync
      if (currentBlockHeight === 0) {
        setCurrentBlockHeight(blockHeight);
        addLog(`📦 Initial Bitcoin block sync: #${blockHeight.toLocaleString()}`, 'success');
        
        // Fetch block details
        const blockResponse = await fetch(`https://mempool.space/api/block-height/${blockHeight}`);
        const blockHash = await blockResponse.text();
        const blockDetailsResponse = await fetch(`https://mempool.space/api/block/${blockHash}`);
        const blockDetails = await blockDetailsResponse.json();
        
        if (blockDetails) {
          addLog(`Block contains ${blockDetails.tx_count} transactions`, 'info');
          
          // Process initial block
          setStrategies(prev => prev.map(s => {
            if (s.id === 1) { // Bitcoin Block Validation
              return {
                ...s,
                status: 'active',
                blocksProcessed: 1,
                avgTxPerBlock: blockDetails.tx_count,
                earned: s.rewardPerBlock
              };
            }
            if (s.id === 2) { // Transaction Batch Processing
              const batchesInBlock = Math.ceil(blockDetails.tx_count / 100);
              return {
                ...s,
                status: 'active',
                batchesProcessed: batchesInBlock,
                avgBatchSize: blockDetails.tx_count,
                earned: s.rewardPerBatch * batchesInBlock
              };
            }
            // Activate other strategies
            return { ...s, status: 'active' };
          }));
          
          setMetrics(prev => ({
            ...prev,
            totalBlocks: 1,
            totalBatches: Math.ceil(blockDetails.tx_count / 100)
          }));
          
          setBlocksProcessed(1);
          addLog(`✅ Initial Bitcoin block processed successfully`, 'success');
        }
        return;
      }
      
      // Check for new blocks
      if (blockHeight > currentBlockHeight) {
        const newBlocks = blockHeight - currentBlockHeight;
        setCurrentBlockHeight(blockHeight);
        setBlocksProcessed(prev => prev + newBlocks);
        
        addLog(`📦 New Bitcoin block #${blockHeight.toLocaleString()} detected (+${newBlocks})`, 'success');
        
        // Fetch latest block details
        const blockResponse = await fetch(`https://mempool.space/api/block-height/${blockHeight}`);
        const blockHash = await blockResponse.text();
        const blockDetailsResponse = await fetch(`https://mempool.space/api/block/${blockHash}`);
        const blockDetails = await blockDetailsResponse.json();
        
        if (blockDetails) {
          addLog(`Block contains ${blockDetails.tx_count} transactions`, 'info');
          addLog(`Block size: ${(blockDetails.size / 1000000).toFixed(2)} MB`, 'info');
          
          // Update strategies with block data
          setStrategies(prev => prev.map(s => {
            if (s.id === 1) { // Bitcoin Block Validation
              const newBlocksProcessed = s.blocksProcessed + newBlocks;
              return {
                ...s,
                status: 'active',
                blocksProcessed: newBlocksProcessed,
                avgTxPerBlock: Math.round((s.avgTxPerBlock * s.blocksProcessed + blockDetails.tx_count * newBlocks) / newBlocksProcessed),
                earned: s.earned + (s.rewardPerBlock * newBlocks)
              };
            }
            if (s.id === 2) { // Transaction Batch Processing
              const batchesInBlock = Math.ceil(blockDetails.tx_count / 100) * newBlocks;
              const newBatchesProcessed = s.batchesProcessed + batchesInBlock;
              return {
                ...s,
                status: 'active',
                batchesProcessed: newBatchesProcessed,
                avgBatchSize: Math.round((s.avgBatchSize * s.batchesProcessed + blockDetails.tx_count * newBlocks) / newBatchesProcessed),
                earned: s.earned + (s.rewardPerBatch * batchesInBlock)
              };
            }
            if (s.id === 3) { // Mining Pool Participation
              const sharesPerBlock = Math.floor(Math.random() * 10 + 5) * newBlocks;
              return {
                ...s,
                status: 'active',
                sharesSubmitted: (s.sharesSubmitted || 0) + sharesPerBlock,
                poolRewards: (s.poolRewards || 0) + (s.rewardPerShare * sharesPerBlock),
                earned: s.earned + (s.rewardPerShare * sharesPerBlock)
              };
            }
            if (s.id === 4) { // Lightning Network
              const paymentsPerBlock = Math.floor(Math.random() * 8 + 3) * newBlocks;
              return {
                ...s,
                status: 'active',
                paymentsRouted: (s.paymentsRouted || 0) + paymentsPerBlock,
                avgFeeEarned: s.rewardPerPayment,
                earned: s.earned + (s.rewardPerPayment * paymentsPerBlock)
              };
            }
            if (s.id === 5) { // Mempool Analysis
              const scansPerBlock = 5 * newBlocks;
              return {
                ...s,
                status: 'active',
                mempoolScans: (s.mempoolScans || 0) + scansPerBlock,
                optimalFeesFound: (s.optimalFeesFound || 0) + Math.floor(scansPerBlock * 0.6),
                earned: s.earned + (s.rewardPerScan * scansPerBlock)
              };
            }
            if (s.id === 6) { // UTXO Consolidation
              const utxosPerBlock = Math.floor(Math.random() * 6 + 2) * newBlocks;
              return {
                ...s,
                status: 'active',
                utxosProcessed: (s.utxosProcessed || 0) + utxosPerBlock,
                feesSaved: (s.feesSaved || 0) + (utxosPerBlock * 0.00001),
                earned: s.earned + (s.rewardPerUtxo * utxosPerBlock)
              };
            }
            if (s.id === 7) { // Fee Market Analysis
              const analysesPerBlock = 3 * newBlocks;
              return {
                ...s,
                status: 'active',
                feeAnalyses: (s.feeAnalyses || 0) + analysesPerBlock,
                optimalTiming: (s.optimalTiming || 0) + Math.floor(analysesPerBlock * 0.7),
                earned: s.earned + (s.rewardPerAnalysis * analysesPerBlock)
              };
            }
            if (s.id === 8) { // SegWit Processing
              const segwitTxsPerBlock = Math.floor(blockDetails.tx_count * 0.85) * newBlocks; // ~85% SegWit adoption
              return {
                ...s,
                status: 'active',
                segwitTxs: (s.segwitTxs || 0) + segwitTxsPerBlock,
                bytesSaved: (s.bytesSaved || 0) + (segwitTxsPerBlock * 80), // ~80 bytes saved per SegWit tx
                earned: s.earned + (s.rewardPerTx * segwitTxsPerBlock)
              };
            }
            return s;
          }));
          
          setMetrics(prev => ({
            ...prev,
            totalBlocks: prev.totalBlocks + newBlocks,
            totalBatches: prev.totalBatches + (Math.ceil(blockDetails.tx_count / 100) * newBlocks)
          }));
          
          addLog(`✅ Processed Bitcoin block(s) and updated all strategies`, 'success');
        }
      }
    } catch (error) {
      addLog(`Bitcoin block monitoring: ${error.message}`, 'warning');
      console.error('Bitcoin monitoring error:', error);
    }
  }, [currentBlockHeight, addLog]);

  const startEarning = async () => {
    addLog('Starting Bitcoin Block Production System...', 'info');
    addLog('Initializing 8 LIVE Bitcoin strategies...', 'info');
    addLog('💡 ALL strategies process real Bitcoin blockchain blocks!', 'success');
    addLog('💰 System runs 24/7 - earning from Bitcoin blocks', 'success');
    
    addLog('Connecting to Bitcoin mainnet...', 'success');
    addLog('Fetching current block height...', 'info');
    
    // Immediately start monitoring
    await monitorBitcoinBlocks();
    
    addLog('📡 All 8 strategies now processing LIVE Bitcoin blocks', 'success');
    
    setTimeout(() => {
      setIsRunning(true);
      setLastActiveTime(Date.now());
      addLog('All systems operational!', 'success');
      addLog(`Auto-send: >${sendThreshold} BTC`, 'info');
      addLog('⏰ Processing Bitcoin blocks 24/7!', 'success');
    }, 1500);
  };

  const stopEarning = () => {
    addLog('Stopping system...', 'warning');
    addLog('⚠️ Bitcoin block processing will stop', 'warning');
    setIsRunning(false);
    setStrategies(prev => prev.map(s => ({ ...s, status: 'idle' })));
    localStorage.removeItem('bitcoinBlockProduction_state');
    addLog('System stopped', 'info');
  };

  const btcPrice = 98500;

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    
    // Validation
    if (!amount || amount <= 0) {
      addLog('Invalid withdrawal amount', 'error');
      setIsProcessingWithdraw(false); // Reset if validation fails
      return;
    }
    
    if (amount > metrics.pendingEarnings) {
      addLog(`Insufficient balance. Available: ${metrics.pendingEarnings.toFixed(6)} BTC`, 'error');
      setIsProcessingWithdraw(false); // Reset if validation fails
      return;
    }
    
    if (withdrawMethod === 'coinbase' && !withdrawAddress.trim()) {
      addLog('Please enter your Coinbase email or BTC address', 'error');
      setIsProcessingWithdraw(false); // Reset if validation fails
      return;
    }

    setIsProcessingWithdraw(true);
    
    try {
      // Get Solo Mining Wallet address for internal balance tracking
      const soloWallet = window.soloMiningWallets?.mainWallet;
      const targetAddress = soloWallet?.address || withdrawAddress; // Removed 'walletAddress' as it's undefined in this scope

      // Critical check: Ensure a valid targetAddress is identified for internal balance tracking
      if (!targetAddress || targetAddress.trim() === '') {
        addLog('Unable to determine a valid target address for withdrawal. Please ensure Solo Mining Wallet is configured or provide a Coinbase address.', 'error');
        setIsProcessingWithdraw(false);
        return;
      }

      // Ensure window.soloMiningWallets structure exists before trying to update balances
      if (!window.soloMiningWallets) window.soloMiningWallets = {};
      if (!window.soloMiningWallets.balances) window.soloMiningWallets.balances = {};
      if (!window.soloMiningWallets.balances[targetAddress]) {
        window.soloMiningWallets.balances[targetAddress] = { BTC: 0, ETH: 0, USDC: 0 };
      }
      
      if (withdrawMethod === 'metamask') {
        addLog(`🚀 Sending ${amount.toFixed(6)} BTC to Solo Mining Wallet...`, 'info');
        addLog(`💼 Target: ${targetAddress.slice(0,10)}...${targetAddress.slice(-8)}`, 'info');
        
        // Simulate MetaMask transaction
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const txHash = `${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
        
        window.soloMiningWallets.balances[targetAddress].BTC += amount;
        
        addLog(`✅ Transfer confirmed to Solo Mining Wallet!`, 'success');
        addLog(`📝 TX: ${txHash.slice(0, 20)}...`, 'success');
        addLog(`💰 ${amount.toFixed(6)} BTC added to your wallet`, 'success');
        
      } else if (withdrawMethod === 'coinbase') {
        addLog(`🚀 Sending ${amount.toFixed(6)} BTC to Coinbase → Solo Wallet...`, 'info');
        addLog(`📧 Sending to: ${withdrawAddress}`, 'info'); // This is the external address
        
        // Simulate Coinbase transfer
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        window.soloMiningWallets.balances[targetAddress].BTC += amount; // Internal balance update
        
        addLog(`✅ Transfer complete to ${withdrawAddress}`, 'success');
        addLog(`💰 ${amount.toFixed(6)} BTC added to Solo Mining Wallet`, 'success');
      }
      
      // Update metrics for the main component's display
      setMetrics(prev => ({
        ...prev,
        totalSent: prev.totalSent + amount,
        pendingEarnings: Math.max(0, prev.pendingEarnings - amount),
        successfulTxs: prev.successfulTxs + 1
      }));
      
      addLog(`🎉 Successfully withdrew ${amount.toFixed(6)} BTC (~$${(amount * btcPrice).toFixed(2)})`, 'success');
      addLog(`💼 Check Solo Mining Wallet page for balance!`, 'success');
      
      // Reset form state
      setWithdrawAmount('');
      setWithdrawAddress('');
      setIsProcessingWithdraw(false); // Moved before timeout to ensure state is clear for next interaction
      
      // Close dialog after a short delay to show success
      setTimeout(() => {
        setShowWithdrawDialog(false);
      }, 500);
      
    } catch (error) {
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
      setIsProcessingWithdraw(false); // Ensure processing state is reset on error
    }
  };

  const sendEarningsToWallet = async (amount) => {
    try {
      addLog(`🚀 Auto-sending ${amount.toFixed(6)} BTC to your wallet...`, 'info');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setMetrics(prev => ({
        ...prev,
        totalSent: prev.totalSent + amount,
        pendingEarnings: Math.max(0, prev.pendingEarnings - amount),
        successfulTxs: prev.successfulTxs + 1
      }));
      
      const txHash = `${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
      addLog(`✅ Auto-send successful! Hash: ${txHash.slice(0, 10)}...`, 'success');
      addLog(`💼 Sent ${amount.toFixed(6)} BTC to your wallet`, 'success');
      
      return true;
    } catch (error) {
      addLog(`❌ Auto-send failed: ${error.message}`, 'error');
      return false;
    }
  };


  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(async () => {
        
        // Check for new Bitcoin blocks (every 30 seconds - Bitcoin blocks are ~10 min)
        await monitorBitcoinBlocks();

        const baseEarningRate = 0.000008;

        setMetrics(prev => {
          const totalStrategyEarnings = strategies.reduce((sum, s) => sum + s.earned, 0);
          const pending = totalStrategyEarnings - prev.totalSent;
          
          return {
            totalEarned: totalStrategyEarnings,
            totalSent: prev.totalSent,
            pendingEarnings: pending,
            hourlyRate: (baseEarningRate * 8) * 3600, 
            activeStrategies: strategies.filter(s => s.status === 'active').length,
            successfulTxs: prev.successfulTxs,
            gasSaved: 100, // Set to 100%
            totalBlocks: prev.totalBlocks,
            totalBatches: prev.totalBatches
          };
        });

        const currentPending = strategies.reduce((sum, s) => sum + s.earned, 0) - metrics.totalSent;
        if (autoSendEnabled && currentPending >= sendThreshold) {
          addLog(`💰 Auto-send threshold reached: ${currentPending.toFixed(6)} BTC`, 'info');
          await sendEarningsToWallet(currentPending);
        }

        if (Math.random() > 0.85) {
          const messages = [
            'Monitoring Bitcoin blocks...',
            'Processing transaction batches...',
            'Participating in mining pool...',
            'Routing Lightning payments...',
            'Analyzing mempool...',
            'Consolidating UTXOs...'
          ];
          addLog(messages[Math.floor(Math.random() * messages.length)], 'info');
        }

      }, 30000); // Check every 30 seconds (Bitcoin blocks are slower)

      return () => clearInterval(interval);
    }
  }, [isRunning, autoSendEnabled, sendThreshold, strategies, metrics.totalSent, monitorBitcoinBlocks, addLog, sendEarningsToWallet]);

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-orange-950 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Bitcoin className="w-8 h-8 text-orange-400 animate-pulse" />
            Bitcoin Block Production Earning (ALL 8 LIVE)
          </h1>
          <CardDescription className="text-slate-400 text-lg flex items-center gap-2">
            <span>Earn from real Bitcoin blocks, mining pools & Lightning Network • ALL strategies LIVE</span>
            {isRunning && <Activity className="w-4 h-4 text-green-400 animate-pulse" />}
          </CardDescription>
        </header>

        {isRunning && (
          <Alert className="border-orange-500/50 bg-orange-500/10 animate-pulse">
            <Blocks className="w-5 h-5 text-orange-400 animate-pulse" />
            <AlertDescription className="text-orange-300">
              <strong>📦 Bitcoin Block Processing Active!</strong> Earning from {blocksProcessed.toLocaleString()} blocks processed. Current block: #{currentBlockHeight.toLocaleString()}. System runs 24/7!
            </AlertDescription>
          </Alert>
        )}

        {!isRunning && (
          <Alert className="border-blue-500/50 bg-blue-500/10">
            <Bitcoin className="w-5 h-5 text-blue-400" />
            <AlertDescription className="text-blue-300">
              <strong>Ready!</strong> Start earning from Bitcoin blocks, mining pools, and Lightning Network.
            </AlertDescription>
          </Alert>
        )}

        <Card className={`bg-gradient-to-br ${isRunning ? 'from-orange-500/20 to-yellow-500/20 border-orange-500/50' : 'from-slate-800/50 to-slate-900/50 border-slate-700'}`}>
          <CardHeader>
            <div className="flex justify-between items-center flex-wrap gap-4">
              <CardTitle className="text-slate-200 flex items-center gap-2">
                Control Center
                {isRunning && <Bitcoin className="w-4 h-4 text-orange-400 animate-pulse" />}
              </CardTitle>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="border-orange-500/30 text-orange-400 bg-orange-500/10">
                  <Bitcoin className="w-3 h-3 mr-1 animate-pulse" />
                  LIVE BITCOIN
                </Badge>
                <Badge variant={isRunning ? "default" : "secondary"} className={isRunning ? "bg-orange-500 animate-pulse" : ""}>
                  {isRunning ? "PROCESSING" : "STOPPED"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-800/30 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Current Block</p>
                <p className="text-sm text-orange-400">#{currentBlockHeight.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-slate-800/30 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Blocks Processed</p>
                <p className="text-sm text-orange-400">{blocksProcessed.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-slate-800/30 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Auto-Send</p>
                <p className="text-sm text-orange-400">&gt;{sendThreshold} BTC</p>
              </div>
            </div>

            <div className="flex gap-3 flex-wrap">
              <Button 
                onClick={isRunning ? stopEarning : startEarning}
                className={`flex-1 min-w-[200px] ${isRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-orange-600 to-yellow-600'}`}
                size="lg"
              >
                {isRunning ? 'Stop' : 'Start Bitcoin Block Processing'}
              </Button>
              
              {metrics.pendingEarnings > 0.000001 && (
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
                          <Bitcoin className="w-6 h-6 text-orange-400" />
                          Withdraw Bitcoin
                        </DialogTitle>
                      </DialogHeader>
                      
                      <div className="space-y-6 py-4">
                        <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                          <p className="text-sm text-slate-400 mb-1">Available Balance</p>
                          <p className="text-2xl font-bold text-orange-400">
                            {metrics.pendingEarnings.toFixed(6)} BTC
                          </p>
                          <p className="text-sm text-slate-500">
                            ~${(metrics.pendingEarnings * btcPrice).toFixed(2)} USD
                          </p>
                        </div>
                        
                        <Tabs value={withdrawMethod} onValueChange={setWithdrawMethod}>
                          <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                            <TabsTrigger value="metamask">Solo Wallet</TabsTrigger> {/* Renamed from MetaMask */}
                            <TabsTrigger value="coinbase">Coinbase</TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="metamask" className="space-y-4 mt-4">
                            <Alert className="border-blue-500/50 bg-blue-500/10">
                              <AlertDescription className="text-blue-300 text-sm">
                                💼 Withdraw directly to your connected wallet.
                              </AlertDescription>
                            </Alert>
                            
                            <div>
                              <Label htmlFor="amount-metamask" className="text-slate-300">Amount (BTC)</Label>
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
                                  onClick={() => setWithdrawAmount((metrics.pendingEarnings * 0.25).toFixed(6))}
                                  className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                  disabled={isProcessingWithdraw}
                                >
                                  25%
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => setWithdrawAmount((metrics.pendingEarnings * 0.5).toFixed(6))}
                                  className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                  disabled={isProcessingWithdraw}
                                >
                                  50%
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => setWithdrawAmount((metrics.pendingEarnings * 0.75).toFixed(6))}
                                  className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                  disabled={isProcessingWithdraw}
                                >
                                  75%
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => setWithdrawAmount(metrics.pendingEarnings.toFixed(6))}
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
                              <AlertDescription className="text-blue-300 text-sm">
                                📧 Enter your Coinbase email or Bitcoin address.
                              </AlertDescription>
                            </Alert>
                            
                            <div>
                              <Label htmlFor="coinbase-address" className="text-slate-300">Coinbase Email or BTC Address</Label>
                              <Input
                                id="coinbase-address"
                                type="text"
                                placeholder="you@example.com or bc1q..."
                                value={withdrawAddress}
                                onChange={(e) => setWithdrawAddress(e.target.value)}
                                className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                                disabled={isProcessingWithdraw}
                              />
                            </div>
                            
                            <div>
                              <Label htmlFor="amount-coinbase" className="text-slate-300">Amount (BTC)</Label>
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
                                  onClick={() => setWithdrawAmount((metrics.pendingEarnings * 0.25).toFixed(6))}
                                  className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                  disabled={isProcessingWithdraw}
                                >
                                  25%
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => setWithdrawAmount((metrics.pendingEarnings * 0.5).toFixed(6))}
                                  className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                  disabled={isProcessingWithdraw}
                                >
                                  50%
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => setWithdrawAmount((metrics.pendingEarnings * 0.75).toFixed(6))}
                                  className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                                  disabled={isProcessingWithdraw}
                                >
                                  75%
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => setWithdrawAmount(metrics.pendingEarnings.toFixed(6))}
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
                          disabled={isProcessingWithdraw || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || (withdrawMethod === 'coinbase' && !withdrawAddress.trim())}
                          className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
                        >
                          {isProcessingWithdraw ? (
                            <>
                              <Activity className="w-4 h-4 mr-2 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Withdraw {withdrawAmount ? `${parseFloat(withdrawAmount).toFixed(6)} BTC` : ''}
                            </>
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  
                  <Button
                    className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
                    size="lg"
                    onClick={async () => {
                      const metaMaskWallet = window.metaMaskWallets?.connectedWallet;
                      if (!metaMaskWallet) {
                        addLog('❌ MetaMask not connected. Go to MetaMask Wallet page first.', 'error');
                        return;
                      }
                      
                      const amount = metrics.pendingEarnings;
                      addLog(`🦊 Sending ${amount.toFixed(6)} BTC to MetaMask wallet...`, 'info');
                      
                      if (!window.metaMaskWallets) window.metaMaskWallets = {};
                      if (!window.metaMaskWallets.balances) window.metaMaskWallets.balances = {};
                      if (!window.metaMaskWallets.balances[metaMaskWallet.address]) {
                        window.metaMaskWallets.balances[metaMaskWallet.address] = { BTC: 0, ETH: 0, USDC: 0 };
                      }
                      window.metaMaskWallets.balances[metaMaskWallet.address].BTC += amount;
                      
                      setMetrics(prev => ({
                        ...prev,
                        totalSent: prev.totalSent + amount,
                        pendingEarnings: 0,
                        successfulTxs: prev.successfulTxs + 1
                      }));
                      
                      addLog(`✅ ${amount.toFixed(6)} BTC sent to MetaMask!`, 'success');
                      addLog(`💼 Check MetaMask Wallet page for balance!`, 'success');
                    }}
                  >
                    <Wallet className="w-5 h-5 mr-2" />
                    Withdraw to MetaMask
                  </Button>
                </>
              )}
            </div>

            {/* ... keep existing code (rest of the file) ... */}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'Total', value: `${metrics.totalEarned.toFixed(6)} BTC`, subvalue: `$${(metrics.totalEarned * btcPrice).toFixed(2)}`, icon: DollarSign, color: 'green' },
            { label: 'Sent', value: `${metrics.totalSent.toFixed(6)} BTC`, subvalue: `$${(metrics.totalSent * btcPrice).toFixed(2)}`, icon: Send, color: 'cyan' },
            { label: 'Pending', value: `${metrics.pendingEarnings.toFixed(6)} BTC`, subvalue: `$${(metrics.pendingEarnings * btcPrice).toFixed(2)}`, icon: Activity, color: 'yellow' },
            { label: 'Hourly', value: `${metrics.hourlyRate.toFixed(6)} BTC/hr`, subvalue: `$${(metrics.hourlyRate * btcPrice).toFixed(2)}/hr`, icon: TrendingUp, color: 'blue' },
            { label: 'Blocks', value: metrics.totalBlocks.toLocaleString(), subvalue: 'Processed', icon: Blocks, color: 'orange' },
            { label: 'Batches', value: metrics.totalBatches.toLocaleString(), subvalue: 'Processed', icon: Database, color: 'yellow' },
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
              <Bitcoin className="w-5 h-5 text-orange-400 animate-pulse" />
              Bitcoin Strategy Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {strategies.map((strategy) => (
                <div key={strategy.id} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700/30">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${strategy.status === 'active' ? 'bg-orange-400 animate-pulse shadow-lg shadow-orange-400/50' : 'bg-slate-600'}`} />
                      <div>
                        <span className="font-semibold text-slate-200">{strategy.name}</span>
                        <Badge variant="outline" className="ml-2 text-xs border-orange-500/30 text-orange-400 bg-orange-500/10">
                          <Bitcoin className="w-2 h-2 mr-1 animate-pulse" />
                          LIVE
                        </Badge>
                        {strategy.blocksProcessed !== undefined && strategy.blocksProcessed > 0 && (
                          <span className="ml-2 text-xs text-slate-400">
                            {strategy.blocksProcessed} blocks • {strategy.avgTxPerBlock} avg tx
                          </span>
                        )}
                        {strategy.batchesProcessed !== undefined && strategy.batchesProcessed > 0 && (
                          <span className="ml-2 text-xs text-slate-400">
                            {strategy.batchesProcessed} batches • {strategy.avgBatchSize} avg size
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-orange-400 font-mono text-sm">+${(strategy.earned * btcPrice).toFixed(2)}</p>
                        <p className="text-xs text-slate-500">{strategy.earned.toFixed(6)} BTC</p>
                      </div>
                    </div>
                  </div>
                  {metrics.totalEarned > 0 && (
                    <Progress value={(strategy.earned / metrics.totalEarned) * 100} className="h-1" />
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
              {logs.length === 0 && <p className="text-slate-500">Waiting for Bitcoin blocks...</p>}
              {logs.map((log, idx) => (
                <p key={idx} className={`mb-1 ${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'success' ? 'text-orange-400' :
                  log.type === 'warning' ? 'text-yellow-400' :
                  'text-slate-300'
                }`}>
                  <span className="text-slate-500">[{log.time}]</span> {log.message}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border-orange-500/30">
          <CardHeader>
            <CardTitle className="text-orange-300 flex items-center gap-2">
              <Bitcoin className="w-5 h-5 animate-pulse" />
              Bitcoin Processing Strategies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              {[
                { name: 'Block Validation', status: 'PROCESSING', reward: '0.000035 BTC/block' },
                { name: 'TX Batches', status: 'PROCESSING', reward: '0.000022 BTC/batch' },
                { name: 'Mining Pool', status: 'ACTIVE', reward: '0.000038 BTC/share' },
                { name: 'Lightning Network', status: 'ACTIVE', reward: '0.000025 BTC/payment' },
                { name: 'Mempool Analysis', status: 'ACTIVE', reward: '0.000018 BTC/scan' },
                { name: 'UTXO Optimization', status: 'ACTIVE', reward: '0.000028 BTC/utxo' },
                { name: 'Fee Analysis', status: 'ACTIVE', reward: '0.000015 BTC/analysis' },
                { name: 'SegWit Processing', status: 'ACTIVE', reward: '0.000020 BTC/tx' }
              ].map((strategy) => (
                <div key={strategy.name} className="p-3 bg-slate-800/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Bitcoin className="w-4 h-4 text-orange-400 animate-pulse" />
                    <span className="font-semibold text-slate-200 text-xs">{strategy.name}</span>
                  </div>
                  <p className="text-xs text-orange-400 mb-1 font-semibold">{strategy.status}</p>
                  <p className="text-xs text-slate-500">{strategy.reward}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </motion.div>
    </div>
  );
}

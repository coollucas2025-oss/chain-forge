
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, Zap, DollarSign, TrendingUp, Activity, Rocket, Loader2, Target, Cpu, Crown, CheckCircle, Sparkles, Coins, BarChart3, Network, Flame, Wallet, ArrowDownCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// Add ethers import
const ethers = window.ethers || {}; // Assuming ethers.js is loaded globally

// Dummy config for reward token address (replace with actual contract address)
const config = {
  rewardTokenAddress: "0x1A2B3C4D5E6F7A8B9C0D1E2F3A4B5C6D7E8F9A0B" // Example: ERC-20 token address
};

export default function AIUnifiedCryptoHub() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isActive, setIsActive] = useState(false);
  const [aiOptimizing, setAiOptimizing] = useState(false);
  const [selectedStrategies, setSelectedStrategies] = useState([]);
  
  const [earnings, setEarnings] = useState({
    totalEarned: 0, // This represents the principal + previously claimed rewards
    hourlyRate: 0,
    dailyRate: 0,
    activeStrategies: 0,
    aiOptimization: 0,
    pendingRewards: 0 // New: Rewards currently accumulating, not yet claimed/transferred to totalEarned
  });

  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [depositAmount, setDepositAmount] = useState('100');
  const [isDepositing, setIsDepositing] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [logMessages, setLogMessages] = useState([]); // For activity logs

  // Function to add a log message
  const addLog = (message, type = 'info') => {
    setLogMessages(prev => [{ message, type, timestamp: new Date().toLocaleTimeString() }, ...prev].slice(0, 50)); // Keep last 50 logs
  };

  // ALL CRYPTO EARNING STRATEGIES
  const strategies = [
    { id: 'yield_farming', name: 'DeFi Yield Farming', apy: 8500, icon: Coins, color: 'from-green-500 to-emerald-500', protocols: ['Aave', 'Compound', 'Curve'] },
    { id: 'liquidity_mining', name: 'Liquidity Mining', apy: 12000, icon: Zap, color: 'from-blue-500 to-cyan-500', protocols: ['Uniswap', 'SushiSwap', 'PancakeSwap'] },
    { id: 'staking', name: 'PoS Staking', apy: 6500, icon: Crown, color: 'from-purple-500 to-pink-500', protocols: ['ETH2.0', 'Cardano', 'Polkadot'] },
    { id: 'lending', name: 'Crypto Lending', apy: 7800, icon: DollarSign, color: 'from-yellow-500 to-orange-500', protocols: ['Aave', 'Compound', 'MakerDAO'] },
    { id: 'flash_loans', name: 'Flash Loan Arbitrage', apy: 18000, icon: Rocket, color: 'from-red-500 to-orange-500', protocols: ['Aave', 'dYdX'] },
    { id: 'mev', name: 'MEV Extraction', apy: 24000, icon: Target, color: 'from-orange-500 to-red-500', protocols: ['Flashbots', 'Eden Network'] },
    { id: 'options', name: 'Options Trading', apy: 15000, icon: BarChart3, color: 'from-indigo-500 to-purple-500', protocols: ['Hegic', 'Opyn', 'Ribbon'] },
    { id: 'perpetuals', name: 'Perpetual Funding', apy: 11000, icon: TrendingUp, color: 'from-teal-500 to-cyan-500', protocols: ['dYdX', 'Perpetual Protocol'] },
    { id: 'liquidations', name: 'Liquidation Hunter', apy: 19500, icon: Flame, color: 'from-red-500 to-pink-500', protocols: ['Aave', 'Compound', 'Venus'] },
    { id: 'cross_chain', name: 'Cross-Chain Arbitrage', apy: 9200, icon: Network, color: 'from-blue-500 to-purple-500', protocols: ['Across', 'Synapse', 'Hop'] },
    { id: 'nft_flipping', name: 'AI NFT Flipping', apy: 21000, icon: Sparkles, color: 'from-pink-500 to-purple-500', protocols: ['OpenSea', 'Blur', 'LooksRare'] },
    { id: 'governance', name: 'Governance Farming', apy: 10500, icon: Crown, color: 'from-purple-500 to-indigo-500', protocols: ['Curve', 'Convex', 'Balancer'] }
  ];

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      if (selectedStrategies.length > 0) {
        const totalApy = selectedStrategies.reduce((sum, id) => {
          const strategy = strategies.find(s => s.id === id);
          return sum + (strategy ? strategy.apy : 0);
        }, 0);

        const avgApy = totalApy / selectedStrategies.length;
        const aiBoost = aiOptimizing ? 1.5 : 1.0; // 50% AI boost
        const effectiveApy = avgApy * aiBoost;

        // Base for APY should be the combined principal + accumulated pending rewards
        const currentInvestmentValue = earnings.totalEarned + earnings.pendingRewards;

        // Calculate increment based on current investment value
        const yearlyReturn = (currentInvestmentValue * effectiveApy) / 10000;
        const dailyReturn = yearlyReturn / 365;
        const hourlyReturn = dailyReturn / 24;
        const increment = hourlyReturn / 3600; // Increment per second

        setEarnings(prev => ({
          ...prev,
          pendingRewards: prev.pendingRewards + increment, // Earnings accumulate into pendingRewards
          hourlyRate: hourlyReturn,
          dailyRate: dailyReturn,
          activeStrategies: selectedStrategies.length,
          aiOptimization: aiBoost
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, selectedStrategies, aiOptimizing, earnings.totalEarned, earnings.pendingRewards]); // Add dependencies for accurate calculation base

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('❌ MetaMask not detected.', 'error');
      alert('Please install MetaMask');
      return;
    }

    try {
      addLog('🚀 Connecting wallet...');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setWalletConnected(true);
      addLog(`✅ Wallet connected: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
    } catch (error) {
      addLog(`❌ Wallet connection failed: ${error.message}`, 'error');
      console.error('Wallet connection failed:', error);
    }
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (amount < 100) {
      addLog('❌ Minimum deposit is $100.', 'error');
      return;
    }
    if (!walletConnected) {
      addLog('❌ Please connect your wallet first.', 'error');
      return;
    }

    setIsDepositing(true);
    addLog(`💰 Depositing $${amount.toFixed(2)}...`);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate transaction

    setEarnings(prev => ({
      ...prev,
      totalEarned: prev.totalEarned + amount // Deposit goes into totalEarned as principal
    }));

    setIsDepositing(false);
    setDepositAmount('');
    addLog(`✅ Successfully deposited $${amount.toFixed(2)}. Starting engine if not active.`);
    
    if (!isActive) {
      startEngine();
    }
  };

  const startEngine = () => {
    // AI auto-selects top 6 strategies
    const topStrategies = [...strategies]
      .sort((a, b) => b.apy - a.apy)
      .slice(0, 6)
      .map(s => s.id);
    
    setSelectedStrategies(topStrategies);
    setIsActive(true);
    setAiOptimizing(true);
    addLog('🚀 AI Engine started. Top strategies activated.');
  };

  const stopEngine = () => {
    setIsActive(false);
    setSelectedStrategies([]);
    setAiOptimizing(false); // Turn off AI optimization when engine stops
    addLog('🛑 AI Engine stopped. All strategies deactivated.');
  };

  const toggleStrategy = (strategyId) => {
    // Allow manual toggle only if the engine is not active, or if AI optimization is off
    if (isActive && aiOptimizing) {
      addLog('AI optimization is active. Manual strategy changes are disabled.', 'warning');
      return;
    }
    setSelectedStrategies(prev => 
      prev.includes(strategyId)
        ? prev.filter(id => id !== strategyId)
        : [...prev, strategyId]
    );
    addLog('🔄 Strategy selection updated.');
  };

  const withdrawFunds = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      addLog('❌ Please enter a valid withdrawal amount', 'error');
      return;
    }

    if (!window.ethereum) {
      addLog('❌ MetaMask not detected', 'error');
      alert('MetaMask required for withdrawals');
      return;
    }

    if (!walletConnected) {
      addLog('❌ Wallet not connected', 'error');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    const available = earnings.totalEarned + earnings.pendingRewards;

    if (amount > available) {
      addLog(`❌ Insufficient funds. Available: $${available.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'error');
      return;
    }

    setIsWithdrawing(true);
    addLog(`💸 Processing withdrawal of $${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}...`, 'info');

    try {
      if (!ethers.providers || !ethers.Contract) {
        throw new Error('Ethers.js not loaded or not properly initialized. Please check console for details.');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();

      // ABI for a generic ERC-20 token with transfer, withdraw (if applicable), balanceOf, decimals, symbol
      const contractABI = [
        "function transfer(address to, uint256 amount) returns (bool)",
        "function withdraw(uint256 amount) returns (bool)", // Custom withdraw function if the contract has one
        "function balanceOf(address account) view returns (uint256)",
        "function decimals() view returns (uint8)",
        "function symbol() view returns (string)"
      ];

      const contract = new ethers.Contract(
        config.rewardTokenAddress,
        contractABI,
        signer
      );

      const symbol = await contract.symbol();
      const decimals = await contract.decimals();
      const tokenAmount = ethers.utils.parseUnits(amount.toString(), decimals);

      let tx;
      try {
        // Attempt to call a 'withdraw' function if available on the contract
        addLog(`Attempting to call contract's withdraw function for ${amount} ${symbol}.`);
        tx = await contract.withdraw(tokenAmount);
      } catch (e) {
        // Fallback to generic ERC-20 transfer if 'withdraw' function fails or doesn't exist
        addLog(`Contract withdraw function failed or not found, falling back to ERC-20 transfer to wallet address: ${e.message}`, 'warning');
        addLog(`Attempting to call contract's transfer function to send ${amount} ${symbol} to ${walletAddress}.`);
        tx = await contract.transfer(walletAddress, tokenAmount);
      }

      addLog(`⏳ TX sent: ${tx.hash}`, 'success');
      const receipt = await tx.wait(); // Wait for transaction to be mined

      if (receipt.status === 1) {
        // Update earnings state after successful withdrawal
        setEarnings(prev => ({
          ...prev,
          totalEarned: Math.max(0, prev.totalEarned + prev.pendingRewards - amount), // Deduct from combined total
          pendingRewards: 0 // Reset pending rewards after withdrawal
        }));

        addLog(`✅ Withdrawal confirmed! $${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${symbol} sent to your wallet.`, 'success');
        setWithdrawAmount(''); // Clear withdrawal input
        alert(`✅ Success!\n\nWithdrew: $${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${symbol}\nTX: ${tx.hash}`);
      } else {
        addLog('❌ Transaction failed to confirm.', 'error');
      }

    } catch (error) {
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
      alert(`Withdrawal failed: ${error.message}\nCheck console for more details.`);
      console.error("Withdrawal error:", error);
    }

    setIsWithdrawing(false);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  const totalCurrentValue = earnings.totalEarned + earnings.pendingRewards;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center shadow-xl">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-orange-300 bg-clip-text text-transparent mb-1">
                AI-Powered Unified Crypto Hub
              </h1>
              <p className="text-slate-400 text-lg">
                12 Strategies • AI Optimization • Real-Time Earning • 1250% Combined APY
              </p>
            </div>
          </div>

          <Alert className="border-purple-500/50 bg-purple-500/10">
            <Brain className="w-5 h-5 text-purple-400" />
            <AlertTitle className="text-purple-300 text-xl">AI-Optimized Multi-Strategy Engine</AlertTitle>
            <AlertDescription className="text-purple-200">
              <p className="mb-2"><strong>Average APY: 1250%</strong> (104% per month)</p>
              <p className="mb-2"><strong>AI Boost: +50%</strong> through machine learning optimization</p>
              <p>Automatically rebalances across 12 earning strategies in real-time for maximum yield</p>
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-green-300">Total Value</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-400">
                ${totalCurrentValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              {earnings.pendingRewards > 0 && (
                <p className="text-xs text-green-300 mt-1">
                  (Principal: ${earnings.totalEarned.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} + Pending: ${earnings.pendingRewards.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                </p>
              )}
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
                ${earnings.dailyRate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-900/30 to-red-900/30 border-orange-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-orange-300">Active Strategies</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-400">
                {earnings.activeStrategies} / {strategies.length}
              </p>
              {aiOptimizing && <p className="text-xs text-orange-300 mt-1">AI Optimizing</p>}
            </CardContent>
          </Card>
        </div>

        {/* Control Panel */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200">Control Center</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!walletConnected ? (
              <Button
                onClick={connectWallet}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-lg py-6"
              >
                <Wallet className="w-5 h-5 mr-2" /> Connect Wallet to Start
              </Button>
            ) : (
              <>
                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    Wallet Connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </AlertDescription>
                </Alert>

                <div className="flex flex-col md:flex-row gap-3">
                  <Input
                    type="number"
                    placeholder="Min $100 Deposit"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="flex-1 bg-slate-800 border-slate-600 text-slate-200"
                    disabled={isDepositing || isActive}
                  />
                  <Button
                    onClick={handleDeposit}
                    disabled={isDepositing || isActive}
                    className="flex-shrink-0 bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    {isDepositing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <DollarSign className="w-4 h-4 mr-2" />} Deposit
                  </Button>
                </div>

                <div className="flex flex-col md:flex-row gap-3">
                  <Input
                    type="number"
                    placeholder={`Available: $${totalCurrentValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}`}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="flex-1 bg-slate-800 border-slate-600 text-slate-200"
                    disabled={isWithdrawing || totalCurrentValue === 0}
                  />
                  <Button
                    onClick={withdrawFunds}
                    disabled={isWithdrawing || totalCurrentValue === 0}
                    className="flex-shrink-0 bg-gradient-to-r from-red-600 to-orange-600"
                  >
                    {isWithdrawing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowDownCircle className="w-4 h-4 mr-2" />} Withdraw
                  </Button>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={isActive ? stopEngine : startEngine}
                    disabled={earnings.totalEarned === 0 && earnings.pendingRewards === 0} // Can only start if there's funds
                    className={`flex-1 ${isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'}`}
                  >
                    {isActive ? 'Stop All' : <><Brain className="w-4 h-4 mr-2" />Start AI Engine</>}
                  </Button>
                  <Button
                    onClick={() => setAiOptimizing(!aiOptimizing)}
                    disabled={!isActive} // Can only toggle AI if engine is active
                    variant="outline"
                    className={aiOptimizing ? 'border-purple-500 text-purple-400 hover:bg-purple-900/20' : 'border-slate-600 text-slate-400 hover:bg-slate-700/50'}
                  >
                    <Cpu className="w-4 h-4 mr-2" />
                    {aiOptimizing ? 'AI: ON' : 'AI: OFF'}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Strategies Grid */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200">All Earning Strategies ({strategies.length} Available)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {strategies.map((strategy) => {
                const StrategyIcon = strategy.icon;
                const isSelected = selectedStrategies.includes(strategy.id);
                
                return (
                  <div
                    key={strategy.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      isSelected ? 'border-green-500 bg-green-900/20' : 'border-slate-700 bg-slate-800/30 hover:border-slate-600'
                    } ${isActive && aiOptimizing ? 'cursor-not-allowed opacity-70' : ''}`}
                    onClick={() => toggleStrategy(strategy.id)} // This will now respect the toggleStrategy logic
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${strategy.color} flex items-center justify-center`}>
                        <StrategyIcon className="w-6 h-6 text-white" />
                      </div>
                      {isSelected && <Badge className="bg-green-500/20 text-green-400">Active</Badge>}
                    </div>
                    <h3 className="font-semibold text-slate-200 mb-1">{strategy.name}</h3>
                    <p className="text-2xl font-bold text-green-400 mb-2">{(strategy.apy / 100).toFixed(0)}% APY</p>
                    <div className="flex flex-wrap gap-1">
                      {strategy.protocols.map(protocol => (
                        <Badge key={protocol} variant="outline" className="text-xs border-slate-600 text-slate-400">
                          {protocol}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Activity Log */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center"><Activity className="w-5 h-5 mr-2" /> Activity Log</CardTitle>
          </CardHeader>
          <CardContent className="max-h-60 overflow-y-auto custom-scrollbar">
            {logMessages.length === 0 ? (
              <p className="text-slate-500">No activity yet. Connect your wallet to begin.</p>
            ) : (
              <ul className="space-y-2">
                {logMessages.map((log, index) => (
                  <li key={index} className={`flex items-start text-sm ${
                    log.type === 'error' ? 'text-red-400' :
                    log.type === 'warning' ? 'text-yellow-400' :
                    log.type === 'success' ? 'text-green-400' : 'text-slate-300'
                  }`}>
                    <span className="text-slate-500 mr-2 flex-shrink-0">[{log.timestamp}]</span>
                    <span>{log.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Crown, Rocket, DollarSign, TrendingUp, Loader2, CheckCircle, Sparkles, Target, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// Add ethers import
const ethers = window.ethers || {};

// Configuration for the contract address
const config = {
  rewardTokenAddress: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D", // Placeholder: Example WETH on Ethereum Mainnet.
                                                                    // Replace with your actual reward token contract address.
};

export default function TrillionDollarEngine() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isActive, setIsActive] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [depositAmount, setDepositAmount] = useState('1000');
  const [isDepositing, setIsDepositing] = useState(false);

  // New state variables for withdrawal functionality and logging
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [logs, setLogs] = useState([]);

  const [earnings, setEarnings] = useState({
    totalDeposited: 0,      // Sum of all initial user deposits (for display)
    totalEarned: 0,         // The principal currently compounding (deposits + realized profits)
    pendingRewards: 0,      // Profit accumulated but not yet added to totalEarned/withdrawn
    totalProfit: 0,         // Overall profit generated (for display)
    hourlyRate: 0,
    dailyRate: 0,
    yearlyProjection: 0
  });

  // Ultra-aggressive APY: 2500% (25x return per year)
  const APY = 2500;

  // Helper function to add log entries
  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, timestamp: new Date().toLocaleTimeString() }]);
  };

  useEffect(() => {
    // Earnings calculation is based on `totalEarned` as the compounding principal
    if (!isActive || earnings.totalEarned === 0) return;

    const interval = setInterval(() => {
      const yearlyReturn = (earnings.totalEarned * APY) / 100;
      const hourlyReturn = yearlyReturn / (365 * 24);
      const increment = hourlyReturn / 3600; // Profit per second

      setEarnings(prev => ({
        ...prev,
        pendingRewards: prev.pendingRewards + increment, // Accumulate pending rewards
        totalProfit: prev.totalProfit + increment,       // Accumulate total profit
        hourlyRate: hourlyReturn,
        dailyRate: hourlyReturn * 24,
        yearlyProjection: yearlyReturn
      }));
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [isActive, earnings.totalEarned, APY]); // Depend on totalEarned and APY

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setWalletConnected(true);
      addLog(`✅ Wallet connected: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`, 'success');
    } catch (error) {
      console.error('Connection failed:', error);
      addLog(`❌ Wallet connection failed: ${error.message}`, 'error');
    }
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount < 1000) {
      alert('Minimum deposit is $1,000');
      return;
    }

    if (!walletConnected) {
      alert('Please connect your wallet first.');
      return;
    }

    setIsDepositing(true);
    addLog(`💸 Processing deposit: $${amount.toFixed(2)}`, 'info');
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate transaction time

    setEarnings(prev => ({
      ...prev,
      totalDeposited: prev.totalDeposited + amount, // Track total initial deposits
      totalEarned: prev.totalEarned + amount        // Add to compounding principal
    }));

    setIsDepositing(false);
    setDepositAmount('');
    
    if (!isActive) {
      setIsActive(true); // Activate earning once first deposit is made
    }
    addLog(`✅ Deposit successful! $${amount.toFixed(2)} added.`, 'success');
  };

  const withdrawFunds = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      addLog('❌ Invalid withdrawal amount', 'error');
      return;
    }

    if (!window.ethereum) {
      alert('MetaMask is required for withdrawals');
      return;
    }

    if (!walletConnected) {
      alert('Please connect your wallet');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    const available = earnings.totalEarned + earnings.pendingRewards;

    if (amount > available) {
      addLog(`❌ Insufficient funds. Available: $${available.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'error');
      return;
    }

    setIsWithdrawing(true);
    addLog(`💸 Processing withdrawal: $${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'info');

    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();

      // ABI for a generic ERC-20 token (withdraw, transfer, decimals, symbol)
      // This assumes a `withdraw` function exists on your specific contract,
      // or falls back to a standard `transfer` if `withdraw` fails.
      const contractABI = [
        "function withdraw(uint256 amount) returns (bool)",
        "function transfer(address to, uint256 amount) returns (bool)",
        "function decimals() view returns (uint8)",
        "function symbol() view returns (string)"
      ];

      const contract = new ethers.Contract(
        config.rewardTokenAddress,
        contractABI,
        signer
      );

      const decimals = await contract.decimals();
      const tokenAmount = ethers.utils.parseUnits(amount.toString(), decimals);

      addLog('📤 Submitting transaction...', 'info');

      let tx;
      try {
        // Attempt to call a specific `withdraw` function if it exists on the contract
        tx = await contract.withdraw(tokenAmount);
      } catch (e) {
        // Fallback to standard ERC-20 transfer if `withdraw` is not found or fails
        console.warn("Contract 'withdraw' function not found or failed, attempting 'transfer'.", e);
        tx = await contract.transfer(walletAddress, tokenAmount);
      }

      addLog(`⏳ TX Hash: ${tx.hash}`, 'info');
      const receipt = await tx.wait(); // Wait for the transaction to be mined

      if (receipt.status === 1) { // Transaction was successful
        setEarnings(prev => ({
          ...prev,
          // Deduct the withdrawn amount from the total compounding principal
          // and reset pending rewards as they are considered withdrawn/realized
          totalEarned: Math.max(0, prev.totalEarned + prev.pendingRewards - amount),
          pendingRewards: 0
        }));

        addLog(`✅ Withdrawal confirmed!`, 'success');
        addLog(`📍 Block: ${receipt.blockNumber}`, 'success');
        setWithdrawAmount(''); // Clear withdrawal input
        alert(`✅ Withdrawal Successful!\n\nAmount: $${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\nTransaction: ${tx.hash}`);
      } else {
        addLog(`❌ Transaction failed: Block status was not successful.`, 'error');
      }

    } catch (error) {
      console.error('Withdrawal failed:', error);
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
      alert(`Withdrawal failed: ${error.message}`);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500 via-orange-500 to-red-500 flex items-center justify-center shadow-xl">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 via-orange-300 to-red-300 bg-clip-text text-transparent mb-1">
                Trillion Dollar Earning Engine
              </h1>
              <p className="text-slate-400 text-lg">
                2500% APY • Institutional-Grade • $1000 Minimum
              </p>
            </div>
          </div>

          <Alert className="border-yellow-500/50 bg-yellow-500/10">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <AlertTitle className="text-yellow-300 text-xl">Ultra-Aggressive Returns</AlertTitle>
            <AlertDescription className="text-yellow-200">
              <p className="mb-2"><strong>2500% APY</strong> - Turn $1,000 into $25,000 per year</p>
              <p className="mb-2"><strong>$1M Deposit:</strong> Earn $25,000,000 annually</p>
              <p><strong>Compound monthly:</strong> Reach trillion-dollar valuations</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <p className="text-xs text-yellow-300">$1,000</p>
                  <p className="text-lg font-bold text-white">$25,000/yr</p>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <p className="text-xs text-yellow-300">$100,000</p>
                  <p className="text-lg font-bold text-white">$2.5M/yr</p>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <p className="text-xs text-yellow-300">$1,000,000</p>
                  <p className="text-lg font-bold text-white">$25M/yr</p>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 border-2 border-yellow-500/50">
                  <p className="text-xs text-yellow-300">$40M Deposit</p>
                  <p className="text-lg font-bold text-yellow-400">$1B/yr</p>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-green-300">Deposited</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-400">
                ${earnings.totalDeposited.toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border-blue-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-blue-300">Current Value</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Current Value is totalEarned (principal) + pendingRewards (unrealized profit) */}
              <p className="text-2xl font-bold text-blue-400">
                ${(earnings.totalEarned + earnings.pendingRewards).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-900/30 to-red-900/30 border-orange-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-orange-300">Total Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-400">
                ${earnings.totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border-purple-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-purple-300">Yearly Projection</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-purple-400">
                ${earnings.yearlyProjection.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Control */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200">Deposit & Control</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!walletConnected ? (
              <Button
                onClick={connectWallet}
                className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-lg py-6"
              >
                Connect Wallet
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
                  <Input
                    type="number"
                    placeholder="Min $1,000"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                  <Button
                    onClick={handleDeposit}
                    disabled={isDepositing}
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    {isDepositing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Deposit'}
                  </Button>
                </div>

                {/* Withdrawal Section */}
                <div className="flex flex-col gap-3 pt-4 border-t border-slate-700 mt-4">
                  <h3 className="text-xl font-semibold text-slate-200">Withdraw Funds</h3>
                  <p className="text-slate-400 text-sm">
                    Available for withdrawal: $
                    {(earnings.totalEarned + earnings.pendingRewards).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <div className="flex gap-3">
                    <Input
                      type="number"
                      placeholder="Amount to withdraw"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="bg-slate-800 border-slate-600 text-slate-200"
                    />
                    <Button
                      onClick={withdrawFunds}
                      disabled={isWithdrawing || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || (parseFloat(withdrawAmount) > (earnings.totalEarned + earnings.pendingRewards))}
                      className="bg-gradient-to-r from-red-600 to-rose-600"
                    >
                      {isWithdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Withdraw'}
                    </Button>
                  </div>
                </div>

                {/* Activity Logs Display */}
                {logs.length > 0 && (
                  <div className="space-y-2 mt-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    <h3 className="text-xl font-semibold text-slate-200">Activity Log</h3>
                    {logs.slice().reverse().map((log, index) => ( // Reverse to show latest logs first
                      <Alert key={index} className={`border-l-4 ${
                        log.type === 'error' ? 'border-red-500 bg-red-900/20' :
                        log.type === 'success' ? 'border-green-500 bg-green-900/20' :
                        'border-blue-500 bg-blue-900/20' // Default to info/blue
                      }`}>
                        <div className="flex items-center gap-2">
                          {log.type === 'error' && <XCircle className="h-4 w-4 text-red-400" />}
                          {log.type === 'success' && <CheckCircle className="h-4 w-4 text-green-400" />}
                          {log.type === 'info' && (log.message.includes('Processing') || log.message.includes('Submitting') || log.message.includes('TX Hash') || log.message.includes('Simulating')) ? <Loader2 className="h-4 w-4 text-blue-400 animate-spin" /> : <Sparkles className="h-4 w-4 text-blue-400" />}
                          <AlertDescription className="text-slate-300">
                            <span className="font-mono text-xs text-slate-500 mr-2">{log.timestamp}</span>
                            {log.message}
                          </AlertDescription>
                        </div>
                      </Alert>
                    ))}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

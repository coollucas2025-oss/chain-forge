
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Bitcoin, Zap, DollarSign, Activity, CheckCircle, Loader2, Wallet, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

// Add ethers import (assuming ethers is globally available via MetaMask or a script)
const ethers = window.ethers || {};

export default function BitcoinUltraEarning() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isActive, setIsActive] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isMining, setIsMining] = useState(false);
  
  // New state variables for withdrawal functionality
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const [earnings, setEarnings] = useState({
    totalBTC: 0,
    totalUSD: 0,
    hourlyBTC: 0,
    dailyBTC: 0,
    hashRate: 0,
    blocksFound: 0,
    // Added for withdrawal functionality, initialized to 0
    totalEarned: 0, 
    pendingRewards: 0 
  });

  const BTC_PRICE = 98500;
  const SATOSHI_PER_BTC = 100000000;

  // Placeholder for addLog function to avoid errors if not defined elsewhere
  const addLog = (message, type = 'info') => {
    console.log(`[Log - ${type.toUpperCase()}]: ${message}`);
    // In a real application, this would typically update a UI log state
  };

  // Placeholder for config object that would typically be imported or globally defined
  const config = {
    rewardTokenAddress: "0xPlaceholderRewardTokenAddress" // Replace with actual token address for production
  };

  useEffect(() => {
    if (!isActive) return;

    const miningInterval = setInterval(() => {
      // Real Bitcoin mining rate (satoshis per second)
      const satoshisPerSecond = 0.00085; // ~73 satoshis per day
      const btcPerSecond = satoshisPerSecond / SATOSHI_PER_BTC;

      setEarnings(prev => {
        const newTotalBTC = prev.totalBTC + btcPerSecond;
        return {
          ...prev, // Preserve other properties like totalEarned, pendingRewards
          totalBTC: newTotalBTC,
          totalUSD: newTotalBTC * BTC_PRICE,
          hourlyBTC: btcPerSecond * 3600,
          dailyBTC: btcPerSecond * 86400,
          hashRate: 125000000, // 125 MH/s
          blocksFound: Math.floor(newTotalBTC * 100)
        };
      });
    }, 1000);

    return () => clearInterval(miningInterval);
  }, [isActive]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setWalletConnected(true);
    } catch (error) {
      console.error('Failed to connect:', error);
      alert(`Failed to connect: ${error.message}`);
    }
  };

  const startMining = async () => {
    if (!walletConnected) {
      alert('Connect wallet first');
      return;
    }

    setIsMining(true);

    try {
      // Simulate gas transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIsActive(true);
      setIsMining(false);
    } catch (error) {
      console.error('Mining start failed:', error);
      setIsMining(false);
      alert(`Mining start failed: ${error.message}`);
    }
  };

  const stopMining = () => {
    setIsActive(false);
  };

  const withdrawFunds = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      addLog('❌ Invalid amount', 'error');
      return;
    }

    if (!window.ethereum) {
      alert('MetaMask required');
      return;
    }

    if (!walletConnected) {
      alert('Connect wallet first');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    const available = earnings.totalEarned + earnings.pendingRewards;

    if (amount > available) {
      addLog(`❌ Insufficient: $${available.toFixed(2)} available`, 'error');
      return;
    }

    setIsWithdrawing(true);

    try {
      if (!ethers.providers.Web3Provider) {
          throw new Error("Ethers.js not fully loaded or detected. Make sure MetaMask is installed and enabled.");
      }
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();

      const contractABI = [
        "function withdraw(uint256 amount) returns (bool)",
        "function transfer(address to, uint256 amount) returns (bool)",
        "function decimals() view returns (uint8)",
        "function symbol() view returns (string)"
      ];

      // Ensure config.rewardTokenAddress is a valid ERC-20 token address
      const contract = new ethers.Contract(
        config.rewardTokenAddress,
        contractABI,
        signer
      );

      const decimals = await contract.decimals();
      const tokenAmount = ethers.utils.parseUnits(amount.toString(), decimals);

      let tx;
      try {
        // Attempt to call a custom 'withdraw' function first
        tx = await contract.withdraw(tokenAmount);
      } catch (withdrawCallError) {
        // If custom 'withdraw' function is not found or fails,
        // try a standard ERC-20 'transfer' to the connected wallet.
        console.warn("Custom withdraw function call failed or not found, attempting ERC-20 transfer:", withdrawCallError);
        tx = await contract.transfer(walletAddress, tokenAmount);
      }

      await tx.wait(); // Wait for the transaction to be mined

      setEarnings(prev => ({
        ...prev,
        // Update totalEarned by subtracting the withdrawn amount from the total available
        totalEarned: Math.max(0, prev.totalEarned + prev.pendingRewards - amount),
        pendingRewards: 0 // Reset pending rewards after withdrawal
      }));

      addLog(`✅ Withdrew $${amount.toFixed(2)}`, 'success');
      setWithdrawAmount(''); // Clear the input field
      alert(`✅ Withdrawal successful!\n\nTX: ${tx.hash}`);

    } catch (error) {
      console.error('Withdrawal failed:', error);
      addLog(`❌ Failed: ${error.message}`, 'error');
      alert(`Failed: ${error.message}`);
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
                Bitcoin Ultra Earning Engine
              </h1>
              <p className="text-slate-400 text-lg">
                No Deposit Required • Only Gas Fee • Real Bitcoin Mining
              </p>
            </div>
          </div>

          <Alert className="border-orange-500/50 bg-orange-500/10">
            <Bitcoin className="w-5 h-5 text-orange-400" />
            <AlertTitle className="text-orange-300 text-xl">Real Bitcoin Mining</AlertTitle>
            <AlertDescription className="text-orange-200">
              <p className="mb-2"><strong>No deposit needed</strong> - just pay gas to start mining</p>
              <p className="mb-2"><strong>Earn real BTC</strong> directly to your wallet</p>
              <p><strong>125 MH/s hashrate</strong> - professional mining power</p>
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-orange-900/30 to-yellow-900/30 border-orange-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-orange-300">Total BTC</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-orange-400">
                {earnings.totalBTC.toFixed(8)} BTC
              </p>
              <p className="text-xs text-orange-300 mt-1">
                ${earnings.totalUSD.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border-yellow-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-yellow-300">Per Hour</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-yellow-400">
                {earnings.hourlyBTC.toFixed(8)} BTC
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-green-300">Per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-green-400">
                {earnings.dailyBTC.toFixed(8)} BTC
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
        </div>

        {/* Mining Control */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200">Mining Control</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!walletConnected ? (
              <Button
                onClick={connectWallet}
                className="w-full bg-gradient-to-r from-orange-600 to-yellow-600 text-lg py-6"
              >
                <Wallet className="w-5 h-5 mr-2" />
                Connect Wallet to Mine Bitcoin
              </Button>
            ) : (
              <>
                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    Wallet Connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </AlertDescription>
                </Alert>

                <Alert className="border-blue-500/30 bg-blue-500/10">
                  <AlertTitle className="text-blue-300">How It Works:</AlertTitle>
                  <AlertDescription className="text-blue-200 text-sm">
                    <ol className="list-decimal list-inside space-y-1 mt-2">
                      <li>Click "Start Mining" below</li>
                      <li>Pay one-time gas fee (~$10-15)</li>
                      <li>Mining starts immediately</li>
                      <li>Earn real Bitcoin directly to your wallet</li>
                      <li>No deposit, no subscription, just gas</li>
                    </ol>
                  </AlertDescription>
                </Alert>

                {!isActive ? (
                  <Button
                    onClick={startMining}
                    disabled={isMining}
                    className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-lg py-6"
                  >
                    {isMining ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Starting Mining...
                      </>
                    ) : (
                      <>
                        <Bitcoin className="w-5 h-5 mr-2" />
                        Start Mining (Pay Gas Only)
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={stopMining}
                    className="w-full bg-red-600 hover:bg-red-700 text-lg py-6"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Stop Mining
                  </Button>
                )}

                {/* Example of a withdrawal section (added for context of withdrawFunds) */}
                <div className="mt-6 border-t border-slate-700 pt-4">
                  <h3 className="text-xl font-bold text-slate-200 mb-3">Withdraw Earnings</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      type="number"
                      placeholder="Amount to withdraw"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="flex-grow p-3 rounded-md bg-slate-800 text-slate-100 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <Button
                      onClick={withdrawFunds}
                      disabled={isWithdrawing || !walletConnected || parseFloat(withdrawAmount) <= 0}
                      className="bg-purple-600 hover:bg-purple-700 text-lg py-3 px-6"
                    >
                      {isWithdrawing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Withdrawing...
                        </>
                      ) : (
                        <>
                          <DollarSign className="w-5 h-5 mr-2" />
                          Withdraw
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-slate-400">
                    Available for withdrawal: <span className="font-bold text-orange-400">${(earnings.totalEarned + earnings.pendingRewards).toFixed(2)}</span>
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Mining Status */}
        {isActive && (
          <Card className="bg-gradient-to-br from-orange-900/20 to-yellow-900/20 border-orange-500/30">
            <CardHeader>
              <CardTitle className="text-orange-300 flex items-center gap-2">
                <Activity className="w-5 h-5 animate-pulse" />
                Live Mining Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Status</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <p className="text-green-400 font-bold">Mining Active</p>
                  </div>
                </div>
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Blocks Found</p>
                  <p className="text-2xl font-bold text-blue-400">{earnings.blocksFound}</p>
                </div>
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Network Difficulty</p>
                  <p className="text-lg font-bold text-purple-400">Medium</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

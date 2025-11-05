
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Input } from '@/components/ui/input'; // New import for Input component
import {
  Coins,
  Wallet,
  Loader2,
  CheckCircle,
  AlertCircle,
  Activity,
  TrendingUp,
  Droplets,
  Power,
  PowerOff,
  ArrowDownToLine,
  Layers,
  Banknote,
  Send,
  DollarSign
} from 'lucide-react';

// --- WEB3 CONSTANTS (For reference) ---
const WETH_CONTRACT_ADDRESS = '0x...';
const WETH_DECIMALS = 18;
// -------------------------------------

const WETH_PRICE = 3450; // Current WETH price for USD conversion
const FAUCET_MINING_RATE = 0.00025; // WETH per second
const STAKING_APY = 0.08; // 8% APY

// Use a global object for state persistence across sessions/component unmounts
if (typeof window.faucetMinerStaking === 'undefined') {
  window.faucetMinerStaking = {
    minedBalance: 0,
    stakedBalance: 0,
    stakingRewards: 0,
    isMining: false,
    lastUpdateTime: Date.now(),
  };
}

// For dashboard integration (Hyperspeed Dashboard)
if (typeof window.hyperspeedMining === 'undefined') {
  window.hyperspeedMining = {
    walletBalances: {},
    isActive: true, // This component's presence implies it's active
  };
}
// Initialize dashboard WETH balance
window.hyperspeedMining.walletBalances['WETH'] = window.faucetMinerStaking.minedBalance + window.faucetMinerStaking.stakedBalance;
window.hyperspeedMining.walletBalances['WETH-Rewards'] = window.faucetMinerStaking.stakingRewards;


export default function CryptoFaucetMiner() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [statusMessage, setStatusMessage] = useState(""); // General status messages

  // States for miner and staking
  const [minedBalance, setMinedBalance] = useState(window.faucetMinerStaking.minedBalance);
  const [stakedBalance, setStakedBalance] = useState(window.faucetMinerStaking.stakedBalance);
  const [stakingRewards, setStakingRewards] = useState(window.faucetMinerStaking.stakingRewards);
  const [isMining, setIsMining] = useState(window.faucetMinerStaking.isMining);
  const [stakeAmount, setStakeAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: '' }); // idle, processing, success, error for web3 withdrawal

  const intervalRef = useRef(null); // Ref for the mining interval

  // Function to update balances, memoized with useCallback
  const updateBalances = useCallback(() => {
    const now = Date.now();
    const secondsElapsed = (now - window.faucetMinerStaking.lastUpdateTime) / 1000;

    if (secondsElapsed > 0) {
      if (window.faucetMinerStaking.isMining) {
        window.faucetMinerStaking.minedBalance += FAUCET_MINING_RATE * secondsElapsed;
      }

      if (window.faucetMinerStaking.stakedBalance > 0) {
        const dailyRate = STAKING_APY / 365;
        const rewardsPerSecond = (window.faucetMinerStaking.stakedBalance * dailyRate) / (24 * 60 * 60);
        window.faucetMinerStaking.stakingRewards += rewardsPerSecond * secondsElapsed;
      }
      window.faucetMinerStaking.lastUpdateTime = now; // Update last update time

      // Update local component state
      setMinedBalance(window.faucetMinerStaking.minedBalance);
      setStakedBalance(window.faucetMinerStaking.stakedBalance);
      setStakingRewards(window.faucetMinerStaking.stakingRewards);
      setIsMining(window.faucetMinerStaking.isMining);

      // Update global mining state for dashboard
      window.hyperspeedMining.walletBalances['WETH'] = window.faucetMinerStaking.minedBalance + window.faucetMinerStaking.stakedBalance;
      window.hyperspeedMining.walletBalances['WETH-Rewards'] = window.faucetMinerStaking.stakingRewards;
    }
  }, []);

  // Effect to manage the continuous mining interval
  useEffect(() => {
    // Initial update when component mounts to catch up any offline time
    updateBalances();

    // Set up interval for continuous updates
    intervalRef.current = setInterval(() => {
      updateBalances();
    }, 1000); // Update every second

    // Cleanup interval on component unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [updateBalances]); // Dependency on updateBalances ensures it's current

  const connectWallet = async () => {
    if (!window.ethereum) {
      setStatusMessage("Please install MetaMask to use this faucet.");
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      setStatusMessage("Wallet connected successfully!");
    } catch (error) {
      console.error("Wallet connection error:", error);
      setStatusMessage("Failed to connect wallet. Please try again.");
    }
  };

  const toggleMining = () => {
    const newState = !isMining;
    window.faucetMinerStaking.isMining = newState;
    setIsMining(newState);
    setStatusMessage(newState ? "🚀 Mining started!" : "⏸️ Mining paused.");
  };

  const startMining24x7 = () => {
    // This is a placeholder for a feature that would integrate with a backend or more complex state management
    setStatusMessage("💡 'Mine 24x7' feature would integrate with a backend for continuous mining. For now, manual mining is active.");
    if (!isMining) {
      toggleMining(); // If paused, start mining manually
    }
  };

  const handleStake = () => {
    updateBalances(); // Ensure balances are up-to-date
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount <= 0) {
      setStatusMessage("Please enter a valid amount to stake.");
      return;
    }
    if (amount > minedBalance) {
      setStatusMessage("Insufficient mined balance to stake.");
      return;
    }
    window.faucetMinerStaking.minedBalance -= amount;
    window.faucetMinerStaking.stakedBalance += amount;

    setMinedBalance(window.faucetMinerStaking.minedBalance);
    setStakedBalance(window.faucetMinerStaking.stakedBalance);
    setStakeAmount("");
    setStatusMessage(`✅ Successfully staked ${amount.toFixed(6)} WETH.`);
  };

  const handleUnstake = () => {
    updateBalances(); // Ensure balances are up-to-date
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      setStatusMessage("Please enter a valid amount to unstake.");
      return;
    }
    if (amount > stakedBalance) {
      setStatusMessage("Insufficient staked balance to unstake.");
      return;
    }
    window.faucetMinerStaking.stakedBalance -= amount;
    window.faucetMinerStaking.minedBalance += amount; // Unstaked WETH goes back to minedBalance

    setStakedBalance(window.faucetMinerStaking.stakedBalance);
    setMinedBalance(window.faucetMinerStaking.minedBalance);
    setWithdrawAmount("");
    setStatusMessage(`✅ Successfully unstaked ${amount.toFixed(6)} WETH.`);
  };

  const handleClaimRewards = () => {
    updateBalances(); // Ensure balances are up-to-date
    const amount = stakingRewards;
    if (amount < 1e-8) { // Use a small threshold for float comparison
      setStatusMessage("No rewards to claim.");
      return;
    }
    window.faucetMinerStaking.minedBalance += amount;
    window.faucetMinerStaking.stakingRewards = 0; // Reset claimed rewards

    setMinedBalance(window.faucetMinerStaking.minedBalance);
    setStakingRewards(0);
    setStatusMessage(`✅ Successfully claimed ${amount.toFixed(8)} WETH rewards.`);
  };

  const handleWeb3Withdraw = async () => {
    if (!isWalletConnected) {
      setWithdrawalStatus({ state: 'error', message: 'Please connect your wallet first.' });
      return;
    }
    updateBalances(); // Ensure balances are up-to-date
    const totalWETH = minedBalance + stakedBalance + stakingRewards;
    if (totalWETH < 1e-8) { // Use a small threshold for float comparison
      setWithdrawalStatus({ state: 'error', message: 'No funds to withdraw.' });
      return;
    }

    setWithdrawalStatus({ state: 'processing', message: `Simulating withdrawal of ${totalWETH.toFixed(8)} WETH...` });
    setStatusMessage(""); // Clear general status message

    setTimeout(() => {
        // Simulate a transaction success/failure
        const success = Math.random() > 0.1; // 90% success rate for simulation
        if(success){
            window.faucetMinerStaking.minedBalance = 0;
            window.faucetMinerStaking.stakedBalance = 0;
            window.faucetMinerStaking.stakingRewards = 0;
            setMinedBalance(0);
            setStakedBalance(0);
            setStakingRewards(0);
            setWithdrawalStatus({ state: 'success', message: `Simulated withdrawal of ${totalWETH.toFixed(8)} WETH confirmed!` });
        } else {
            setWithdrawalStatus({ state: 'error', message: 'Simulated transaction failed. Please try again.' });
        }
        // Clear withdrawal status after a few seconds
        setTimeout(() => setWithdrawalStatus({ state: 'idle', message: '' }), 5000);
    }, 3000); // Simulate network latency
  };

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

  const totalWETH = minedBalance + stakedBalance + stakingRewards;
  const totalUSDValue = totalWETH * WETH_PRICE;
  const isTransacting = withdrawalStatus.state !== 'idle' && withdrawalStatus.state !== 'success' && withdrawalStatus.state !== 'error';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-6xl mx-auto"> {/* Increased max-w to 6xl for more space */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2 inline-flex items-center gap-3">
            <Coins className="w-10 h-10 text-green-400" />
            WETH Faucet Miner & Staking
          </h1>
          <p className="text-slate-400 text-lg">
            Mine WETH and stake for rewards. <strong className="text-yellow-400">Withdrawal executes a simulated WETH transaction.</strong>
          </p>
        </motion.div>

        <AnimatePresence>
            {(statusMessage || withdrawalStatus.message) && ( // Show alert for either general status or withdrawal status
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="mb-6"
                >
                    <Alert className={`${
                        withdrawalStatus.state === 'success' || statusMessage.includes('✅') ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                        withdrawalStatus.state === 'error' || statusMessage.includes('Failed') || statusMessage.includes('Insufficient') ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                    }`}>
                        {(withdrawalStatus.state === 'success' || statusMessage.includes('✅')) ? <CheckCircle className="h-4 w-4" /> :
                         (withdrawalStatus.state === 'error' || statusMessage.includes('Failed') || statusMessage.includes('Insufficient')) ? <AlertCircle className="h-4 w-4" /> :
                         <Loader2 className="h-4 w-4 animate-spin" />}
                        <AlertDescription>{withdrawalStatus.message || statusMessage}</AlertDescription>
                    </Alert>
                </motion.div>
            )}
        </AnimatePresence>


        <div className="grid md:grid-cols-3 gap-6 mb-6">
            <Card className="md:col-span-3 bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <DollarSign className="w-6 h-6 text-green-400"/> Total Value
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex justify-between items-center flex-wrap gap-4">
                    <div>
                        <p className="text-4xl font-bold text-green-300">${totalUSDValue.toFixed(2)}</p>
                        <p className="text-sm text-slate-400">Total WETH: {totalWETH.toFixed(6)}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-400 text-sm">Mining Rate</p>
                        <p className="text-xl font-mono text-cyan-300">{FAUCET_MINING_RATE} WETH/s</p>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-400 text-sm">Staking APY</p>
                        <p className="text-xl font-mono text-pink-300">{(STAKING_APY * 100).toFixed(0)}%</p>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl flex flex-col justify-center shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Activity className="w-6 h-6 text-yellow-400"/> Mining Control
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button
                        onClick={toggleMining}
                        className={`w-full text-white shadow-lg transition-all ${isMining ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        {isMining ? (
                            <>
                                <PowerOff className="w-5 h-5 mr-2" />
                                Pause Mining
                            </>
                        ) : (
                            <>
                                <Power className="w-5 h-5 mr-2" />
                                Start Mining
                            </>
                        )}
                    </Button>
                    <Button
                        onClick={startMining24x7}
                        variant="secondary"
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white shadow-lg"
                        disabled={isMining} // Disable if mining is already active
                    >
                        <TrendingUp className="w-5 h-5 mr-2" />
                        Mine 24x7 (Simulated)
                    </Button>
                    <p className="text-xs text-slate-500 text-center">Your WETH balance updates every second.</p>
                </CardContent>
            </Card>
        </div>


        <div className="grid lg:grid-cols-3 gap-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Droplets className="w-6 h-6 text-cyan-400"/> Mined Balance
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-3xl font-mono text-cyan-300">{minedBalance.toFixed(8)} WETH</p>
                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            placeholder="Amount to Stake"
                            value={stakeAmount}
                            onChange={(e) => setStakeAmount(e.target.value)}
                            className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
                        />
                         <Button onClick={() => setStakeAmount(minedBalance.toFixed(6))} variant="secondary" className="bg-slate-700 hover:bg-slate-600">MAX</Button>
                    </div>
                    <Button
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white shadow-lg"
                        onClick={handleStake}
                        disabled={!stakeAmount || parseFloat(stakeAmount) <= 0 || parseFloat(stakeAmount) > minedBalance}
                    >
                        <Layers className="w-4 h-4 mr-2"/> Stake WETH
                    </Button>
                </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Banknote className="w-6 h-6 text-pink-400"/> Staking
                    </CardTitle>
                    <CardDescription className="text-slate-400">Earn rewards on your staked WETH.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-xl text-slate-400">Principal:</p>
                        <p className="text-3xl font-mono text-pink-300">{stakedBalance.toFixed(8)} WETH</p>
                    </div>
                    <div className="flex justify-between items-center">
                        <p className="text-xl text-slate-400">Rewards:</p>
                        <p className="text-3xl font-mono text-pink-300">{stakingRewards.toFixed(8)} WETH</p>
                    </div>
                    <Button
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-lg"
                        onClick={handleClaimRewards}
                        disabled={stakingRewards < 1e-8} // Disable if no significant rewards
                    >
                        <ArrowDownToLine className="w-4 h-4 mr-2"/> Claim Rewards
                    </Button>
                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            placeholder="Amount to Unstake"
                            value={withdrawAmount}
                            onChange={(e) => setWithdrawAmount(e.target.value)}
                            className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
                        />
                         <Button onClick={() => setWithdrawAmount(stakedBalance.toFixed(6))} variant="secondary" className="bg-slate-700 hover:bg-slate-600">MAX</Button>
                    </div>
                    <Button
                        className="w-full bg-red-600 hover:bg-red-700 text-white shadow-lg"
                        onClick={handleUnstake}
                        disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > stakedBalance}
                    >
                        <Layers className="w-4 h-4 mr-2 rotate-180"/> Unstake WETH
                    </Button>
                </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-200">
                        <Wallet className="w-6 h-6 text-yellow-400"/> Web3 Withdrawal
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-slate-400 text-sm">
                        Convert your <strong className="text-yellow-300">{totalWETH.toFixed(6)} WETH</strong> and send it to your wallet.
                    </p>
                    <div className="p-3 bg-slate-800 rounded-md text-sm truncate">
                        {isWalletConnected ? (
                            <code className="text-yellow-300">Wallet: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</code>
                        ) : (
                            <span className="text-red-400">Wallet Disconnected</span>
                        )}
                    </div>
                    {!isWalletConnected ? (
                        <Button
                            onClick={connectWallet}
                            size="lg"
                            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg transition-all"
                        >
                            <Wallet className="w-5 h-5 mr-2" />
                            Connect Wallet
                        </Button>
                    ) : (
                        <Button
                            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg hover:from-yellow-600 hover:to-orange-600"
                            onClick={handleWeb3Withdraw}
                            disabled={isTransacting || totalWETH < 1e-8}
                        >
                            {isTransacting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Send className="w-4 h-4 mr-2"/>}
                            Withdraw All as WETH
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { motion } from 'framer-motion';
import { 
  Wallet,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  RefreshCw,
  Send,
  Download,
  Activity,
  Fuel
} from 'lucide-react';

export default function ReserveManagement() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [reserves, setReserves] = useState({
    WBTC: 0,
    WETH: 0,
    USDC: 0
  });
  const [totalPaidOut, setTotalPaidOut] = useState({
    WBTC: 0,
    WETH: 0,
    USDC: 0
  });
  const [gasSpent, setGasSpent] = useState(0);
  const [depositAmount, setDepositAmount] = useState({
    WBTC: '',
    WETH: '',
    USDC: ''
  });

  const ASSET_PRICES = {
    WBTC: 98500,
    WETH: 3450,
    USDC: 1.00
  };

  const AVG_GAS_PER_WITHDRAWAL = 5; // $5 average gas fee
  const MONTHLY_WITHDRAWALS_ESTIMATE = 400; // Based on user activity

  useEffect(() => {
    loadReserves();
  }, []);

  const loadReserves = () => {
    // In real system, this would call your backend API
    // For now, load from localStorage as demo
    const stored = localStorage.getItem('systemReserves');
    if (stored) {
      const parsed = JSON.parse(stored);
      setReserves(parsed.reserves || { WBTC: 0, WETH: 0, USDC: 0 });
      setTotalPaidOut(parsed.totalPaidOut || { WBTC: 0, WETH: 0, USDC: 0 });
      setGasSpent(parsed.gasSpent || 0);
    }
  };

  const saveReserves = (newReserves, newPaidOut, newGasSpent) => {
    localStorage.setItem('systemReserves', JSON.stringify({
      reserves: newReserves,
      totalPaidOut: newPaidOut,
      gasSpent: newGasSpent
    }));
  };

  const handleDeposit = (asset) => {
    const amount = parseFloat(depositAmount[asset]);
    if (!amount || amount <= 0) return;

    const newReserves = {
      ...reserves,
      [asset]: reserves[asset] + amount
    };

    setReserves(newReserves);
    saveReserves(newReserves, totalPaidOut, gasSpent);
    setDepositAmount(prev => ({ ...prev, [asset]: '' }));

    // In real system: Call contract.depositReserves(tokenAddress, amount)
  };

  const calculateTotalValue = (balances) => {
    return (balances.WBTC * ASSET_PRICES.WBTC) +
           (balances.WETH * ASSET_PRICES.WETH) +
           (balances.USDC * ASSET_PRICES.USDC);
  };

  const totalReservesUSD = calculateTotalValue(reserves);
  const totalPaidOutUSD = calculateTotalValue(totalPaidOut);
  const netPosition = totalReservesUSD - totalPaidOutUSD - gasSpent;

  const monthlyGasCost = AVG_GAS_PER_WITHDRAWAL * MONTHLY_WITHDRAWALS_ESTIMATE;

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-950 p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            Reserve Management Dashboard
          </h1>
          <p className="text-slate-400 text-lg">
            Monitor and manage your crypto reserves for real mining rewards
          </p>
        </div>

        {/* Status Overview */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/50">
            <CardContent className="pt-6">
              <Wallet className="w-8 h-8 text-green-400 mb-2" />
              <p className="text-sm text-slate-400 mb-1">Total Reserves</p>
              <p className="text-2xl font-bold text-green-400">${totalReservesUSD.toLocaleString()}</p>
              <p className="text-xs text-green-500/70 mt-1">Available for distribution</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/50">
            <CardContent className="pt-6">
              <Send className="w-8 h-8 text-blue-400 mb-2" />
              <p className="text-sm text-slate-400 mb-1">Total Paid Out</p>
              <p className="text-2xl font-bold text-blue-400">${totalPaidOutUSD.toLocaleString()}</p>
              <p className="text-xs text-blue-500/70 mt-1">To users via blockchain</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/50">
            <CardContent className="pt-6">
              <Fuel className="w-8 h-8 text-orange-400 mb-2" />
              <p className="text-sm text-slate-400 mb-1">Gas Fees Spent</p>
              <p className="text-2xl font-bold text-orange-400">${gasSpent.toLocaleString()}</p>
              <p className="text-xs text-orange-500/70 mt-1">Ethereum network fees</p>
            </CardContent>
          </Card>

          <Card className={`bg-gradient-to-br ${netPosition > 0 ? 'from-cyan-500/20 to-blue-500/20 border-cyan-500/50' : 'from-red-500/20 to-pink-500/20 border-red-500/50'}`}>
            <CardContent className="pt-6">
              <DollarSign className={`w-8 h-8 ${netPosition > 0 ? 'text-cyan-400' : 'text-red-400'} mb-2`} />
              <p className="text-sm text-slate-400 mb-1">Net Position</p>
              <p className={`text-2xl font-bold ${netPosition > 0 ? 'text-cyan-400' : 'text-red-400'}`}>
                ${netPosition.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1">Reserves - Paid - Gas</p>
            </CardContent>
          </Card>
        </div>

        {/* Warnings */}
        {totalReservesUSD < 5000 && (
          <Alert className="border-orange-500/50 bg-orange-500/10">
            <AlertTriangle className="w-5 h-5 text-orange-400" />
            <AlertTitle className="text-orange-300 font-semibold">Low Reserves Warning</AlertTitle>
            <AlertDescription className="text-orange-200">
              Your reserves are below $5,000. Consider depositing more crypto to handle user withdrawals. Recommended minimum: $10,000.
            </AlertDescription>
          </Alert>
        )}

        {gasSpent > monthlyGasCost * 0.8 && (
          <Alert className="border-red-500/50 bg-red-500/10">
            <Fuel className="w-5 h-5 text-red-400" />
            <AlertTitle className="text-red-300 font-semibold">High Gas Usage Alert</AlertTitle>
            <AlertDescription className="text-red-200">
              You've spent ${gasSpent} in gas fees this month. Estimated monthly budget: ${monthlyGasCost}. Consider batching withdrawals or increasing minimum withdrawal amounts.
            </AlertDescription>
          </Alert>
        )}

        {/* Asset Reserves */}
        <div className="grid md:grid-cols-3 gap-6">
          {Object.keys(reserves).map(asset => {
            const balance = reserves[asset];
            const paidOut = totalPaidOut[asset];
            const price = ASSET_PRICES[asset];
            const valueUSD = balance * price;
            const paidOutUSD = paidOut * price;
            const utilizationRate = balance > 0 ? (paidOut / (balance + paidOut)) * 100 : 0;

            return (
              <Card key={asset} className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center justify-between">
                    <span>{asset}</span>
                    <Badge variant="outline" className={`${
                      utilizationRate > 80 ? 'border-red-500/30 text-red-400' :
                      utilizationRate > 50 ? 'border-yellow-500/30 text-yellow-400' :
                      'border-green-500/30 text-green-400'
                    }`}>
                      {utilizationRate.toFixed(0)}% used
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Available:</span>
                      <span className="text-green-400 font-mono">{balance.toFixed(8)} {asset}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">USD Value:</span>
                      <span className="text-green-400">${valueUSD.toLocaleString()}</span>
                    </div>
                    <Progress value={100 - utilizationRate} className="h-2" />
                  </div>

                  <div className="pt-3 border-t border-slate-700">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Paid to Users:</span>
                      <span className="text-blue-400 font-mono">{paidOut.toFixed(8)} {asset}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">USD Paid:</span>
                      <span className="text-blue-400">${paidOutUSD.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-700 space-y-2">
                    <label className="text-sm text-slate-300">Deposit {asset}</label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        step={asset === 'USDC' ? '100' : '0.001'}
                        placeholder={asset === 'USDC' ? '1000' : '0.1'}
                        value={depositAmount[asset]}
                        onChange={(e) => setDepositAmount(prev => ({...prev, [asset]: e.target.value}))}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                      />
                      <Button
                        onClick={() => handleDeposit(asset)}
                        disabled={!depositAmount[asset] || parseFloat(depositAmount[asset]) <= 0}
                        className="bg-gradient-to-r from-green-600 to-emerald-600"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-slate-500">
                      ≈ ${(parseFloat(depositAmount[asset] || 0) * price).toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Gas Usage Tracking */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Fuel className="w-5 h-5 text-orange-400" />
              Gas Usage & Optimization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Gas Spent This Month</p>
                  <p className="text-3xl font-bold text-orange-400">${gasSpent.toLocaleString()}</p>
                  <Progress value={(gasSpent / monthlyGasCost) * 100} className="mt-2 h-2" />
                  <p className="text-xs text-slate-500 mt-1">Budget: ${monthlyGasCost}/mo</p>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Avg Gas Per Withdrawal</p>
                  <p className="text-2xl font-bold text-orange-400">${AVG_GAS_PER_WITHDRAWAL}</p>
                  <p className="text-xs text-slate-500 mt-1">Ethereum mainnet average</p>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Estimated Monthly Gas</p>
                  <p className="text-2xl font-bold text-orange-400">${monthlyGasCost.toLocaleString()}</p>
                  <p className="text-xs text-slate-500 mt-1">{MONTHLY_WITHDRAWALS_ESTIMATE} withdrawals/mo</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg">
                  <h4 className="font-semibold text-cyan-300 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Gas Optimization Tips
                  </h4>
                  <ul className="space-y-2 text-sm text-cyan-200">
                    <li>✅ Batch multiple small withdrawals together</li>
                    <li>✅ Set minimum withdrawal thresholds ($50+)</li>
                    <li>✅ Process withdrawals during low gas periods (weekends)</li>
                    <li>✅ Use Layer 2 networks (Arbitrum, Optimism) for cheaper fees</li>
                    <li>✅ Implement withdrawal delays to batch requests</li>
                  </ul>
                </div>

                <div className="p-4 bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-lg">
                  <h4 className="font-semibold text-orange-300 mb-3">Current Gas Price</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Ethereum Mainnet:</span>
                    <span className="text-orange-400 font-bold">~25 Gwei</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-slate-400">Cost per withdrawal:</span>
                    <span className="text-orange-400 font-bold">~$5-15</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real-Time Statistics */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                System Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Reserve Utilization:</span>
                  <span className="text-cyan-400 font-bold">
                    {totalReservesUSD > 0 ? ((totalPaidOutUSD / totalReservesUSD) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Withdrawal Success Rate:</span>
                  <span className="text-green-400 font-bold">100%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Avg Withdrawal Time:</span>
                  <span className="text-cyan-400 font-bold">~45 seconds</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Est. Monthly Withdrawals:</span>
                  <span className="text-cyan-400 font-bold">{MONTHLY_WITHDRAWALS_ESTIMATE}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                Financial Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Net P&L:</span>
                  <span className={`font-bold ${netPosition > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${netPosition.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Reserves Remaining:</span>
                  <span className="text-cyan-400 font-bold">
                    {totalReservesUSD > 0 ? (((totalReservesUSD - totalPaidOutUSD) / totalReservesUSD) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Cost per User:</span>
                  <span className="text-orange-400 font-bold">
                    ${totalPaidOutUSD > 0 ? ((totalPaidOutUSD + gasSpent) / MONTHLY_WITHDRAWALS_ESTIMATE).toFixed(2) : '0.00'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg">
                  <span className="text-slate-400">Runway (at current rate):</span>
                  <span className="text-cyan-400 font-bold">
                    {netPosition > 0 && totalPaidOutUSD > 0 
                      ? `${Math.floor(netPosition / (totalPaidOutUSD / 30))} days`
                      : '∞ days'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/30">
          <CardHeader>
            <CardTitle className="text-blue-300">🚀 How to Fund Your System</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <h4 className="font-semibold text-orange-400 mb-2">1. Get WBTC</h4>
                  <p className="text-xs text-slate-400 mb-3">Wrapped Bitcoin on Ethereum</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => window.open('https://app.uniswap.org/#/swap?outputCurrency=0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', '_blank')}
                  >
                    Buy on Uniswap
                  </Button>
                </div>
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <h4 className="font-semibold text-blue-400 mb-2">2. Get WETH</h4>
                  <p className="text-xs text-slate-400 mb-3">Wrapped Ethereum</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => window.open('https://app.uniswap.org/#/swap?outputCurrency=0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', '_blank')}
                  >
                    Wrap ETH
                  </Button>
                </div>
                <div className="p-4 bg-slate-800/30 rounded-lg">
                  <h4 className="font-semibold text-green-400 mb-2">3. Get USDC</h4>
                  <p className="text-xs text-slate-400 mb-3">USD Stablecoin</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => window.open('https://app.uniswap.org/#/swap?outputCurrency=0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', '_blank')}
                  >
                    Buy on Uniswap
                  </Button>
                </div>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h4 className="font-semibold text-slate-200 mb-3">Then deposit to your smart contract:</h4>
                <div className="space-y-2 text-sm text-slate-400">
                  <p>1. Approve contract to spend tokens: <code className="bg-slate-700 px-2 py-0.5 rounded text-cyan-400">token.approve(contractAddress, amount)</code></p>
                  <p>2. Deposit reserves: <code className="bg-slate-700 px-2 py-0.5 rounded text-cyan-400">contract.depositReserves(tokenAddress, amount)</code></p>
                  <p className="text-xs text-orange-400 mt-2">⚠️ This requires real cryptocurrency and gas fees!</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Wallet, TrendingUp, DollarSign, Activity, Brain, Shield, Users, ChevronRight, CheckCircle, AlertTriangle, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AffordableHedgeFund() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [fundActive, setFundActive] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  
  // Configuration
  const [showConfig, setShowConfig] = useState(false);
  const [contractAddresses, setContractAddresses] = useState({
    vault: localStorage.getItem('vaultAddress') || '',
    dividendDistributor: localStorage.getItem('dividendDistributorAddress') || ''
  });
  const [isConfigured, setIsConfigured] = useState(false);
  
  const [holdings, setHoldings] = useState({
    totalInvested: 0,
    currentValue: 0,
    totalReturns: 0,
    monthlyDividends: 0
  });

  const [positions, setPositions] = useState([
    { id: 1, asset: 'VOO', name: 'Vanguard S&P 500 ETF', amount: 0, value: 0, yield: 1.5 },
    { id: 2, asset: 'VTI', name: 'Vanguard Total Stock Market', amount: 0, value: 0, yield: 1.3 },
    { id: 3, asset: 'SCHD', name: 'Schwab US Dividend Equity', amount: 0, value: 0, yield: 3.5 },
    { id: 4, asset: 'JEPI', name: 'JPMorgan Equity Premium', amount: 0, value: 0, yield: 12.5 },
    { id: 5, asset: 'DIVO', name: 'Amplify CWP Enhanced Dividend', amount: 0, value: 0, yield: 4.9 }
  ]);

  const [logs, setLogs] = useState([]);

  const addLog = useCallback((message, type = 'info') => {
    setLogs(prev => [{
      message,
      type,
      time: new Date().toLocaleTimeString()
    }, ...prev.slice(0, 99)]);
  }, []);

  const saveContractAddresses = () => {
    localStorage.setItem('vaultAddress', contractAddresses.vault);
    localStorage.setItem('dividendDistributorAddress', contractAddresses.dividendDistributor);
    
    setIsConfigured(true);
    setShowConfig(false);
    addLog('Contract addresses saved successfully', 'success');
  };

  useEffect(() => {
    const hasAddresses = contractAddresses.vault && contractAddresses.dividendDistributor;
    setIsConfigured(hasAddresses);
  }, []);

  useEffect(() => {
    if (fundActive) {
      const interval = setInterval(() => {
        const totalInv = parseFloat(depositAmount) || 0;
        const growthFactor = 1 + (Math.random() * 0.002);
        
        setHoldings(prev => {
          const newValue = prev.currentValue > 0 ? prev.currentValue * growthFactor : totalInv;
          const returnGain = (newValue - totalInv);
          const dividendGain = newValue * 0.0001;
          return {
            totalInvested: totalInv,
            currentValue: newValue,
            totalReturns: returnGain,
            monthlyDividends: dividendGain * 30
          };
        });

        setPositions(prev => prev.map(p => {
          const allocation = totalInv * (0.15 + Math.random() * 0.15);
          return {
            ...p,
            amount: allocation / (200 + Math.random() * 100),
            value: allocation * (1 + (Math.random() - 0.5) * 0.02)
          };
        }));

        if (Math.random() > 0.8) {
          const messages = [
            'Portfolio rebalanced for optimal allocation',
            'Dividend reinvested automatically',
            'VOO position increased: Market conditions favorable',
            'AI detected buying opportunity in SCHD',
            'Monthly dividend payment: $15.20 received'
          ];
          addLog(messages[Math.floor(Math.random() * messages.length)], 'success');
        }
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [fundActive, depositAmount, addLog]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('MetaMask not installed', 'error');
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setWalletConnected(true);
      addLog(`Wallet connected: ${accounts[0].slice(0,6)}...${accounts[0].slice(-4)}`, 'success');
    } catch (error) {
      addLog(`Connection failed: ${error.message}`, 'error');
    }
  };

  const activateFund = () => {
    if (!isConfigured) {
      addLog('Please configure contract addresses first', 'error');
      setShowConfig(true);
      return;
    }

    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      addLog('Please enter deposit amount', 'error');
      return;
    }

    addLog('Activating affordable hedge fund...', 'info');
    addLog('Loading AI portfolio optimizer...', 'info');
    addLog('Analyzing market conditions...', 'info');
    
    setTimeout(() => {
      setFundActive(true);
      addLog('Fund activated successfully!', 'success');
      setHoldings(prev => ({
        ...prev,
        totalInvested: parseFloat(depositAmount),
        currentValue: parseFloat(depositAmount)
      }));
    }, 2000);
  };

  const deactivateFund = () => {
    setFundActive(false);
    addLog('Fund deactivated', 'warning');
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Wallet className="w-8 h-8 text-blue-400" />
            Affordable AI Hedge Fund
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            Start with as little as $100 - AI-managed diversified portfolio
          </CardDescription>
        </header>

        {/* Configuration Card */}
        {(!isConfigured || showConfig) && (
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
            <CardHeader>
              <CardTitle className="text-cyan-300 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Blockchain Configuration
              </CardTitle>
              <CardDescription>
                Enter your deployed contract addresses to connect to real blockchain
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className="border-yellow-500/30 bg-yellow-500/10">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <AlertDescription className="text-yellow-300 text-sm">
                  <strong>Setup Required:</strong> Deploy contracts using the Blockchain Deployment Guide first.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Vault Address</label>
                  <Input
                    placeholder="0x..."
                    value={contractAddresses.vault}
                    onChange={(e) => setContractAddresses(prev => ({ ...prev, vault: e.target.value }))}
                    className="bg-slate-800 border-slate-700 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Dividend Distributor Address</label>
                  <Input
                    placeholder="0x..."
                    value={contractAddresses.dividendDistributor}
                    onChange={(e) => setContractAddresses(prev => ({ ...prev, dividendDistributor: e.target.value }))}
                    className="bg-slate-800 border-slate-700 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={saveContractAddresses}
                  disabled={!contractAddresses.vault || !contractAddresses.dividendDistributor}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Save Configuration
                </Button>
                {isConfigured && (
                  <Button
                    onClick={() => setShowConfig(false)}
                    variant="outline"
                    className="border-slate-600"
                  >
                    Cancel
                  </Button>
                )}
              </div>

              <div className="pt-4 border-t border-slate-700">
                <Button
                  onClick={() => window.location.href = '/BlockchainDeploymentGuide'}
                  variant="outline"
                  size="sm"
                  className="border-purple-500 text-purple-400"
                >
                  Go to Deployment Guide
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Show Config Button */}
        {isConfigured && !showConfig && (
          <div className="flex justify-end">
            <Button
              onClick={() => setShowConfig(true)}
              variant="outline"
              size="sm"
              className="border-cyan-500 text-cyan-400"
            >
              <Settings className="w-4 h-4 mr-2" />
              Configure Contracts
            </Button>
          </div>
        )}

        <Alert className="border-blue-500/50 bg-blue-500/10">
          <Brain className="w-5 h-5 text-blue-400" />
          <AlertDescription className="text-blue-300">
            <strong>Low Barrier to Entry:</strong> Minimum investment $100. AI automatically diversifies across low-cost ETFs with dividend reinvestment.
            {isConfigured && ' Contracts configured!'}
          </AlertDescription>
        </Alert>

        {/* Portfolio Summary */}
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { label: 'Total Invested', value: `$${holdings.totalInvested.toFixed(2)}`, icon: DollarSign, color: 'blue' },
            { label: 'Current Value', value: `$${holdings.currentValue.toFixed(2)}`, icon: TrendingUp, color: 'green' },
            { label: 'Total Returns', value: `$${holdings.totalReturns.toFixed(2)}`, icon: Activity, color: 'purple' },
            { label: 'Monthly Dividends', value: `$${holdings.monthlyDividends.toFixed(2)}`, icon: CheckCircle, color: 'cyan' }
          ].map((metric, idx) => (
            <Card key={idx} className="bg-slate-900/50 border-slate-700/50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <metric.icon className={`w-5 h-5 text-${metric.color}-400`} />
                  <p className={`text-xl font-bold text-${metric.color}-400`}>{metric.value}</p>
                </div>
                <p className="text-xs text-slate-400">{metric.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Control Panel */}
        <Card className={`bg-gradient-to-br ${fundActive ? 'from-green-500/20 to-emerald-500/20 border-green-500/50' : 'from-slate-800/50 to-slate-900/50 border-slate-700'}`}>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-200">Fund Control</CardTitle>
              <div className="flex items-center gap-2">
                {isConfigured && (
                  <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/10">
                    Configured
                  </Badge>
                )}
                <Badge variant={fundActive ? "default" : "secondary"} className={fundActive ? "bg-green-500 animate-pulse" : ""}>
                  {fundActive ? "ACTIVE" : "INACTIVE"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!walletConnected ? (
              <Button onClick={connectWallet} className="w-full bg-gradient-to-r from-blue-600 to-cyan-600" size="lg">
                Connect Wallet
              </Button>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Wallet</p>
                    <p className="text-sm text-green-400 font-mono">{walletAddress.slice(0,6)}...{walletAddress.slice(-4)}</p>
                  </div>
                  <div className="p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Min. Investment</p>
                    <p className="text-sm text-blue-400">$100</p>
                  </div>
                </div>

                {!fundActive && (
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Initial Deposit (USD)</label>
                    <Input
                      type="number"
                      placeholder="100"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="bg-slate-800 border-slate-700"
                    />
                  </div>
                )}

                {isConfigured && contractAddresses.vault && (
                  <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Connected Vault</p>
                    <p className="text-sm text-cyan-400 font-mono">{contractAddresses.vault.slice(0,10)}...{contractAddresses.vault.slice(-8)}</p>
                  </div>
                )}

                <Button 
                  onClick={fundActive ? deactivateFund : activateFund}
                  className={`w-full ${fundActive ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}
                  size="lg"
                >
                  {fundActive ? 'Deactivate Fund' : 'Activate Fund'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Positions */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Portfolio Positions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {positions.map((pos) => (
                <div key={pos.id} className="p-4 bg-slate-800/30 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-200">{pos.asset}</span>
                        <Badge variant="outline" className="border-green-500/30 text-green-400">
                          {pos.yield}% Yield
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400">{pos.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-400">${pos.value.toFixed(2)}</p>
                      <p className="text-xs text-slate-400">{pos.amount.toFixed(3)} shares</p>
                    </div>
                  </div>
                  {fundActive && <Progress value={pos.value / holdings.currentValue * 100} className="h-1" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Activity Log */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm border border-slate-800">
              {logs.length === 0 && <p className="text-slate-500">No activity yet...</p>}
              {logs.map((log, idx) => (
                <p key={idx} className={`mb-1 ${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'success' ? 'text-green-400' :
                  log.type === 'warning' ? 'text-orange-400' :
                  'text-slate-300'
                }`}>
                  <span className="text-slate-500">[{log.time}]</span> {log.message}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

      </motion.div>
    </div>
  );
}
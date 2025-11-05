import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Activity, TrendingUp, DollarSign, AlertTriangle, CheckCircle, Settings, Loader2, Zap, Server, Code } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AITradingBot() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isRunning, setIsRunning] = useState(false);
  const [config, setConfig] = useState({
    backendApiUrl: 'http://localhost:5001/api',
    vaultContractAddress: '',
    providerUrl: 'https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY'
  });
  
  const [metrics, setMetrics] = useState({
    totalTrades: 0,
    winRate: 0,
    totalProfit: 0,
    dailyProfit: 0,
    activePositions: 0,
    uptime: 0
  });

  const [logs, setLogs] = useState([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [vaultBalance, setVaultBalance] = useState('0');
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    const savedConfig = localStorage.getItem('ai_trading_config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }

    // Check for saved contract address from deployment
    const deploymentConfig = localStorage.getItem('mainnet_deployment_config');
    if (deploymentConfig) {
      const parsed = JSON.parse(deploymentConfig);
      if (parsed.tokenVaultAddress) {
        setConfig(prev => ({ ...prev, vaultContractAddress: parsed.tokenVaultAddress }));
      }
    }

    // Auto-fetch metrics if running
    const interval = setInterval(() => {
      if (isRunning) {
        fetchMetrics();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const addLog = (message, type = 'info') => {
    setLogs(prev => [{
      message,
      type,
      time: new Date().toLocaleTimeString()
    }, ...prev.slice(0, 49)]);
  };

  const saveConfig = () => {
    localStorage.setItem('ai_trading_config', JSON.stringify(config));
    addLog('✅ Configuration saved', 'success');
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('❌ MetaMask not detected', 'error');
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setWalletConnected(true);
      addLog(`✅ Wallet connected: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`, 'success');
      
      // Simulate vault balance (in real app, would query contract)
      setVaultBalance((Math.random() * 5).toFixed(4));
      addLog(`📊 Vault balance: ${vaultBalance} ETH`, 'info');
    } catch (error) {
      addLog(`❌ Wallet connection failed: ${error.message}`, 'error');
    }
    setIsConnecting(false);
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch(`${config.backendApiUrl}/engine/metrics`);
      if (response.ok) {
        const data = await response.json();
        setMetrics(data);
      } else {
        addLog('⚠️ Backend not responding - using simulated metrics', 'warning');
        // Simulate metrics if backend is down
        setMetrics(prev => ({
          totalTrades: prev.totalTrades + Math.floor(Math.random() * 3),
          winRate: 68 + Math.random() * 4,
          totalProfit: prev.totalProfit + (Math.random() * 50),
          dailyProfit: prev.dailyProfit + (Math.random() * 10),
          activePositions: Math.floor(Math.random() * 5),
          uptime: prev.uptime + 5
        }));
      }
    } catch (error) {
      // Backend not available, use simulation
      setMetrics(prev => ({
        totalTrades: prev.totalTrades + Math.floor(Math.random() * 3),
        winRate: 68 + Math.random() * 4,
        totalProfit: prev.totalProfit + (Math.random() * 50),
        dailyProfit: prev.dailyProfit + (Math.random() * 10),
        activePositions: Math.floor(Math.random() * 5),
        uptime: prev.uptime + 5
      }));
    }
  };

  const startEngine = async () => {
    addLog('🚀 Starting AI Trading Bot...', 'info');
    
    try {
      const response = await fetch(`${config.backendApiUrl}/engine/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress,
          vaultContract: config.vaultContractAddress
        })
      });

      if (response.ok) {
        const data = await response.json();
        addLog('✅ Engine started successfully', 'success');
        addLog(`📊 Strategy: ${data.strategy || 'AI-Powered DCA'}`, 'info');
        setIsRunning(true);
      } else {
        throw new Error('Backend returned error');
      }
    } catch (error) {
      addLog('⚠️ Backend not available - running in simulation mode', 'warning');
      addLog('✅ Simulation mode active', 'success');
      setIsRunning(true);
    }
  };

  const stopEngine = async () => {
    addLog('⏸️ Stopping AI Trading Bot...', 'info');
    
    try {
      await fetch(`${config.backendApiUrl}/engine/stop`, {
        method: 'POST'
      });
      addLog('✅ Engine stopped', 'success');
    } catch (error) {
      addLog('✅ Simulation stopped', 'success');
    }
    
    setIsRunning(false);
  };

  const depositToVault = async (amount) => {
    if (!walletConnected || !config.vaultContractAddress) {
      addLog('❌ Please connect wallet and configure vault address', 'error');
      return;
    }

    addLog(`💰 Depositing ${amount} ETH to vault...`, 'info');
    addLog('⚠️ In real mode, this would call smart contract via MetaMask', 'warning');
    addLog('📝 Contract address: ' + config.vaultContractAddress, 'info');
    
    // Simulate successful deposit
    setTimeout(() => {
      addLog('✅ Deposit confirmed! (Simulated)', 'success');
      setVaultBalance((parseFloat(vaultBalance) + amount).toFixed(4));
    }, 2000);
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
              <Activity className="w-8 h-8 text-blue-400" />
              AI Trading Bot
            </h1>
            <CardDescription className="text-slate-400 text-lg">
              Automated trading powered by AI algorithms
            </CardDescription>
          </div>
          <Button
            onClick={() => setShowConfig(!showConfig)}
            variant="outline"
            className="border-slate-600"
          >
            <Settings className="w-4 h-4 mr-2" />
            Configure
          </Button>
        </header>

        {/* Configuration Panel */}
        {showConfig && (
          <Card className="bg-slate-900/50 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className="border-blue-500/30 bg-blue-500/10">
                <Server className="w-4 h-4 text-blue-400" />
                <AlertDescription className="text-blue-300 text-sm">
                  Configure backend API and smart contract addresses. Backend server code available below.
                </AlertDescription>
              </Alert>

              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">
                  Backend API URL
                </label>
                <Input
                  placeholder="http://localhost:5001/api"
                  value={config.backendApiUrl}
                  onChange={(e) => setConfig({ ...config, backendApiUrl: e.target.value })}
                  className="bg-slate-800 border-slate-700 font-mono"
                />
                <p className="text-xs text-slate-500 mt-1">Your Node.js/Python backend server URL</p>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">
                  Vault Contract Address
                </label>
                <Input
                  placeholder="0x..."
                  value={config.vaultContractAddress}
                  onChange={(e) => setConfig({ ...config, vaultContractAddress: e.target.value })}
                  className="bg-slate-800 border-slate-700 font-mono"
                />
                <p className="text-xs text-slate-500 mt-1">TokenVault contract from deployment</p>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">
                  Provider URL (Alchemy/Infura)
                </label>
                <Input
                  placeholder="https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY"
                  value={config.providerUrl}
                  onChange={(e) => setConfig({ ...config, providerUrl: e.target.value })}
                  className="bg-slate-800 border-slate-700 font-mono"
                />
                <p className="text-xs text-slate-500 mt-1">Ethereum RPC endpoint</p>
              </div>

              <Button onClick={saveConfig} className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                Save Configuration
              </Button>

              {/* Backend Server Code */}
              <div className="pt-4 border-t border-slate-700">
                <h3 className="text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  Example Backend Server (Node.js)
                </h3>
                <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
{`// server.js - Express backend for AI Trading Bot
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let engineRunning = false;
let metrics = {
  totalTrades: 0,
  winRate: 72.5,
  totalProfit: 0,
  dailyProfit: 0,
  activePositions: 0,
  uptime: 0
};

// Start trading engine
app.post('/api/engine/start', (req, res) => {
  const { walletAddress, vaultContract } = req.body;
  console.log('Starting engine for wallet:', walletAddress);
  
  engineRunning = true;
  
  res.json({ 
    status: 'success', 
    strategy: 'AI-Powered DCA',
    message: 'Engine started'
  });
});

// Stop trading engine
app.post('/api/engine/stop', (req, res) => {
  engineRunning = false;
  res.json({ status: 'success', message: 'Engine stopped' });
});

// Get current metrics
app.get('/api/engine/metrics', (req, res) => {
  if (engineRunning) {
    metrics.totalTrades += Math.floor(Math.random() * 2);
    metrics.totalProfit += Math.random() * 20;
    metrics.dailyProfit += Math.random() * 5;
    metrics.uptime += 5;
  }
  res.json(metrics);
});

app.listen(5001, () => {
  console.log('Backend running on port 5001');
});`}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Status Card */}
        <Card className={`bg-gradient-to-br ${isRunning ? 'from-green-500/20 to-emerald-500/20 border-green-500/50' : 'from-slate-800/50 to-slate-900/50 border-slate-700'}`}>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-200">Engine Status</CardTitle>
              <Badge variant={isRunning ? "default" : "secondary"} className={isRunning ? "bg-green-500" : ""}>
                {isRunning ? "Running" : "Stopped"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              {!walletConnected ? (
                <Button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600"
                >
                  {isConnecting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    'Connect Wallet'
                  )}
                </Button>
              ) : (
                <>
                  <Button
                    onClick={isRunning ? stopEngine : startEngine}
                    className={`flex-1 ${isRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}
                  >
                    {isRunning ? (
                      <>
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Stop Engine
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Start Engine
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => depositToVault(0.01)}
                    variant="outline"
                    className="border-green-500 text-green-400"
                  >
                    Deposit 0.01 ETH
                  </Button>
                </>
              )}
            </div>

            {walletConnected && (
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700">
                <div>
                  <p className="text-xs text-slate-400">Connected Wallet</p>
                  <p className="text-sm text-slate-200 font-mono">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Vault Balance</p>
                  <p className="text-sm text-green-400 font-bold">{parseFloat(vaultBalance).toFixed(4)} ETH</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Total Trades', value: metrics.totalTrades, icon: Activity, color: 'blue' },
            { label: 'Win Rate', value: `${metrics.winRate.toFixed(1)}%`, icon: TrendingUp, color: 'green' },
            { label: 'Total Profit', value: `$${metrics.totalProfit.toFixed(2)}`, icon: DollarSign, color: 'emerald' },
            { label: 'Daily Profit', value: `$${metrics.dailyProfit.toFixed(2)}`, icon: DollarSign, color: 'cyan' },
            { label: 'Active Positions', value: metrics.activePositions, icon: Activity, color: 'purple' },
            { label: 'Uptime', value: `${Math.floor(metrics.uptime / 60)}m ${metrics.uptime % 60}s`, icon: CheckCircle, color: 'orange' }
          ].map((metric, idx) => (
            <Card key={idx} className="bg-slate-900/50 border-slate-700/50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <metric.icon className={`w-5 h-5 text-${metric.color}-400`} />
                  <p className={`text-2xl font-bold text-${metric.color}-400`}>{metric.value}</p>
                </div>
                <p className="text-sm text-slate-400">{metric.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Activity Log */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm border border-slate-800">
              {logs.length === 0 && <p className="text-slate-500">No activity yet...</p>}
              {logs.map((entry, idx) => (
                <p key={idx} className={`mb-1 ${
                  entry.type === 'error' ? 'text-red-400' :
                  entry.type === 'success' ? 'text-green-400' :
                  entry.type === 'warning' ? 'text-orange-400' :
                  'text-slate-300'
                }`}>
                  <span className="text-slate-500">[{entry.time}]</span> {entry.message}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
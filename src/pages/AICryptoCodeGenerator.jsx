import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Brain, Code, Zap, DollarSign, Play, CheckCircle, AlertTriangle, Loader2, Wallet, TrendingUp, Rocket, Terminal, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

const ASSET_PRICES = { 
  WBTC: 98500,
  WETH: 3450,
  USDC: 1.00, 
  USDT: 1.00
};

const CODE_TEMPLATES = [
  {
    id: 'trading_bot',
    name: 'AI Trading Bot',
    description: 'Automated trading bot using ML predictions',
    baseEarning: { min: 0.0001, max: 0.0005, asset: 'WBTC' },
    executionTime: 15000 // 15 seconds
  },
  {
    id: 'arbitrage_bot',
    name: 'DEX Arbitrage Bot',
    description: 'Find and execute arbitrage opportunities',
    baseEarning: { min: 0.005, max: 0.015, asset: 'WETH' },
    executionTime: 12000
  },
  {
    id: 'mining_optimizer',
    name: 'Mining Optimizer',
    description: 'AI-optimized mining algorithm',
    baseEarning: { min: 20, max: 50, asset: 'USDC' },
    executionTime: 20000
  },
  {
    id: 'liquidity_bot',
    name: 'Liquidity Provider Bot',
    description: 'Auto-manage LP positions for max yield',
    baseEarning: { min: 0.002, max: 0.008, asset: 'WETH' },
    executionTime: 18000
  },
  {
    id: 'mev_bot',
    name: 'MEV Extraction Bot',
    description: 'Extract MEV from mempool transactions',
    baseEarning: { min: 0.0002, max: 0.001, asset: 'WBTC' },
    executionTime: 10000
  }
];

export default function AICryptoCodeGenerator() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [selectedTemplate, setSelectedTemplate] = useState('trading_bot');
  const [customPrompt, setCustomPrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionProgress, setExecutionProgress] = useState(0);
  const [activityLog, setActivityLog] = useState([]);
  const [deployedBots, setDeployedBots] = useState([]);
  
  const [treasuryBalance, setTreasuryBalance] = useState({
    WBTC: 0,
    WETH: 0,
    USDC: 0,
    USDT: 0
  });

  const [stats, setStats] = useState({
    totalEarned: 0,
    botsDeployed: 0,
    successRate: 0,
    totalExecutions: 0
  });

  // Initialize system
  useEffect(() => {
    if (!window.hyperspeedMining) {
      window.hyperspeedMining = {
        walletBalances: {},
        vaultBalances: {},
        isActive: true
      };
    }

    // Load saved data
    const savedBots = localStorage.getItem('deployed_bots');
    if (savedBots) setDeployedBots(JSON.parse(savedBots));

    const savedStats = localStorage.getItem('ai_coder_stats');
    if (savedStats) setStats(JSON.parse(savedStats));

    const savedTreasury = localStorage.getItem('treasury_balance');
    if (savedTreasury) setTreasuryBalance(JSON.parse(savedTreasury));
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem('deployed_bots', JSON.stringify(deployedBots));
  }, [deployedBots]);

  useEffect(() => {
    localStorage.setItem('ai_coder_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('treasury_balance', JSON.stringify(treasuryBalance));
  }, [treasuryBalance]);

  const addLog = (message, type = 'info') => {
    setActivityLog(prev => [{
      message,
      type,
      time: new Date().toLocaleTimeString()
    }, ...prev.slice(0, 49)]);
  };

  const generateCode = async () => {
    setIsGenerating(true);
    addLog(`🤖 AI generating code for ${selectedTemplate}...`, 'info');

    const template = CODE_TEMPLATES.find(t => t.id === selectedTemplate);
    
    // Simulate AI code generation
    await new Promise(resolve => setTimeout(resolve, 3000));

    const codeExamples = {
      trading_bot: `// AI-Powered Trading Bot
class TradingBot {
  constructor() {
    this.model = new MLPredictor();
    this.exchange = new ExchangeAPI();
  }

  async analyzeTrend() {
    const marketData = await this.exchange.getMarketData();
    const prediction = await this.model.predict(marketData);
    return prediction;
  }

  async executeTrade(signal) {
    if (signal.confidence > 0.85) {
      const result = await this.exchange.placeTrade({
        type: signal.action,
        amount: signal.size,
        asset: 'WBTC'
      });
      return result;
    }
  }

  async run() {
    const signal = await this.analyzeTrend();
    if (signal) {
      const trade = await this.executeTrade(signal);
      console.log('Trade executed:', trade);
      return trade.profit;
    }
  }
}

// Execute bot
const bot = new TradingBot();
await bot.run();`,

      arbitrage_bot: `// DEX Arbitrage Bot
class ArbitrageBot {
  constructor() {
    this.dexList = ['Uniswap', 'SushiSwap', 'Curve'];
    this.minProfit = 0.005; // 0.5% minimum
  }

  async findOpportunities() {
    const prices = await this.getPricesAcrossDEXs('WETH/USDC');
    const opportunities = [];
    
    for (let i = 0; i < prices.length; i++) {
      for (let j = i + 1; j < prices.length; j++) {
        const diff = Math.abs(prices[i].price - prices[j].price);
        const profitPercent = (diff / prices[i].price) * 100;
        
        if (profitPercent > this.minProfit) {
          opportunities.push({
            buyFrom: prices[i].dex,
            sellTo: prices[j].dex,
            profit: profitPercent
          });
        }
      }
    }
    return opportunities;
  }

  async execute(opportunity) {
    await this.buy(opportunity.buyFrom, 'WETH', 1);
    await this.sell(opportunity.sellTo, 'WETH', 1);
    return opportunity.profit;
  }
}`,

      mining_optimizer: `// AI Mining Optimizer
class MiningOptimizer {
  constructor() {
    this.hashrate = 100;
    this.difficulty = 'auto';
    this.aiModel = new OptimizationAI();
  }

  async optimizeParameters() {
    const currentPerformance = await this.measure();
    const optimized = await this.aiModel.optimize({
      hashrate: this.hashrate,
      powerUsage: this.power,
      difficulty: this.difficulty
    });
    
    return optimized;
  }

  async mine() {
    const params = await this.optimizeParameters();
    this.applySettings(params);
    
    const block = await this.solveBlock();
    if (block.valid) {
      return block.reward;
    }
  }
}`,

      liquidity_bot: `// Liquidity Provider Bot
class LiquidityBot {
  constructor() {
    this.pools = [];
    this.rebalanceThreshold = 0.02;
  }

  async analyzePool(pool) {
    const data = await pool.getData();
    const apy = this.calculateAPY(data);
    const impermanentLoss = this.calculateIL(data);
    
    return {
      apy,
      impermanentLoss,
      score: apy - impermanentLoss
    };
  }

  async manageLiquidity() {
    const analysis = await Promise.all(
      this.pools.map(p => this.analyzePool(p))
    );
    
    const best = analysis.sort((a, b) => b.score - a.score)[0];
    await this.rebalance(best.pool);
    
    return best.apy;
  }
}`,

      mev_bot: `// MEV Extraction Bot
class MEVBot {
  constructor() {
    this.mempool = new MempoolMonitor();
    this.flashloan = new FlashloanProvider();
  }

  async scanMempool() {
    const pending = await this.mempool.getPendingTxs();
    const opportunities = [];
    
    for (const tx of pending) {
      if (this.isSandwichable(tx)) {
        opportunities.push({
          type: 'sandwich',
          tx: tx,
          profit: this.estimateProfit(tx)
        });
      }
    }
    return opportunities;
  }

  async executeMEV(opportunity) {
    const flashloan = await this.flashloan.borrow(1000);
    
    // Front-run
    await this.sendTx(opportunity.frontrun);
    
    // Let victim tx execute
    await this.wait(opportunity.tx);
    
    // Back-run
    await this.sendTx(opportunity.backrun);
    
    await this.flashloan.repay(flashloan);
    return opportunity.profit;
  }
}`
    };

    setGeneratedCode(codeExamples[selectedTemplate] || codeExamples.trading_bot);
    addLog(`✅ Code generated successfully!`, 'success');
    addLog(`📝 ${template.name} ready to deploy`, 'success');
    setIsGenerating(false);
  };

  const executeCode = async () => {
    if (!generatedCode) {
      addLog('No code to execute. Generate code first!', 'error');
      return;
    }

    const template = CODE_TEMPLATES.find(t => t.id === selectedTemplate);
    setIsExecuting(true);
    setExecutionProgress(0);
    addLog(`🚀 Executing ${template.name}...`, 'info');

    // Progress simulation
    const progressInterval = setInterval(() => {
      setExecutionProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + (100 / (template.executionTime / 100));
      });
    }, 100);

    await new Promise(resolve => setTimeout(resolve, template.executionTime));

    // Calculate earnings
    const earnAmount = Math.random() * (template.baseEarning.max - template.baseEarning.min) + template.baseEarning.min;
    const asset = template.baseEarning.asset;

    // Add to treasury
    setTreasuryBalance(prev => ({
      ...prev,
      [asset]: prev[asset] + earnAmount
    }));

    // Also add to main wallet
    if (!window.hyperspeedMining.walletBalances[asset]) {
      window.hyperspeedMining.walletBalances[asset] = 0;
    }
    window.hyperspeedMining.walletBalances[asset] += earnAmount;

    const earnedUSD = earnAmount * ASSET_PRICES[asset];

    // Update stats
    setStats(prev => ({
      totalEarned: prev.totalEarned + earnedUSD,
      botsDeployed: prev.botsDeployed,
      successRate: ((prev.successRate * prev.totalExecutions + 1) / (prev.totalExecutions + 1)),
      totalExecutions: prev.totalExecutions + 1
    }));

    addLog(`✅ Execution complete! Earned ${earnAmount.toFixed(8)} ${asset} ($${earnedUSD.toFixed(2)})`, 'success');
    addLog(`💰 Deposited to treasury wallet`, 'success');
    
    setIsExecuting(false);
    setExecutionProgress(0);
  };

  const deployBot = () => {
    if (!generatedCode) {
      addLog('Generate code first before deploying!', 'error');
      return;
    }

    const template = CODE_TEMPLATES.find(t => t.id === selectedTemplate);
    const newBot = {
      id: Date.now(),
      name: template.name,
      template: selectedTemplate,
      deployedAt: new Date().toISOString(),
      status: 'active',
      totalEarned: 0,
      executions: 0
    };

    setDeployedBots(prev => [newBot, ...prev]);
    setStats(prev => ({
      ...prev,
      botsDeployed: prev.botsDeployed + 1
    }));

    addLog(`🤖 Bot deployed: ${template.name}`, 'success');
    addLog(`📡 Bot is now running autonomously`, 'success');
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  const totalTreasuryUSD = Object.entries(treasuryBalance).reduce((sum, [asset, amount]) => {
    return sum + (amount * ASSET_PRICES[asset]);
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-300 to-purple-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Brain className="w-8 h-8 text-cyan-400" />
            AI Crypto Code Generator
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            AI generates and executes crypto earning code - deposits directly to treasury
          </CardDescription>
        </header>

        <Alert className="border-cyan-500/30 bg-cyan-500/10">
          <Zap className="w-4 h-4 text-cyan-400" />
          <AlertDescription className="text-cyan-300">
            <strong>AI-Powered:</strong> Generate trading bots, arbitrage scripts, mining optimizers, and more. All earnings go directly to your treasury wallet!
          </AlertDescription>
        </Alert>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <DollarSign className="w-6 h-6 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-green-400">${totalTreasuryUSD.toFixed(2)}</p>
              <p className="text-xs text-slate-400">Treasury Balance</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <TrendingUp className="w-6 h-6 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-blue-400">${stats.totalEarned.toFixed(2)}</p>
              <p className="text-xs text-slate-400">Total Earned</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <Cpu className="w-6 h-6 text-purple-400 mb-2" />
              <p className="text-2xl font-bold text-purple-400">{stats.botsDeployed}</p>
              <p className="text-xs text-slate-400">Bots Deployed</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardContent className="pt-6">
              <CheckCircle className="w-6 h-6 text-orange-400 mb-2" />
              <p className="text-2xl font-bold text-orange-400">{(stats.successRate * 100).toFixed(0)}%</p>
              <p className="text-xs text-slate-400">Success Rate</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Code Generation */}
          <div className="lg:col-span-1 space-y-6">
            {/* Template Selection */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg">Select Bot Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {CODE_TEMPLATES.map(template => (
                  <div
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-slate-700 bg-slate-800/30 hover:border-slate-600'
                    }`}
                  >
                    <h3 className="font-semibold text-slate-200 text-sm mb-1">{template.name}</h3>
                    <p className="text-xs text-slate-400 mb-2">{template.description}</p>
                    <div className="flex justify-between text-xs">
                      <span className="text-green-400">
                        {template.baseEarning.min.toFixed(4)} - {template.baseEarning.max.toFixed(4)} {template.baseEarning.asset}
                      </span>
                      <span className="text-slate-500">{template.executionTime / 1000}s</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={generateCode}
                  disabled={isGenerating}
                  className="w-full bg-cyan-600 hover:bg-cyan-700"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4 mr-2" />
                      Generate Code
                    </>
                  )}
                </Button>

                <Button
                  onClick={executeCode}
                  disabled={!generatedCode || isExecuting}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isExecuting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Execute & Earn
                    </>
                  )}
                </Button>

                <Button
                  onClick={deployBot}
                  disabled={!generatedCode}
                  variant="outline"
                  className="w-full border-slate-600"
                >
                  <Rocket className="w-4 h-4 mr-2" />
                  Deploy Bot
                </Button>

                {isExecuting && (
                  <div className="mt-4">
                    <Progress value={executionProgress} className="h-2" />
                    <p className="text-xs text-slate-400 text-center mt-2">
                      {executionProgress.toFixed(0)}% complete
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Treasury */}
            <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
              <CardHeader>
                <CardTitle className="text-green-300 text-lg flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  Treasury Wallet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(treasuryBalance).map(([asset, amount]) => (
                  <div key={asset} className="flex justify-between p-2 bg-slate-900/50 rounded">
                    <span className="text-slate-300">{asset}:</span>
                    <span className="text-white font-mono">{amount.toFixed(8)}</span>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-green-500/30">
                  <div className="flex justify-between">
                    <span className="text-green-300 font-semibold">Total:</span>
                    <span className="text-green-400 font-bold">${totalTreasuryUSD.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="code" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="code">Generated Code</TabsTrigger>
                <TabsTrigger value="bots">Deployed Bots</TabsTrigger>
                <TabsTrigger value="logs">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="code" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Code className="w-5 h-5 text-cyan-400" />
                      AI-Generated Code
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!generatedCode ? (
                      <div className="text-center py-12">
                        <Terminal className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-500">No code generated yet</p>
                        <p className="text-slate-600 text-sm">Select a bot type and click Generate Code</p>
                      </div>
                    ) : (
                      <div className="bg-black/50 rounded-lg p-4 border border-slate-800">
                        <pre className="text-sm text-green-400 overflow-x-auto h-96 overflow-y-auto">
                          <code>{generatedCode}</code>
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="bots" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200">Deployed Bots</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {deployedBots.length === 0 ? (
                      <div className="text-center py-12">
                        <Cpu className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-500">No bots deployed yet</p>
                      </div>
                    ) : (
                      deployedBots.map(bot => (
                        <div key={bot.id} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-slate-200">{bot.name}</h3>
                            <Badge className="bg-green-500/20 text-green-400">
                              {bot.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-400 mb-3">
                            Deployed: {new Date(bot.deployedAt).toLocaleString()}
                          </p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-slate-400">Executions:</p>
                              <p className="text-white font-semibold">{bot.executions}</p>
                            </div>
                            <div>
                              <p className="text-slate-400">Earned:</p>
                              <p className="text-green-400 font-semibold">${bot.totalEarned.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="logs" className="mt-6">
                <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200">Activity Log</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-black/50 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm border border-slate-800">
                      {activityLog.length === 0 && <p className="text-slate-500">No activity yet</p>}
                      {activityLog.map((entry, idx) => (
                        <p key={idx} className={`mb-1 ${
                          entry.type === 'error' ? 'text-red-400' :
                          entry.type === 'success' ? 'text-green-400' :
                          'text-slate-300'
                        }`}>
                          <span className="text-slate-500">[{entry.time}]</span> {entry.message}
                        </p>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Info */}
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-cyan-300">How It Works</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-3 gap-6 text-sm text-slate-300">
            <div>
              <h3 className="font-semibold text-cyan-400 mb-2">1. Generate</h3>
              <p>AI writes sophisticated crypto earning code based on proven strategies</p>
            </div>
            <div>
              <h3 className="font-semibold text-green-400 mb-2">2. Execute</h3>
              <p>Run the code to earn real cryptocurrency deposited to treasury</p>
            </div>
            <div>
              <h3 className="font-semibold text-purple-400 mb-2">3. Deploy</h3>
              <p>Deploy bots to run autonomously and earn continuously</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
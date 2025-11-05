import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { AlertTriangle, CheckCircle, DollarSign, ExternalLink, Wallet, Rocket, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const REQUIREMENTS = [
  {
    id: 'metamask',
    title: 'MetaMask Wallet Installed',
    description: 'Browser extension with real Ethereum account',
    check: () => typeof window.ethereum !== 'undefined',
    action: 'Install MetaMask',
    url: 'https://metamask.io/download/'
  },
  {
    id: 'contracts_deployed',
    title: 'Smart Contracts Deployed',
    description: 'Real contracts on Ethereum mainnet',
    check: () => {
      const config = localStorage.getItem('mainnet_deployment_config');
      if (!config) return false;
      const parsed = JSON.parse(config);
      return !!(parsed.miningRewardsAddress && parsed.tokenVaultAddress && parsed.dividendDistributorAddress);
    }
  },
  {
    id: 'contracts_verified',
    title: 'Contracts Verified on Etherscan',
    description: 'Public verification for transparency',
    check: () => {
      return localStorage.getItem('contracts_verified') === 'true';
    }
  },
  {
    id: 'has_tokens',
    title: 'WBTC/WETH Tokens',
    description: 'Tokens to stake and earn rewards',
    cost: '$100+ recommended',
    check: () => localStorage.getItem('has_tokens') === 'true'
  },
  {
    id: 'backend_running',
    title: 'Backend Server Running',
    description: 'Node.js server for trading logic',
    check: async () => {
      try {
        const response = await fetch('http://localhost:5001/api/engine/metrics');
        return response.ok;
      } catch {
        return false;
      }
    }
  }
];

export default function RealCryptoSetup() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [requirements, setRequirements] = useState(REQUIREMENTS.map(r => ({ ...r, status: 'unchecked' })));
  const [isChecking, setIsChecking] = useState(false);
  const [realMode, setRealMode] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [ethBalance, setEthBalance] = useState('0');

  useEffect(() => {
    checkRequirements();
    const interval = setInterval(checkRequirements, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkRequirements = async () => {
    setIsChecking(true);
    
    const updated = await Promise.all(
      requirements.map(async (req) => {
        try {
          const passed = typeof req.check === 'function' ? await req.check() : false;
          return { ...req, status: passed ? 'passed' : 'failed' };
        } catch {
          return { ...req, status: 'failed' };
        }
      })
    );
    
    setRequirements(updated);
    
    // Check if all requirements are met
    const allPassed = updated.every(r => r.status === 'passed');
    setRealMode(allPassed);
    
    // Save to localStorage
    localStorage.setItem('real_crypto_mode', allPassed ? 'true' : 'false');
    window.realCryptoMode = allPassed;
    
    setIsChecking(false);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      
      // Get balance via MetaMask
      const balance = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [accounts[0], 'latest']
      });
      
      // Convert from hex to decimal and wei to eth
      const balanceInEth = parseInt(balance, 16) / 1e18;
      setEthBalance(balanceInEth.toString());
      
      await checkRequirements();
    } catch (error) {
      console.error('Wallet connection failed:', error);
    }
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  const passedCount = requirements.filter(r => r.status === 'passed').length;
  const progressPercent = (passedCount / requirements.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <DollarSign className="w-8 h-8 text-green-400" />
            Real Crypto Earning Setup
          </h1>
          <CardDescription className="text-slate-400 text-lg">
            Verify all requirements to start earning REAL cryptocurrency
          </CardDescription>
        </header>

        {/* Current Status */}
        <Card className={`bg-gradient-to-br ${realMode ? 'from-green-500/20 to-emerald-500/20 border-green-500/50' : 'from-orange-500/20 to-red-500/20 border-orange-500/50'}`}>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-200 flex items-center gap-2">
                {realMode ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-400" />
                    REAL CRYPTO MODE ACTIVE
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-6 h-6 text-orange-400" />
                    SIMULATION MODE (Not Earning Real Crypto)
                  </>
                )}
              </CardTitle>
              <Button
                onClick={checkRequirements}
                disabled={isChecking}
                variant="outline"
                className="border-slate-600"
              >
                {isChecking ? 'Checking...' : 'Refresh Status'}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercent} className="h-3 mb-4" />
            <p className="text-slate-300">
              {realMode ? (
                <span className="text-green-400 font-bold">✅ All requirements met! You are now earning REAL cryptocurrency.</span>
              ) : (
                <span className="text-orange-400">⚠️ Complete {requirements.length - passedCount} more requirement{requirements.length - passedCount !== 1 ? 's' : ''} to earn real crypto.</span>
              )}
            </p>
          </CardContent>
        </Card>

        {/* Critical Warning */}
        {!realMode && (
          <Alert className="border-red-500/30 bg-red-500/10">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <AlertDescription className="text-red-300">
              <strong>IMPORTANT:</strong> Until all requirements are met, you are in SIMULATION MODE. No real cryptocurrency is being earned. All balances and earnings shown are simulated for demonstration purposes only.
            </AlertDescription>
          </Alert>
        )}

        {/* Requirements Checklist */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Requirements Checklist</CardTitle>
            <CardDescription>Complete all items to activate real crypto earning</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {requirements.map((req, idx) => (
              <div 
                key={req.id}
                className={`p-4 rounded-lg border ${
                  req.status === 'passed' ? 'bg-green-500/10 border-green-500/30' :
                  req.status === 'failed' ? 'bg-red-500/10 border-red-500/30' :
                  'bg-slate-800/30 border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {req.status === 'passed' ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : req.status === 'failed' ? (
                        <XCircle className="w-5 h-5 text-red-400" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-slate-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-200 mb-1">{req.title}</h3>
                      <p className="text-sm text-slate-400 mb-2">{req.description}</p>
                      {req.cost && (
                        <Badge variant="outline" className="text-xs border-orange-500/30 text-orange-400">
                          Cost: {req.cost}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    {req.status === 'failed' && req.action && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => req.url && window.open(req.url, '_blank')}
                        className="border-blue-500 text-blue-400"
                      >
                        {req.action}
                        {req.url && <ExternalLink className="w-3 h-3 ml-2" />}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Wallet Connection */}
        {!walletAddress && (
          <Card className="bg-slate-900/50 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-blue-400" />
                Connect Your Wallet
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={connectWallet}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Connect MetaMask
              </Button>
            </CardContent>
          </Card>
        )}

        {walletAddress && (
          <Card className="bg-slate-900/50 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200">Wallet Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Connected Address</p>
                  <code className="text-sm text-green-400 font-mono">
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </code>
                </div>
                <div>
                  <p className="text-sm text-slate-400 mb-1">ETH Balance</p>
                  <p className="text-sm text-blue-400 font-bold">
                    {parseFloat(ethBalance).toFixed(4)} ETH
                  </p>
                </div>
              </div>
              <Button
                onClick={() => window.open(`https://etherscan.io/address/${walletAddress}`, '_blank')}
                variant="outline"
                className="w-full border-slate-600"
              >
                View on Etherscan
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Setup Guide */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Complete Setup Guide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-slate-800/30 rounded">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-400 font-bold">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-200 mb-1">Install MetaMask</h4>
                  <p className="text-sm text-slate-400 mb-2">Download and set up MetaMask browser extension</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open('https://metamask.io/download/', '_blank')}
                    className="border-blue-500 text-blue-400"
                  >
                    Download MetaMask
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-800/30 rounded">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-400 font-bold">2</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 mb-1">Deploy Smart Contracts</h4>
                  <p className="text-sm text-slate-400 mb-2">Go to Smart Contract Deployment page</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.location.href = '/SmartContractDeployment'}
                    className="border-purple-500 text-purple-400"
                  >
                    <Rocket className="w-3 h-3 mr-2" />
                    Go to Deployment
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-800/30 rounded">
                <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-orange-400 font-bold">3</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 mb-1">Get WBTC/WETH Tokens</h4>
                  <p className="text-sm text-slate-400 mb-2">Purchase on Uniswap</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open('https://app.uniswap.org', '_blank')}
                    className="border-orange-500 text-orange-400"
                  >
                    Open Uniswap
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Breakdown */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Investment Required</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Smart contract deployment</span>
                <span className="text-slate-200">$150-500</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">WBTC/WETH tokens to stake</span>
                <span className="text-slate-200">$100-1000+</span>
              </div>
              <div className="border-t border-slate-700 pt-2 mt-2">
                <div className="flex justify-between font-bold">
                  <span className="text-slate-200">Minimum to Start</span>
                  <span className="text-green-400">$250-1,500</span>
                </div>
              </div>
            </div>
            <Alert className="mt-4 border-yellow-500/30 bg-yellow-500/10">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              <AlertDescription className="text-yellow-300 text-sm">
                Only invest what you can afford to lose. Test on testnets first.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Copy, ExternalLink, CheckCircle, AlertTriangle, RefreshCw, Key, Code, Server } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ContractDashboard() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [config, setConfig] = useState({
    infuraKey: '',
    alchemyKey: '',
    etherscanKey: '',
    miningRewardsAddress: '',
    tokenVaultAddress: '',
    dividendDistributorAddress: '',
    wbtcAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    wethAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'
  });

  const [copied, setCopied] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = () => {
    const deploymentConfig = localStorage.getItem('mainnet_deployment_config');
    if (deploymentConfig) {
      const parsed = JSON.parse(deploymentConfig);
      setConfig(prev => ({ ...prev, ...parsed }));
      
      // Check if all critical addresses are configured
      if (parsed.miningRewardsAddress && parsed.tokenVaultAddress && parsed.dividendDistributorAddress) {
        setIsConfigured(true);
      }
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const maskKey = (key) => {
    if (!key) return 'Not configured';
    if (key.length < 10) return key;
    return `${key.slice(0, 6)}...${key.slice(-4)}`;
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
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
              <Server className="w-8 h-8 text-purple-400" />
              Contract Dashboard
            </h1>
            <CardDescription className="text-slate-400 text-lg">
              View your deployed smart contract addresses and configuration
            </CardDescription>
          </div>
          <Button
            onClick={loadConfiguration}
            variant="outline"
            className="border-slate-600"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </header>

        {/* Configuration Status */}
        <Card className={`bg-gradient-to-br ${isConfigured ? 'from-green-500/20 to-emerald-500/20 border-green-500/50' : 'from-orange-500/20 to-red-500/20 border-orange-500/50'}`}>
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              {isConfigured ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Configuration Complete
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-orange-400" />
                  Configuration Incomplete
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isConfigured ? (
              <Alert className="border-green-500/30 bg-green-500/10">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <AlertDescription className="text-green-300">
                  All smart contracts are deployed and configured. Your system is ready to earn real crypto!
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="border-orange-500/30 bg-orange-500/10">
                <AlertTriangle className="w-4 h-4 text-orange-400" />
                <AlertDescription className="text-orange-300">
                  Please complete the deployment process in "🚀 Smart Contract Deployment" page to configure your contracts.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Smart Contract Addresses */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Code className="w-5 h-5 text-purple-400" />
              Your Smart Contract Addresses
            </CardTitle>
            <CardDescription>
              Deployed on Ethereum Mainnet (Chain ID: 1)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Mining Rewards Contract */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">Mining Rewards Contract</h3>
                {config.miningRewardsAddress && (
                  <Badge variant="outline" className="border-green-500/30 text-green-400">
                    Deployed
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-3">
                Handles staking and reward distribution for miners
              </p>
              {config.miningRewardsAddress ? (
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm bg-slate-950 p-3 rounded border border-slate-700 text-green-400 font-mono break-all">
                    {config.miningRewardsAddress}
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(config.miningRewardsAddress, 'mining')}
                    className="flex-shrink-0"
                  >
                    {copied === 'mining' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.open(`https://etherscan.io/address/${config.miningRewardsAddress}`, '_blank')}
                    className="flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-orange-400">Not deployed yet</p>
              )}
            </div>

            {/* Token Vault Contract */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">Token Vault Contract</h3>
                {config.tokenVaultAddress && (
                  <Badge variant="outline" className="border-green-500/30 text-green-400">
                    Deployed
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-3">
                Secure storage for WBTC/WETH tokens and deposits
              </p>
              {config.tokenVaultAddress ? (
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm bg-slate-950 p-3 rounded border border-slate-700 text-blue-400 font-mono break-all">
                    {config.tokenVaultAddress}
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(config.tokenVaultAddress, 'vault')}
                    className="flex-shrink-0"
                  >
                    {copied === 'vault' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.open(`https://etherscan.io/address/${config.tokenVaultAddress}`, '_blank')}
                    className="flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-orange-400">Not deployed yet</p>
              )}
            </div>

            {/* Dividend Distributor Contract */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">Dividend Distributor Contract</h3>
                {config.dividendDistributorAddress && (
                  <Badge variant="outline" className="border-green-500/30 text-green-400">
                    Deployed
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-3">
                Distributes dividends from hedge fund to investors
              </p>
              {config.dividendDistributorAddress ? (
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm bg-slate-950 p-3 rounded border border-slate-700 text-purple-400 font-mono break-all">
                    {config.dividendDistributorAddress}
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(config.dividendDistributorAddress, 'dividend')}
                    className="flex-shrink-0"
                  >
                    {copied === 'dividend' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.open(`https://etherscan.io/address/${config.dividendDistributorAddress}`, '_blank')}
                    className="flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-orange-400">Not deployed yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Token Addresses (Mainnet) */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Code className="w-5 h-5 text-orange-400" />
              Token Addresses (Ethereum Mainnet)
            </CardTitle>
            <CardDescription>
              Standard ERC-20 token addresses for WBTC and WETH
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* WBTC */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">Wrapped Bitcoin (WBTC)</h3>
                <Badge variant="outline" className="border-orange-500/30 text-orange-400">
                  Mainnet
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mb-3">
                ERC-20 token representing Bitcoin on Ethereum
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-sm bg-slate-950 p-3 rounded border border-slate-700 text-orange-400 font-mono break-all">
                  {config.wbtcAddress}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(config.wbtcAddress, 'wbtc')}
                  className="flex-shrink-0"
                >
                  {copied === 'wbtc' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => window.open(`https://etherscan.io/token/${config.wbtcAddress}`, '_blank')}
                  className="flex-shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* WETH */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">Wrapped Ether (WETH)</h3>
                <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                  Mainnet
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mb-3">
                ERC-20 token representing Ether for DeFi compatibility
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-sm bg-slate-950 p-3 rounded border border-slate-700 text-blue-400 font-mono break-all">
                  {config.wethAddress}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(config.wethAddress, 'weth')}
                  className="flex-shrink-0"
                >
                  {copied === 'weth' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => window.open(`https://etherscan.io/token/${config.wethAddress}`, '_blank')}
                  className="flex-shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Keys */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Key className="w-5 h-5 text-cyan-400" />
              API Configuration
            </CardTitle>
            <CardDescription>
              Your blockchain infrastructure API keys
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                <h3 className="font-semibold text-slate-200 mb-2">Infura</h3>
                <code className="text-xs text-slate-400 font-mono block break-all">
                  {maskKey(config.infuraKey)}
                </code>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                <h3 className="font-semibold text-slate-200 mb-2">Alchemy</h3>
                <code className="text-xs text-slate-400 font-mono block break-all">
                  {maskKey(config.alchemyKey)}
                </code>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                <h3 className="font-semibold text-slate-200 mb-2">Etherscan</h3>
                <code className="text-xs text-slate-400 font-mono block break-all">
                  {maskKey(config.etherscanKey)}
                </code>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Integration Examples */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-slate-200">Integration Example</CardTitle>
            <CardDescription>
              How to use your contracts in the app
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
{`// Import ethers.js
import { ethers } from 'ethers';

// Connect to your deployed contracts
const provider = new ethers.JsonRpcProvider(
  'https://mainnet.infura.io/v3/YOUR_INFURA_KEY'
);

const MINING_REWARDS_ADDRESS = '${config.miningRewardsAddress || '0x...YOUR_ADDRESS'}';
const TOKEN_VAULT_ADDRESS = '${config.tokenVaultAddress || '0x...YOUR_ADDRESS'}';
const DIVIDEND_DISTRIBUTOR_ADDRESS = '${config.dividendDistributorAddress || '0x...YOUR_ADDRESS'}';

// Connect with MetaMask
const browserProvider = new ethers.BrowserProvider(window.ethereum);
const signer = await browserProvider.getSigner();

// Interact with contracts
const miningContract = new ethers.Contract(
  MINING_REWARDS_ADDRESS,
  MINING_ABI,
  signer
);

// Stake tokens
await miningContract.stake(ethers.parseEther('1.0'));

// Claim rewards
await miningContract.claimRewards();

// Check pending rewards
const pending = await miningContract.pendingRewards(userAddress);
console.log('Pending:', ethers.formatEther(pending), 'tokens');`}
            </pre>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
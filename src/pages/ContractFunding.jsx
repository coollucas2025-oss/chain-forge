import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, Wallet, DollarSign, TrendingUp, Shield, Zap, Copy, ExternalLink, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

// REAL CONTRACT ADDRESSES
const CONTRACTS = {
  aiDynamicFees: {
    name: 'AI Dynamic Fee Optimizer',
    address: '0x388e379769e897ea5b46324f0fba5f10c8ea86fb',
    icon: Zap,
    color: 'from-blue-500 to-cyan-500',
    fundingNeeded: false,
    fundingType: 'No initial funding required',
    description: 'Earns from user transaction fees automatically',
    howItWorks: 'Users deposit ETH → Contract charges 1-15% fee → You earn 30% of fees',
    minimumFunding: '0 ETH',
    expectedReturn: '5-10x on transaction volume'
  },
  aiYieldOptimizer: {
    name: 'AI Yield Optimizer',
    address: '0xc968c5d2fb47a9f8d7c93d7c01ed89762bf98168',
    icon: TrendingUp,
    color: 'from-purple-500 to-pink-500',
    fundingNeeded: false,
    fundingType: 'Users provide USDC deposits',
    description: 'Earns 20% of DeFi yield from user deposits',
    howItWorks: 'Users deposit USDC → AI finds best yield → You earn 20% of profits',
    minimumFunding: '0 USDC (users deposit)',
    expectedReturn: '10-20x on DeFi yields'
  },
  aiPredictivePricing: {
    name: 'AI Predictive Pricing',
    address: '0xb8a69c77fbf90461f2e15e2967141e42858c66cd',
    icon: DollarSign,
    color: 'from-orange-500 to-red-500',
    fundingNeeded: false,
    fundingType: 'No initial funding required',
    description: 'Earns 100% of subscription revenue',
    howItWorks: 'Users subscribe → AI optimizes pricing → You earn 100% of payments',
    minimumFunding: '0 ETH',
    expectedReturn: '15-30x on subscriptions'
  },
  aiRiskManager: {
    name: 'AI Risk Management',
    address: '0x5f0f8311c24ba56e717bd154c2cba039b6259f6b',
    icon: Shield,
    color: 'from-green-500 to-emerald-500',
    fundingNeeded: false,
    fundingType: 'No initial funding required',
    description: 'Earns 2% transaction fees + prevents fraud',
    howItWorks: 'Users transact → AI checks risk → You earn 2% fees + fraud protection',
    minimumFunding: '0 ETH',
    expectedReturn: 'Protection + 3-5x'
  },
  aiMarketMaker: {
    name: 'AI Market Making Bot',
    address: '0x99ee38d9c80d3790c8873566971f1615e077aef7',
    icon: TrendingUp,
    color: 'from-yellow-500 to-orange-500',
    fundingNeeded: true,
    fundingType: 'Token + ETH liquidity',
    description: 'Earns spread on every trade',
    howItWorks: 'Add liquidity → Users trade → You earn 50% of spread',
    minimumFunding: '10 ETH + tokens',
    recommendedFunding: '50 ETH + 1M tokens',
    expectedReturn: '20-50x on trading volume'
  }
};

export default function ContractFunding() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [network, setNetwork] = useState(null);
  const [balance, setBalance] = useState('0');
  const [fundingAmounts, setFundingAmounts] = useState({});
  const [fundingStatus, setFundingStatus] = useState({});

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask not installed');
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const balanceHex = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [accounts[0], 'latest']
      });

      const balanceWei = parseInt(balanceHex, 16);
      const balanceEth = (balanceWei / 1e18).toFixed(4);

      setWalletAddress(accounts[0]);
      setNetwork({ chainId: parseInt(chainId, 16) });
      setBalance(balanceEth);
      setWalletConnected(true);
    } catch (error) {
      console.error('Connection failed:', error);
    }
  };

  const fundContract = async (contractId) => {
    if (!walletConnected) {
      alert('Please connect wallet first');
      return;
    }

    const amount = fundingAmounts[contractId];
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setFundingStatus(prev => ({ ...prev, [contractId]: 'funding' }));

    try {
      const contract = CONTRACTS[contractId];
      
      // Convert ETH to Wei
      const amountWei = '0x' + Math.floor(parseFloat(amount) * 1e18).toString(16);
      
      // Send transaction
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: walletAddress,
          to: contract.address,
          value: amountWei,
          gas: '0x5208', // 21000
        }],
      });

      setFundingStatus(prev => ({ ...prev, [contractId]: 'success' }));
      
      alert(`✅ Funded ${contract.name} with ${amount} ETH!\nTransaction: ${txHash}`);
      
      // Reset after 3 seconds
      setTimeout(() => {
        setFundingStatus(prev => ({ ...prev, [contractId]: null }));
      }, 3000);

    } catch (error) {
      setFundingStatus(prev => ({ ...prev, [contractId]: 'failed' }));
      alert(`❌ Funding failed: ${error.message}`);
      
      setTimeout(() => {
        setFundingStatus(prev => ({ ...prev, [contractId]: null }));
      }, 3000);
    }
  };

  const copyAddress = (address) => {
    navigator.clipboard.writeText(address);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950 p-6 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Wallet className="w-8 h-8 text-green-400" />
            Fund Smart Contracts
          </h1>
          <p className="text-slate-400 text-lg">
            Add funds to contracts that require initial capital
          </p>
        </header>

        {/* Wallet Connection */}
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-cyan-300">Wallet Connection</CardTitle>
          </CardHeader>
          <CardContent>
            {!walletConnected ? (
              <Button 
                onClick={connectWallet}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                size="lg"
              >
                Connect MetaMask to Fund
              </Button>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Address</p>
                  <p className="text-sm text-green-400 font-mono">{walletAddress.slice(0,6)}...{walletAddress.slice(-4)}</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Balance</p>
                  <p className="text-sm text-purple-400 font-bold">{balance} ETH</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Network</p>
                  <p className="text-sm text-cyan-400">{network?.chainId === 1 ? 'Mainnet' : network?.chainId === 11155111 ? 'Sepolia' : 'Unknown'}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="w-8 h-8 text-green-400" />
                <div>
                  <h3 className="text-2xl font-bold text-white">4</h3>
                  <p className="text-sm text-slate-400">No Funding Needed</p>
                </div>
              </div>
              <p className="text-xs text-green-300 mt-2">Start earning immediately without capital</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-8 h-8 text-orange-400" />
                <div>
                  <h3 className="text-2xl font-bold text-white">1</h3>
                  <p className="text-sm text-slate-400">Requires Funding</p>
                </div>
              </div>
              <p className="text-xs text-orange-300 mt-2">Market Maker needs liquidity</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8 text-purple-400" />
                <div>
                  <h3 className="text-2xl font-bold text-white">5-50x</h3>
                  <p className="text-sm text-slate-400">Expected Returns</p>
                </div>
              </div>
              <p className="text-xs text-purple-300 mt-2">AI optimization multiplies profits</p>
            </CardContent>
          </Card>
        </div>

        {/* Contracts */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All Contracts</TabsTrigger>
            <TabsTrigger value="ready">Ready to Use</TabsTrigger>
            <TabsTrigger value="needsFunding">Needs Funding</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {Object.entries(CONTRACTS).map(([id, contract]) => {
                const IconComponent = contract.icon;
                const status = fundingStatus[id];
                
                return (
                  <Card key={id} className={`bg-slate-900/50 border ${
                    !contract.fundingNeeded ? 'border-green-500/30' : 'border-orange-500/30'
                  }`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${contract.color} flex items-center justify-center flex-shrink-0`}>
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-slate-200 text-lg mb-1">{contract.name}</CardTitle>
                            <p className="text-sm text-slate-400">{contract.description}</p>
                          </div>
                        </div>
                        {!contract.fundingNeeded && (
                          <Badge className="bg-green-500">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Ready
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-slate-800/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs text-slate-400">Contract Address</p>
                          <div className="flex gap-2">
                            <button onClick={() => copyAddress(contract.address)} className="p-1 hover:bg-slate-700 rounded">
                              <Copy className="w-3 h-3 text-cyan-400" />
                            </button>
                            <button onClick={() => window.open(`https://etherscan.io/address/${contract.address}`, '_blank')} className="p-1 hover:bg-slate-700 rounded">
                              <ExternalLink className="w-3 h-3 text-blue-400" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-green-400 font-mono break-all">{contract.address}</p>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Funding Type:</span>
                          <span className={contract.fundingNeeded ? 'text-orange-400' : 'text-green-400'}>{contract.fundingType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Min. Funding:</span>
                          <span className="text-white font-semibold">{contract.minimumFunding}</span>
                        </div>
                        {contract.recommendedFunding && (
                          <div className="flex justify-between">
                            <span className="text-slate-400">Recommended:</span>
                            <span className="text-purple-400">{contract.recommendedFunding}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-slate-400">Expected Return:</span>
                          <span className="text-green-400 font-bold">{contract.expectedReturn}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                        <p className="text-xs text-blue-300 font-semibold mb-1">How It Works:</p>
                        <p className="text-xs text-slate-300">{contract.howItWorks}</p>
                      </div>

                      {contract.fundingNeeded && (
                        <div className="space-y-3">
                          <div>
                            <label className="text-sm text-slate-300 mb-2 block">Amount (ETH)</label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="10.0"
                              value={fundingAmounts[id] || ''}
                              onChange={(e) => setFundingAmounts(prev => ({ ...prev, [id]: e.target.value }))}
                              className="bg-slate-800 border-slate-700 text-white"
                            />
                          </div>
                          <Button
                            onClick={() => fundContract(id)}
                            disabled={!walletConnected || status === 'funding'}
                            className="w-full bg-gradient-to-r from-orange-600 to-red-600"
                          >
                            {status === 'funding' ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : status === 'success' ? (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Funded!
                              </>
                            ) : (
                              <>
                                <DollarSign className="w-4 h-4 mr-2" />
                                Fund Contract
                              </>
                            )}
                          </Button>
                        </div>
                      )}

                      {!contract.fundingNeeded && (
                        <Alert className="border-green-500/30 bg-green-500/10">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <AlertDescription className="text-green-300 text-xs">
                            ✅ This contract is ready to use! No initial funding required - start earning immediately.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="ready" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {Object.entries(CONTRACTS).filter(([_, contract]) => !contract.fundingNeeded).map(([id, contract]) => {
                const IconComponent = contract.icon;
                return (
                  <Card key={id} className="bg-slate-900/50 border-green-500/30">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${contract.color} flex items-center justify-center`}>
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-slate-200 text-lg">{contract.name}</CardTitle>
                          <Badge className="bg-green-500 mt-1">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Ready to Earn
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-400 mb-3">{contract.description}</p>
                      <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                        <p className="text-xs text-green-400 font-semibold">🎉 {contract.howItWorks}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="needsFunding" className="mt-6">
            <div className="grid md:grid-cols-1 gap-6">
              {Object.entries(CONTRACTS).filter(([_, contract]) => contract.fundingNeeded).map(([id, contract]) => {
                const IconComponent = contract.icon;
                const status = fundingStatus[id];
                
                return (
                  <Card key={id} className="bg-slate-900/50 border-orange-500/30">
                    <CardHeader>
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${contract.color} flex items-center justify-center flex-shrink-0`}>
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-slate-200 text-xl mb-2">{contract.name}</CardTitle>
                          <p className="text-slate-400 mb-3">{contract.description}</p>
                          
                          <div className="grid md:grid-cols-3 gap-4 mb-4">
                            <div className="p-3 bg-slate-800/30 rounded-lg">
                              <p className="text-xs text-slate-400 mb-1">Minimum</p>
                              <p className="text-sm text-white font-bold">{contract.minimumFunding}</p>
                            </div>
                            <div className="p-3 bg-slate-800/30 rounded-lg">
                              <p className="text-xs text-slate-400 mb-1">Recommended</p>
                              <p className="text-sm text-purple-400 font-bold">{contract.recommendedFunding}</p>
                            </div>
                            <div className="p-3 bg-slate-800/30 rounded-lg">
                              <p className="text-xs text-slate-400 mb-1">Expected Return</p>
                              <p className="text-sm text-green-400 font-bold">{contract.expectedReturn}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                        <p className="text-sm text-blue-300 font-semibold mb-2">💡 How It Works:</p>
                        <p className="text-sm text-slate-300">{contract.howItWorks}</p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-slate-300 mb-2 block">Amount (ETH)</label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder={contract.minimumFunding}
                            value={fundingAmounts[id] || ''}
                            onChange={(e) => setFundingAmounts(prev => ({ ...prev, [id]: e.target.value }))}
                            className="bg-slate-800 border-slate-700 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-slate-300 mb-2 block">&nbsp;</label>
                          <Button
                            onClick={() => fundContract(id)}
                            disabled={!walletConnected || status === 'funding'}
                            className="w-full bg-gradient-to-r from-orange-600 to-red-600"
                          >
                            {status === 'funding' ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : status === 'success' ? (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Funded!
                              </>
                            ) : (
                              <>
                                <DollarSign className="w-4 h-4 mr-2" />
                                Fund Contract
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-800/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs text-slate-400">Contract Address</p>
                          <div className="flex gap-2">
                            <button onClick={() => copyAddress(contract.address)} className="p-1 hover:bg-slate-700 rounded">
                              <Copy className="w-3 h-3 text-cyan-400" />
                            </button>
                            <button onClick={() => window.open(`https://etherscan.io/address/${contract.address}`, '_blank')} className="p-1 hover:bg-slate-700 rounded">
                              <ExternalLink className="w-3 h-3 text-blue-400" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-green-400 font-mono break-all">{contract.address}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

        {/* Guide */}
        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-purple-300">Funding Guide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-slate-200 mb-2">4 Contracts Need No Funding:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-400">
                <li><strong>AI Dynamic Fees:</strong> Earns from user deposits automatically</li>
                <li><strong>AI Yield Optimizer:</strong> Users deposit USDC (you don't need to)</li>
                <li><strong>AI Predictive Pricing:</strong> Earns from subscriptions</li>
                <li><strong>AI Risk Manager:</strong> Earns from transaction fees</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-200 mb-2">1 Contract Needs Liquidity:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-400">
                <li><strong>AI Market Maker:</strong> Requires token + ETH to provide liquidity</li>
                <li>Minimum: 10 ETH + tokens</li>
                <li>Recommended: 50 ETH + 1M tokens for optimal trading</li>
                <li>Returns: 20-50x on trading volume</li>
              </ul>
            </div>

            <Alert className="border-green-500/30 bg-green-500/10">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <AlertDescription className="text-green-300 text-sm">
                <strong>💡 Pro Tip:</strong> Start with the 4 no-funding contracts to earn immediately, then use profits to fund the Market Maker for maximum returns!
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

      </motion.div>
    </div>
  );
}
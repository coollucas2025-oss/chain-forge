import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Rocket, 
  Code, 
  Shield, 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  Terminal,
  FileCode,
  Copy,
  ExternalLink,
  Zap,
  PlayCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function ProductionReadyGuide() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [copied, setCopied] = useState('');

  const copyCode = (code, name) => {
    navigator.clipboard.writeText(code);
    setCopied(name);
    setTimeout(() => setCopied(''), 2000);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Rocket className="w-8 h-8 text-purple-400" />
            Complete Production Setup Guide
          </h1>
          <p className="text-slate-400 text-lg">
            Step-by-step instructions to deploy REAL smart contracts with actual transactions
          </p>
        </header>

        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <AlertDescription className="text-green-300">
            <strong>✅ Complete System:</strong> This guide includes ALL code, scripts, and instructions needed for production deployment with real blockchain transactions.
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 text-sm">Phase 1: Setup</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-3">
                <Terminal className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-200 mb-2">Development Environment</h3>
              <p className="text-sm text-slate-400">Install tools and configure project</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 text-sm">Phase 2: Deploy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-3">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-200 mb-2">Blockchain Deployment</h3>
              <p className="text-sm text-slate-400">Deploy to testnet and mainnet</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 text-sm">Phase 3: Integrate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-3">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-200 mb-2">Frontend Connection</h3>
              <p className="text-sm text-slate-400">Connect React app to contract</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
          <CardHeader>
            <CardTitle className="text-blue-300 flex items-center gap-2">
              <FileCode className="w-5 h-5" />
              Quick Start: 6 Simple Steps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-blue-500">1</Badge>
                    <h4 className="font-semibold text-slate-200">Install Hardhat</h4>
                  </div>
                  <code className="text-xs text-green-400">npm install --save-dev hardhat</code>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-blue-500">2</Badge>
                    <h4 className="font-semibold text-slate-200">Create Contract</h4>
                  </div>
                  <code className="text-xs text-green-400">Copy smart contract code</code>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-blue-500">3</Badge>
                    <h4 className="font-semibold text-slate-200">Get Testnet ETH</h4>
                  </div>
                  <code className="text-xs text-green-400">sepoliafaucet.com</code>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-blue-500">4</Badge>
                    <h4 className="font-semibold text-slate-200">Deploy Contract</h4>
                  </div>
                  <code className="text-xs text-green-400">npm run deploy:sepolia</code>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-blue-500">5</Badge>
                    <h4 className="font-semibold text-slate-200">Connect Frontend</h4>
                  </div>
                  <code className="text-xs text-green-400">Update CONTRACT_ADDRESS</code>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-blue-500">6</Badge>
                    <h4 className="font-semibold text-slate-200">Test & Launch</h4>
                  </div>
                  <code className="text-xs text-green-400">Start earning real crypto!</code>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Link to={createPageUrl("SmartContractCodes")}>
            <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white" size="lg">
              <Code className="w-5 h-5 mr-2" />
              View All Smart Contract Codes
            </Button>
          </Link>
          <Link to={createPageUrl("BlockchainDeploymentGuide")}>
            <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white" size="lg">
              <Rocket className="w-5 h-5 mr-2" />
              Complete Deployment Instructions
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-slate-800">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="deploy">Deploy</TabsTrigger>
            <TabsTrigger value="integrate">Integrate</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-green-400" />
                  What You'll Build
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <h4 className="font-bold text-green-300 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Real Functionality
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>✅ Actual smart contracts on Ethereum</li>
                      <li>✅ Real blockchain transactions</li>
                      <li>✅ Real cryptocurrency earnings</li>
                      <li>✅ Real withdrawals to wallet</li>
                      <li>✅ Verifiable on Etherscan</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <h4 className="font-bold text-blue-300 mb-3 flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Security Features
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>✅ ReentrancyGuard protection</li>
                      <li>✅ Access control (Ownable)</li>
                      <li>✅ Integer overflow prevention</li>
                      <li>✅ Secure withdrawal patterns</li>
                      <li>✅ OpenZeppelin standards</li>
                    </ul>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <h4 className="font-bold text-slate-200 mb-3">📋 System Architecture</h4>
                  <div className="space-y-3 text-sm text-slate-300">
                    <div className="flex items-start gap-3">
                      <Badge className="mt-1">1</Badge>
                      <div>
                        <strong>Smart Contract (Solidity):</strong> Deployed on Ethereum, handles all blockchain logic
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Badge className="mt-1">2</Badge>
                      <div>
                        <strong>Frontend (React + ethers.js):</strong> User interface that connects to MetaMask
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Badge className="mt-1">3</Badge>
                      <div>
                        <strong>MetaMask:</strong> User's wallet for signing transactions
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Badge className="mt-1">4</Badge>
                      <div>
                        <strong>Ethereum Network:</strong> Where all transactions are recorded
                      </div>
                    </div>
                  </div>
                </div>

                <Alert className="border-yellow-500/50 bg-yellow-500/10">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <AlertDescription className="text-yellow-300">
                    <strong>⚠️ Important:</strong> This is REAL blockchain development. You'll be deploying actual contracts that handle real cryptocurrency. Always test thoroughly on testnet before considering mainnet deployment.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="setup">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-blue-400" />
                  Development Setup (15 minutes)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Prerequisites</h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>✅ Node.js 16+ installed</li>
                      <li>✅ MetaMask browser extension</li>
                      <li>✅ Basic terminal/command line knowledge</li>
                      <li>✅ Code editor (VS Code recommended)</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Quick Installation</h4>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 space-y-1">
                      <div>mkdir blockchain-earning-platform</div>
                      <div>cd blockchain-earning-platform</div>
                      <div>npm init -y</div>
                      <div>npm install --save-dev hardhat</div>
                      <div>npm install @openzeppelin/contracts</div>
                      <div>npx hardhat init</div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Required API Keys</h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-slate-300 font-semibold mb-1">Infura RPC URL:</p>
                        <a href="https://infura.io" target="_blank" className="text-blue-400 hover:underline flex items-center gap-1">
                          https://infura.io <ExternalLink className="w-3 h-3" />
                        </a>
                        <p className="text-slate-500 text-xs mt-1">Free tier: 100K requests/day</p>
                      </div>
                      <div>
                        <p className="text-slate-300 font-semibold mb-1">Etherscan API Key:</p>
                        <a href="https://etherscan.io/myapikey" target="_blank" className="text-blue-400 hover:underline flex items-center gap-1">
                          https://etherscan.io/myapikey <ExternalLink className="w-3 h-3" />
                        </a>
                        <p className="text-slate-500 text-xs mt-1">For contract verification</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Alert className="border-blue-500/50 bg-blue-500/10">
                  <CheckCircle className="w-5 h-5 text-blue-400" />
                  <AlertDescription className="text-blue-300">
                    <strong>Next:</strong> Visit the <Link to={createPageUrl("SmartContractCodes")} className="underline">Smart Contract Codes</Link> page to get the complete contract code.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deploy">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-orange-400" />
                  Deployment Process (20 minutes)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 1: Get Testnet ETH</h4>
                    <p className="text-sm text-slate-300 mb-2">You need Sepolia testnet ETH (free):</p>
                    <ul className="space-y-2 text-sm text-slate-400">
                      <li>• Visit <a href="https://sepoliafaucet.com" target="_blank" className="text-blue-400 hover:underline">sepoliafaucet.com</a></li>
                      <li>• Or <a href="https://faucets.chain.link/sepolia" target="_blank" className="text-blue-400 hover:underline">faucets.chain.link/sepolia</a></li>
                      <li>• Connect MetaMask and request 0.5-1 ETH</li>
                      <li>• Wait 1-2 minutes for delivery</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 2: Compile & Deploy</h4>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 space-y-1">
                      <div># Compile contract</div>
                      <div>npx hardhat compile</div>
                      <div></div>
                      <div># Deploy to Sepolia testnet</div>
                      <div>npx hardhat run scripts/deploy.js --network sepolia</div>
                    </div>
                    <p className="text-sm text-slate-400 mt-2">
                      ⏳ Takes 2-3 minutes. You'll see the contract address when complete.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 3: Verify on Etherscan</h4>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
                    </div>
                    <p className="text-sm text-slate-400 mt-2">
                      ✅ Check on <a href="https://sepolia.etherscan.io" target="_blank" className="text-blue-400 hover:underline">sepolia.etherscan.io</a>
                    </p>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 4: Fund Reward Pool</h4>
                    <p className="text-sm text-slate-300 mb-2">Send testnet ETH to your contract to fund rewards:</p>
                    <ul className="space-y-1 text-sm text-slate-400">
                      <li>• Open MetaMask</li>
                      <li>• Send 0.1-1 ETH to your contract address</li>
                      <li>• This becomes the reward pool for users</li>
                    </ul>
                  </div>
                </div>

                <Alert className="border-green-500/50 bg-green-500/10">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <AlertDescription className="text-green-300">
                    <strong>Success!</strong> Your contract is now deployed and ready. Visit the <Link to={createPageUrl("BlockchainDeploymentGuide")} className="underline">Deployment Guide</Link> for detailed instructions.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integrate">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Code className="w-5 h-5 text-green-400" />
                  Frontend Integration (15 minutes)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h4 className="font-bold text-blue-300 mb-3">Integration Steps</h4>
                  <ol className="space-y-3 text-sm text-slate-300 list-decimal list-inside">
                    <li>Install ethers.js in your React project: <code className="bg-slate-800 px-2 py-1 rounded">npm install ethers@6</code></li>
                    <li>Copy your deployed contract address from deployment output</li>
                    <li>Create a new file: <code className="bg-slate-800 px-2 py-1 rounded">src/contractIntegration.js</code></li>
                    <li>Paste the contract integration code (from Smart Contract Codes page)</li>
                    <li>Update CONTRACT_ADDRESS with your deployed address</li>
                    <li>Import and use in your React components</li>
                  </ol>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <h4 className="font-bold text-slate-200 mb-3">Replace Simulated Functions</h4>
                  <div className="space-y-3 text-sm">
                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <p className="text-red-400 mb-1">❌ Remove:</p>
                        <code className="block bg-slate-900 p-2 rounded text-xs">const earnings = 0.000007;</code>
                      </div>
                      <div>
                        <p className="text-green-400 mb-1">✅ Replace with:</p>
                        <code className="block bg-slate-900 p-2 rounded text-xs">await contract.processBlocks();</code>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                  <h4 className="font-bold text-slate-200 mb-3">Example Usage</h4>
                  <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 space-y-1">
                    <div>{'// Initialize contract'}</div>
                    <div>{'const contract = new RealEarningContract(provider, signer);'}</div>
                    <div></div>
                    <div>{'// Start mining'}</div>
                    <div>{'await contract.startMining();'}</div>
                    <div></div>
                    <div>{'// Process blocks'}</div>
                    <div>{'await contract.processBlocks();'}</div>
                    <div></div>
                    <div>{'// Withdraw'}</div>
                    <div>{'await contract.withdraw(amount);'}</div>
                  </div>
                </div>

                <Alert className="border-purple-500/50 bg-purple-500/10">
                  <Zap className="w-5 h-5 text-purple-400" />
                  <AlertDescription className="text-purple-300">
                    <strong>Pro Tip:</strong> All contract methods return real transaction receipts. Use them to show transaction hashes and links to Etherscan.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="costs">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-yellow-400" />
                  Cost Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <h4 className="font-bold text-green-300 mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Testnet (FREE)
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-300">Contract Deployment</span>
                        <span className="text-green-400 font-bold">$0</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Testing & Transactions</span>
                        <span className="text-green-400 font-bold">$0</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Etherscan Verification</span>
                        <span className="text-green-400 font-bold">$0</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Testnet ETH</span>
                        <span className="text-green-400 font-bold">$0</span>
                      </div>
                      <div className="border-t border-slate-700 pt-2 mt-2">
                        <div className="flex justify-between font-bold text-lg">
                          <span className="text-slate-200">Total:</span>
                          <span className="text-green-400">$0</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-4">
                      ✅ Perfect for learning and testing. Use testnet as long as you want!
                    </p>
                  </div>

                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <h4 className="font-bold text-yellow-300 mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Mainnet (REAL MONEY)
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-300">Contract Deployment</span>
                        <span className="text-yellow-400 font-bold">$50-200</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Professional Audit</span>
                        <span className="text-orange-400 font-bold">$5K-50K</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Reward Pool Funding</span>
                        <span className="text-red-400 font-bold">$30K-300K</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Insurance (annual)</span>
                        <span className="text-yellow-400 font-bold">$5K-20K</span>
                      </div>
                      <div className="border-t border-slate-700 pt-2 mt-2">
                        <div className="flex justify-between font-bold text-lg">
                          <span className="text-slate-200">Total:</span>
                          <span className="text-orange-400">$40K-370K+</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-4">
                      ⚠️ Mainnet requires significant capital and professional security review.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                  <h4 className="font-bold text-purple-300 mb-3">Alternative: Layer 2 Solutions</h4>
                  <p className="text-sm text-slate-300 mb-3">
                    Consider deploying to Layer 2 networks for 90-99% lower costs:
                  </p>
                  <div className="grid md:grid-cols-3 gap-3 text-sm">
                    <div className="p-3 bg-slate-800/30 rounded">
                      <p className="font-semibold text-slate-200">Polygon</p>
                      <p className="text-xs text-slate-400">~$1-5 deployment</p>
                    </div>
                    <div className="p-3 bg-slate-800/30 rounded">
                      <p className="font-semibold text-slate-200">Arbitrum</p>
                      <p className="text-xs text-slate-400">~$5-20 deployment</p>
                    </div>
                    <div className="p-3 bg-slate-800/30 rounded">
                      <p className="font-semibold text-slate-200">Optimism</p>
                      <p className="text-xs text-slate-400">~$5-20 deployment</p>
                    </div>
                  </div>
                </div>

                <Alert className="border-cyan-500/50 bg-cyan-500/10">
                  <Zap className="w-5 h-5 text-cyan-400" />
                  <AlertDescription className="text-cyan-300">
                    <strong>💡 Recommendation:</strong> Start on testnet, then consider Layer 2 for production. Only move to Ethereum mainnet if you have significant funding and user demand.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-red-500/30">
          <CardHeader>
            <CardTitle className="text-red-300 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              ⚠️ Critical Security Warnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-slate-300">
              <p>🔒 <strong>NEVER deploy to mainnet without a professional security audit</strong> - Audits cost $5K-50K but prevent million-dollar hacks.</p>
              <p>⚡ <strong>Always test on testnet for at least 2-4 weeks</strong> - Find bugs before they cost real money.</p>
              <p>💰 <strong>Start with small reward pools</strong> - Don't fund with more than you can afford to lose.</p>
              <p>📜 <strong>Ensure legal compliance</strong> - Cryptocurrency regulations vary by country.</p>
              <p>🛡️ <strong>Consider smart contract insurance</strong> - Protect against exploits and bugs.</p>
              <p>👥 <strong>Have an emergency response plan</strong> - Know what to do if something goes wrong.</p>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          <Link to={createPageUrl("SmartContractCodes")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-blue-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-3">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-slate-200 mb-2">View Contract Codes</h3>
                <p className="text-sm text-slate-400">See all production-ready smart contract code</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("BlockchainDeploymentGuide")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-purple-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-3">
                  <Rocket className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-slate-200 mb-2">Deployment Guide</h3>
                <p className="text-sm text-slate-400">Step-by-step deployment instructions</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("Dashboard")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-green-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-3">
                  <PlayCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-slate-200 mb-2">Back to Dashboard</h3>
                <p className="text-sm text-slate-400">Return to main dashboard</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
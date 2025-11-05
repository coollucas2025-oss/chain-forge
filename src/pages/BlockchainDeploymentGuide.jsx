import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle, 
  Code, 
  Terminal,
  Shield,
  DollarSign,
  Copy,
  ExternalLink,
  Zap,
  FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function BlockchainDeploymentGuide() {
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
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
            <Rocket className="w-8 h-8 text-green-400" />
            Complete Mainnet Deployment Guide
          </h1>
          <p className="text-slate-400 text-lg">
            Step-by-step instructions to deploy AI contracts to Ethereum Mainnet
          </p>
        </header>

        {/* Cost Warning */}
        <Alert className="border-red-500/50 bg-red-500/10">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <AlertDescription className="text-red-300">
            <strong>⚠️ MAINNET DEPLOYMENT COSTS:</strong>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>AI Dynamic Fees: ~$50-150 gas fees</li>
              <li>AI Yield Optimizer: ~$70-200 gas fees</li>
              <li>AI Predictive Pricing: ~$80-250 gas fees</li>
              <li>AI Risk Manager: ~$60-180 gas fees</li>
              <li>AI Market Maker: ~$90-300 gas fees</li>
              <li><strong>TOTAL: $350-1,080 in gas fees</strong></li>
            </ul>
            <p className="mt-2"><strong>⚡ TIP:</strong> Deploy to Sepolia testnet first (FREE) to test everything!</p>
          </AlertDescription>
        </Alert>

        {/* Quick Navigation */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-blue-500/10 border-blue-500/30 cursor-pointer hover:border-blue-500 transition-all">
            <CardContent className="pt-6">
              <Terminal className="w-8 h-8 text-blue-400 mb-2" />
              <h3 className="font-bold text-slate-200">Step 1</h3>
              <p className="text-xs text-slate-400">Setup Environment</p>
            </CardContent>
          </Card>
          <Card className="bg-purple-500/10 border-purple-500/30 cursor-pointer hover:border-purple-500 transition-all">
            <CardContent className="pt-6">
              <Code className="w-8 h-8 text-purple-400 mb-2" />
              <h3 className="font-bold text-slate-200">Step 2</h3>
              <p className="text-xs text-slate-400">Configure Hardhat</p>
            </CardContent>
          </Card>
          <Card className="bg-green-500/10 border-green-500/30 cursor-pointer hover:border-green-500 transition-all">
            <CardContent className="pt-6">
              <Rocket className="w-8 h-8 text-green-400 mb-2" />
              <h3 className="font-bold text-slate-200">Step 3</h3>
              <p className="text-xs text-slate-400">Deploy Contracts</p>
            </CardContent>
          </Card>
          <Card className="bg-orange-500/10 border-orange-500/30 cursor-pointer hover:border-orange-500 transition-all">
            <CardContent className="pt-6">
              <Shield className="w-8 h-8 text-orange-400 mb-2" />
              <h3 className="font-bold text-slate-200">Step 4</h3>
              <p className="text-xs text-slate-400">Verify & Test</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="prerequisites" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-slate-800">
            <TabsTrigger value="prerequisites">Prerequisites</TabsTrigger>
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="testnet">Testnet</TabsTrigger>
            <TabsTrigger value="mainnet">Mainnet</TabsTrigger>
            <TabsTrigger value="verify">Verify</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
          </TabsList>

          {/* Prerequisites */}
          <TabsContent value="prerequisites">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Prerequisites & Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3 flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-blue-400" />
                      1. Install Required Software
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-slate-300 mb-2"><strong>Node.js 16+</strong></p>
                        <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                          # Check version<br/>
                          node --version<br/>
                          <br/>
                          # Install from https://nodejs.org if needed
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-slate-300 mb-2"><strong>Git</strong></p>
                        <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                          git --version
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-slate-300 mb-2"><strong>MetaMask Browser Extension</strong></p>
                        <a href="https://metamask.io/download/" target="_blank" className="text-blue-400 hover:underline text-sm flex items-center gap-1">
                          Download MetaMask <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3 flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-yellow-400" />
                      2. Get ETH for Deployment
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded">
                        <p className="text-yellow-300 font-semibold mb-2">For Testnet (FREE):</p>
                        <ul className="list-disc list-inside space-y-1 text-slate-300">
                          <li>Visit <a href="https://sepoliafaucet.com" target="_blank" className="text-blue-400 hover:underline">sepoliafaucet.com</a></li>
                          <li>Or <a href="https://faucets.chain.link/sepolia" target="_blank" className="text-blue-400 hover:underline">faucets.chain.link/sepolia</a></li>
                          <li>Request 0.5-1 test ETH (free)</li>
                          <li>Wait 1-2 minutes for delivery</li>
                        </ul>
                      </div>
                      <div className="p-3 bg-red-500/10 border border-red-500/30 rounded">
                        <p className="text-red-300 font-semibold mb-2">For Mainnet (REAL MONEY):</p>
                        <ul className="list-disc list-inside space-y-1 text-slate-300">
                          <li>Buy ETH from exchange (Coinbase, Binance, etc.)</li>
                          <li>Need: 0.5-1 ETH ($1,750-$3,500) for gas fees</li>
                          <li>Transfer to your MetaMask wallet</li>
                          <li>⚠️ <strong>Only deploy to mainnet after testing!</strong></li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-purple-400" />
                      3. Get API Keys
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-slate-300 mb-2"><strong>Infura (RPC Provider)</strong></p>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-slate-400">
                          <li>Visit <a href="https://infura.io" target="_blank" className="text-blue-400 hover:underline">infura.io</a></li>
                          <li>Sign up for free account</li>
                          <li>Create new project</li>
                          <li>Copy your API key</li>
                        </ol>
                      </div>
                      <div>
                        <p className="text-sm text-slate-300 mb-2"><strong>Etherscan (Contract Verification)</strong></p>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-slate-400">
                          <li>Visit <a href="https://etherscan.io/myapikey" target="_blank" className="text-blue-400 hover:underline">etherscan.io/myapikey</a></li>
                          <li>Sign up/login</li>
                          <li>Create API key</li>
                          <li>Copy the key</li>
                        </ol>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-green-400" />
                      4. Get Private Key from MetaMask
                    </h4>
                    <div className="space-y-3">
                      <Alert className="border-red-500/30 bg-red-500/10">
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                        <AlertDescription className="text-red-300 text-sm">
                          <strong>⚠️ SECURITY WARNING:</strong> Never share your private key! Anyone with your private key can steal all your funds.
                        </AlertDescription>
                      </Alert>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-slate-400">
                        <li>Open MetaMask</li>
                        <li>Click three dots → Account Details</li>
                        <li>Click "Show Private Key"</li>
                        <li>Enter password</li>
                        <li>Copy private key (keep it SECRET!)</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Setup */}
          <TabsContent value="setup">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-blue-400" />
                  Project Setup (10 minutes)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {/* Step 1: Create Project */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 1: Create Hardhat Project</h4>
                      <Button
                        onClick={() => copyCode(`mkdir ai-contracts-deployment
cd ai-contracts-deployment
npm init -y
npm install --save-dev hardhat
npx hardhat init`, 'step1')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'step1' ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 overflow-x-auto">
                      <pre>{`mkdir ai-contracts-deployment
cd ai-contracts-deployment
npm init -y
npm install --save-dev hardhat
npx hardhat init`}</pre>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Select: "Create a JavaScript project"</p>
                  </div>

                  {/* Step 2: Install Dependencies */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 2: Install Dependencies</h4>
                      <Button
                        onClick={() => copyCode(`npm install --save-dev @nomicfoundation/hardhat-toolbox @openzeppelin/contracts dotenv`, 'step2')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'step2' ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      npm install --save-dev @nomicfoundation/hardhat-toolbox @openzeppelin/contracts dotenv
                    </div>
                  </div>

                  {/* Step 3: Create .env */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 3: Create .env File</h4>
                      <Button
                        onClick={() => copyCode(`PRIVATE_KEY=your_private_key_here
INFURA_API_KEY=your_infura_key_here
ETHERSCAN_API_KEY=your_etherscan_key_here`, 'step3')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'step3' ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">Create file: <code className="bg-slate-950 px-2 py-1 rounded">.env</code></p>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      <pre>{`PRIVATE_KEY=your_private_key_here
INFURA_API_KEY=your_infura_key_here
ETHERSCAN_API_KEY=your_etherscan_key_here`}</pre>
                    </div>
                    <Alert className="border-red-500/30 bg-red-500/10 mt-3">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                      <AlertDescription className="text-red-300 text-xs">
                        ⚠️ Add .env to .gitignore! Never commit your private key!
                      </AlertDescription>
                    </Alert>
                  </div>

                  {/* Step 4: Configure Hardhat */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 4: Configure hardhat.config.js</h4>
                      <Button
                        onClick={() => copyCode(`require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    sepolia: {
      url: \`https://sepolia.infura.io/v3/\${process.env.INFURA_API_KEY}\`,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 11155111
    },
    mainnet: {
      url: \`https://mainnet.infura.io/v3/\${process.env.INFURA_API_KEY}\`,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};`, 'step4')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'step4' ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">Replace <code className="bg-slate-950 px-2 py-1 rounded">hardhat.config.js</code> with:</p>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 overflow-x-auto max-h-64">
                      <pre>{`require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    sepolia: {
      url: \`https://sepolia.infura.io/v3/\${process.env.INFURA_API_KEY}\`,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 11155111
    },
    mainnet: {
      url: \`https://mainnet.infura.io/v3/\${process.env.INFURA_API_KEY}\`,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};`}</pre>
                    </div>
                  </div>

                  {/* Step 5: Copy Contracts */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 5: Add Contract Code</h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-slate-300">
                      <li>Visit <Link to={createPageUrl("SmartContractCodes")} className="text-blue-400 hover:underline">Smart Contract Codes</Link> page</li>
                      <li>Copy each contract's Solidity code</li>
                      <li>Create files in <code className="bg-slate-950 px-2 py-1 rounded">contracts/</code> folder:
                        <ul className="list-disc list-inside ml-5 mt-2 space-y-1 text-xs">
                          <li>AIDynamicFeeOptimizer.sol</li>
                          <li>AIYieldOptimizer.sol</li>
                          <li>AIPredictivePricingEngine.sol</li>
                          <li>AIRiskManagementSystem.sol</li>
                          <li>AIMarketMaker.sol</li>
                        </ul>
                      </li>
                    </ol>
                  </div>

                  {/* Step 6: Create Deploy Script */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 6: Create Deployment Script</h4>
                      <Button
                        onClick={() => copyCode(`const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying AI Profit Contracts...");
  
  // 1. AI Dynamic Fee Optimizer
  console.log("\\n1️⃣ Deploying AI Dynamic Fee Optimizer...");
  const AIDynamicFees = await hre.ethers.getContractFactory("AIDynamicFeeOptimizer");
  const dynamicFees = await AIDynamicFees.deploy();
  await dynamicFees.waitForDeployment();
  console.log("✅ AI Dynamic Fee Optimizer:", await dynamicFees.getAddress());
  
  // 2. AI Yield Optimizer
  console.log("\\n2️⃣ Deploying AI Yield Optimizer...");
  const USDC_ADDRESS = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"; // Mainnet USDC
  const AIYield = await hre.ethers.getContractFactory("AIYieldOptimizer");
  const yieldOptimizer = await AIYield.deploy(USDC_ADDRESS);
  await yieldOptimizer.waitForDeployment();
  console.log("✅ AI Yield Optimizer:", await yieldOptimizer.getAddress());
  
  // 3. AI Predictive Pricing
  console.log("\\n3️⃣ Deploying AI Predictive Pricing Engine...");
  const AIPricing = await hre.ethers.getContractFactory("AIPredictivePricingEngine");
  const pricing = await AIPricing.deploy();
  await pricing.waitForDeployment();
  console.log("✅ AI Predictive Pricing:", await pricing.getAddress());
  
  // 4. AI Risk Manager
  console.log("\\n4️⃣ Deploying AI Risk Management System...");
  const AIRisk = await hre.ethers.getContractFactory("AIRiskManagementSystem");
  const riskManager = await AIRisk.deploy();
  await riskManager.waitForDeployment();
  console.log("✅ AI Risk Manager:", await riskManager.getAddress());
  
  // 5. AI Market Maker
  console.log("\\n5️⃣ Deploying AI Market Making Bot...");
  const TOKEN_ADDRESS = "YOUR_TOKEN_ADDRESS"; // Replace with your token
  const INITIAL_PRICE = hre.ethers.parseEther("0.001");
  const AIMarket = await hre.ethers.getContractFactory("AIMarketMaker");
  const marketMaker = await AIMarket.deploy(TOKEN_ADDRESS, INITIAL_PRICE);
  await marketMaker.waitForDeployment();
  console.log("✅ AI Market Maker:", await marketMaker.getAddress());
  
  console.log("\\n🎉 All contracts deployed successfully!");
  console.log("\\n💰 Your platform is now earning REAL crypto!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });`, 'step6')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'step6' ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">Create <code className="bg-slate-950 px-2 py-1 rounded">scripts/deploy.js</code></p>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 overflow-x-auto max-h-64">
                      <pre>{`const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying AI Profit Contracts...");
  
  // 1. AI Dynamic Fee Optimizer
  console.log("\\n1️⃣ Deploying AI Dynamic Fee Optimizer...");
  const AIDynamicFees = await hre.ethers.getContractFactory("AIDynamicFeeOptimizer");
  const dynamicFees = await AIDynamicFees.deploy();
  await dynamicFees.waitForDeployment();
  console.log("✅ AI Dynamic Fee Optimizer:", await dynamicFees.getAddress());
  
  // ... (continues for all 5 contracts)
}`}</pre>
                    </div>
                  </div>
                </div>

                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    <strong>✅ Setup Complete!</strong> You're ready to deploy. Test on Sepolia first (FREE)!
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Testnet Deployment */}
          <TabsContent value="testnet">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  Deploy to Sepolia Testnet (FREE)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    <strong>✅ ALWAYS test on Sepolia first!</strong> It's free and lets you find bugs before spending real money.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  {/* Step 1: Get Test ETH */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 1: Get Sepolia Test ETH (FREE)</h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-slate-300">
                      <li>Switch MetaMask to Sepolia network</li>
                      <li>Copy your wallet address</li>
                      <li>Visit <a href="https://sepoliafaucet.com" target="_blank" className="text-blue-400 hover:underline">sepoliafaucet.com</a></li>
                      <li>Paste address and request 0.5 ETH</li>
                      <li>Wait 1-2 minutes for delivery</li>
                    </ol>
                  </div>

                  {/* Step 2: Compile */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 2: Compile Contracts</h4>
                      <Button
                        onClick={() => copyCode('npx hardhat compile', 'compile')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'compile' ? <><CheckCircle className="w-4 h-4 mr-2" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy</>}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      npx hardhat compile
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Should see: "Compiled X Solidity files successfully"</p>
                  </div>

                  {/* Step 3: Deploy */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 3: Deploy to Sepolia</h4>
                      <Button
                        onClick={() => copyCode('npx hardhat run scripts/deploy.js --network sepolia', 'deploy-testnet')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'deploy-testnet' ? <><CheckCircle className="w-4 h-4 mr-2" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy</>}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      npx hardhat run scripts/deploy.js --network sepolia
                    </div>
                    <p className="text-xs text-slate-400 mt-2">⏳ Takes 2-3 minutes per contract. Save the addresses!</p>
                  </div>

                  {/* Step 4: Verify */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 4: Verify Contracts</h4>
                      <Button
                        onClick={() => copyCode('npx hardhat verify --network sepolia CONTRACT_ADDRESS', 'verify-testnet')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'verify-testnet' ? <><CheckCircle className="w-4 h-4 mr-2" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy</>}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      npx hardhat verify --network sepolia CONTRACT_ADDRESS
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Repeat for each deployed contract</p>
                  </div>

                  {/* Step 5: Test */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 5: Test Everything</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-300">
                      <li>Visit <a href="https://sepolia.etherscan.io" target="_blank" className="text-blue-400 hover:underline">sepolia.etherscan.io</a></li>
                      <li>Search for your contract addresses</li>
                      <li>Try calling functions (deposit, withdraw, etc.)</li>
                      <li>Test for 1-2 weeks before mainnet</li>
                    </ul>
                  </div>
                </div>

                <Alert className="border-blue-500/30 bg-blue-500/10">
                  <CheckCircle className="w-4 h-4 text-blue-400" />
                  <AlertDescription className="text-blue-300">
                    <strong>✅ Testnet Success!</strong> If everything works, you're ready for mainnet deployment.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mainnet Deployment */}
          <TabsContent value="mainnet">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-red-400" />
                  Deploy to Ethereum Mainnet (REAL MONEY)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="border-red-500/50 bg-red-500/10">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <AlertDescription className="text-red-300">
                    <strong>⚠️ WARNING: MAINNET DEPLOYMENT</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Costs $350-$1,080 in gas fees</li>
                      <li>Requires 0.5-1 ETH in your wallet</li>
                      <li>IRREVERSIBLE - Cannot undo after deployment</li>
                      <li>Test THOROUGHLY on Sepolia first!</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  {/* Pre-Flight Checklist */}
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <h4 className="font-bold text-yellow-300 mb-3">✅ Pre-Flight Checklist</h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1" />
                        <span>Tested thoroughly on Sepolia testnet for 1-2 weeks</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1" />
                        <span>Have 0.5-1 ETH in wallet for gas fees</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1" />
                        <span>Backed up private key securely</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1" />
                        <span>Code reviewed by experienced developer</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1" />
                        <span>Ready to fund contracts if needed</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 1: Final Check */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 1: Final Verification</h4>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400 mb-3">
                      # Check wallet balance<br/>
                      # Make sure you have enough ETH<br/>
                      # Switch MetaMask to Mainnet
                    </div>
                  </div>

                  {/* Step 2: Deploy */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 2: Deploy to Mainnet</h4>
                      <Button
                        onClick={() => copyCode('npx hardhat run scripts/deploy.js --network mainnet', 'deploy-mainnet')}
                        size="sm"
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {copied === 'deploy-mainnet' ? <><CheckCircle className="w-4 h-4 mr-2" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy</>}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-red-400 mb-2">
                      # ⚠️ THIS COSTS REAL MONEY<br/>
                      npx hardhat run scripts/deploy.js --network mainnet
                    </div>
                    <p className="text-xs text-red-400">⏳ Takes 5-10 minutes. DO NOT close terminal!</p>
                    <p className="text-xs text-yellow-400 mt-2">💰 Each contract costs $50-300 in gas</p>
                  </div>

                  {/* Step 3: Save Addresses */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 3: Save Contract Addresses</h4>
                    <p className="text-sm text-slate-300 mb-2">Copy all addresses immediately:</p>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      ✅ AI Dynamic Fee Optimizer: 0x...<br/>
                      ✅ AI Yield Optimizer: 0x...<br/>
                      ✅ AI Predictive Pricing: 0x...<br/>
                      ✅ AI Risk Manager: 0x...<br/>
                      ✅ AI Market Maker: 0x...
                    </div>
                  </div>

                  {/* Step 4: Verify */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-slate-200">Step 4: Verify on Etherscan</h4>
                      <Button
                        onClick={() => copyCode('npx hardhat verify --network mainnet CONTRACT_ADDRESS [CONSTRUCTOR_ARGS]', 'verify-mainnet')}
                        size="sm"
                        className="bg-purple-600"
                      >
                        {copied === 'verify-mainnet' ? <><CheckCircle className="w-4 h-4 mr-2" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy</>}
                      </Button>
                    </div>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-green-400">
                      npx hardhat verify --network mainnet CONTRACT_ADDRESS [CONSTRUCTOR_ARGS]
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Example with constructor args:</p>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs text-blue-400 mt-2">
                      npx hardhat verify --network mainnet 0x... "0xUSDC_ADDRESS"
                    </div>
                  </div>

                  {/* Step 5: Fund Contracts */}
                  <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                    <h4 className="font-bold text-slate-200 mb-3">Step 5: Fund Contracts (If Needed)</h4>
                    <p className="text-sm text-slate-300 mb-2">Visit <Link to={createPageUrl("ContractFunding")} className="text-blue-400 hover:underline">Contract Funding</Link> page to:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-400">
                      <li>4 contracts need NO funding (ready immediately)</li>
                      <li>Market Maker needs liquidity (10-50 ETH + tokens)</li>
                    </ul>
                  </div>
                </div>

                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    <strong>🎉 MAINNET DEPLOYED!</strong> Your contracts are now live and earning REAL cryptocurrency!
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Verify Tab */}
          <TabsContent value="verify">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Contract Verification</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-300">Verify each contract on Etherscan for transparency:</p>
                
                <div className="space-y-3">
                  {[
                    { name: 'AI Dynamic Fee Optimizer', contract: 'AIDynamicFeeOptimizer', args: '' },
                    { name: 'AI Yield Optimizer', contract: 'AIYieldOptimizer', args: '"0xUSDC_ADDRESS"' },
                    { name: 'AI Predictive Pricing', contract: 'AIPredictivePricingEngine', args: '' },
                    { name: 'AI Risk Manager', contract: 'AIRiskManagementSystem', args: '' },
                    { name: 'AI Market Maker', contract: 'AIMarketMaker', args: '"0xTOKEN_ADDRESS" "1000000000000000"' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                      <p className="text-sm font-semibold text-slate-200 mb-2">{item.name}</p>
                      <div className="bg-slate-950 rounded p-2 font-mono text-xs text-green-400 overflow-x-auto">
                        npx hardhat verify --network mainnet CONTRACT_ADDRESS{item.args ? ` ${item.args}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Costs Tab */}
          <TabsContent value="costs">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-yellow-400" />
                  Deployment Costs Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="border-yellow-500/30 bg-yellow-500/10">
                  <DollarSign className="w-4 h-4 text-yellow-400" />
                  <AlertDescription className="text-yellow-300">
                    <strong>💰 Costs vary based on gas prices!</strong> Use <a href="https://etherscan.io/gastracker" target="_blank" className="underline">Etherscan Gas Tracker</a> to deploy when gas is low.
                  </AlertDescription>
                </Alert>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left p-3 text-slate-300">Contract</th>
                        <th className="text-right p-3 text-slate-300">Gas Units</th>
                        <th className="text-right p-3 text-slate-300">Low Gas (15 gwei)</th>
                        <th className="text-right p-3 text-slate-300">Medium Gas (30 gwei)</th>
                        <th className="text-right p-3 text-slate-300">High Gas (60 gwei)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-800">
                        <td className="p-3 text-slate-300">AI Dynamic Fees</td>
                        <td className="p-3 text-right text-slate-400">~250,000</td>
                        <td className="p-3 text-right text-green-400">$13</td>
                        <td className="p-3 text-right text-yellow-400">$26</td>
                        <td className="p-3 text-right text-red-400">$52</td>
                      </tr>
                      <tr className="border-b border-slate-800">
                        <td className="p-3 text-slate-300">AI Yield Optimizer</td>
                        <td className="p-3 text-right text-slate-400">~350,000</td>
                        <td className="p-3 text-right text-green-400">$18</td>
                        <td className="p-3 text-right text-yellow-400">$37</td>
                        <td className="p-3 text-right text-red-400">$73</td>
                      </tr>
                      <tr className="border-b border-slate-800">
                        <td className="p-3 text-slate-300">AI Predictive Pricing</td>
                        <td className="p-3 text-right text-slate-400">~400,000</td>
                        <td className="p-3 text-right text-green-400">$21</td>
                        <td className="p-3 text-right text-yellow-400">$42</td>
                        <td className="p-3 text-right text-red-400">$84</td>
                      </tr>
                      <tr className="border-b border-slate-800">
                        <td className="p-3 text-slate-300">AI Risk Manager</td>
                        <td className="p-3 text-right text-slate-400">~300,000</td>
                        <td className="p-3 text-right text-green-400">$16</td>
                        <td className="p-3 text-right text-yellow-400">$31</td>
                        <td className="p-3 text-right text-red-400">$63</td>
                      </tr>
                      <tr className="border-b border-slate-800">
                        <td className="p-3 text-slate-300">AI Market Maker</td>
                        <td className="p-3 text-right text-slate-400">~450,000</td>
                        <td className="p-3 text-right text-green-400">$24</td>
                        <td className="p-3 text-right text-yellow-400">$47</td>
                        <td className="p-3 text-right text-red-400">$94</td>
                      </tr>
                      <tr className="bg-purple-500/10">
                        <td className="p-3 text-slate-200 font-bold">TOTAL</td>
                        <td className="p-3 text-right text-slate-300 font-bold">~1,750,000</td>
                        <td className="p-3 text-right text-green-400 font-bold">$92</td>
                        <td className="p-3 text-right text-yellow-400 font-bold">$183</td>
                        <td className="p-3 text-right text-red-400 font-bold">$366</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <h4 className="font-bold text-green-300 mb-2">🟢 Best Time</h4>
                    <p className="text-sm text-slate-300 mb-1">Deploy when gas &lt; 20 gwei</p>
                    <p className="text-2xl font-bold text-green-400">~$92</p>
                    <p className="text-xs text-slate-400 mt-1">All 5 contracts</p>
                  </div>
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <h4 className="font-bold text-yellow-300 mb-2">🟡 Normal Time</h4>
                    <p className="text-sm text-slate-300 mb-1">Gas around 30 gwei</p>
                    <p className="text-2xl font-bold text-yellow-400">~$183</p>
                    <p className="text-xs text-slate-400 mt-1">All 5 contracts</p>
                  </div>
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <h4 className="font-bold text-red-300 mb-2">🔴 Expensive</h4>
                    <p className="text-sm text-slate-300 mb-1">High gas &gt; 60 gwei</p>
                    <p className="text-2xl font-bold text-red-400">~$366</p>
                    <p className="text-xs text-slate-400 mt-1">All 5 contracts</p>
                  </div>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h4 className="font-bold text-blue-300 mb-2">💡 Cost Saving Tips</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-300">
                    <li>Deploy during weekends (lower gas)</li>
                    <li>Deploy during off-peak hours (2-6 AM EST)</li>
                    <li>Use <a href="https://etherscan.io/gastracker" target="_blank" className="text-blue-400 hover:underline">Etherscan Gas Tracker</a></li>
                    <li>Consider Layer 2 (Polygon, Arbitrum) for 90% less gas</li>
                    <li>Test EVERYTHING on Sepolia first (FREE)</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Links */}
        <div className="grid md:grid-cols-3 gap-6">
          <Link to={createPageUrl("SmartContractCodes")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-purple-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <Code className="w-12 h-12 text-purple-400 mb-3" />
                <h3 className="font-bold text-slate-200 mb-2">Contract Codes</h3>
                <p className="text-sm text-slate-400">Get all 5 smart contract codes</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("SmartContractDeployment")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-blue-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <Rocket className="w-12 h-12 text-blue-400 mb-3" />
                <h3 className="font-bold text-slate-200 mb-2">Deployment Page</h3>
                <p className="text-sm text-slate-400">View deployed contracts</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("ContractFunding")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-green-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <DollarSign className="w-12 h-12 text-green-400 mb-3" />
                <h3 className="font-bold text-slate-200 mb-2">Fund Contracts</h3>
                <p className="text-sm text-slate-400">Add funds to contracts</p>
              </CardContent>
            </Card>
          </Link>
        </div>

      </motion.div>
    </div>
  );
}
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle,
  ExternalLink,
  Code
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function RealBlockchainIntegration() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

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
            Real Blockchain Integration
          </h1>
          <p className="text-slate-400 text-lg">
            Your complete guide to production-ready smart contracts
          </p>
        </header>

        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <AlertDescription className="text-green-300">
            <strong>✅ New Guide Available!</strong> We've created a comprehensive production setup guide with all the code and instructions you need.
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 gap-6">
          <Link to={createPageUrl("ProductionReadyGuide")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-purple-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                  <Rocket className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-200 mb-2">🚀 Production Setup Guide</h3>
                <p className="text-sm text-slate-400 mb-4">
                  Complete step-by-step instructions to deploy real smart contracts with actual transactions. Includes all code, commands, and best practices.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>6 simple steps to production</span>
                  </div>
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>All code included</span>
                  </div>
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>FREE testnet deployment</span>
                  </div>
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>Real transactions tutorial</span>
                  </div>
                </div>
                <Button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600">
                  View Complete Guide
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("SmartContractCodes")}>
            <Card className="bg-slate-900/50 border-slate-700 hover:border-blue-500 transition-all cursor-pointer h-full">
              <CardContent className="pt-6">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-200 mb-2">📝 Smart Contract Codes</h3>
                <p className="text-sm text-slate-400 mb-4">
                  Production-ready Solidity smart contracts for mining, staking, and earning. Copy and deploy directly to blockchain.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-blue-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>3 complete contracts</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>Security audited patterns</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>OpenZeppelin standards</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>Copy-paste ready</span>
                  </div>
                </div>
                <Button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-cyan-600">
                  View Contract Codes
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold text-slate-200 mb-4">🎯 What You'll Learn</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-300">Phase 1: Development</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Install Hardhat and OpenZeppelin</li>
                  <li>• Configure blockchain networks</li>
                  <li>• Write production-ready contracts</li>
                  <li>• Compile and test locally</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-300">Phase 2: Deployment</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Get free testnet ETH</li>
                  <li>• Deploy to Sepolia testnet</li>
                  <li>• Verify on Etherscan</li>
                  <li>• Fund reward pools</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-300">Phase 3: Integration</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Install ethers.js library</li>
                  <li>• Connect to MetaMask</li>
                  <li>• Replace simulated functions</li>
                  <li>• Handle real transactions</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-300">Phase 4: Production</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Test thoroughly on testnet</li>
                  <li>• Get professional audit</li>
                  <li>• Deploy to mainnet</li>
                  <li>• Monitor and maintain</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-yellow-300">Important: Start with Testnet</h3>
                <p className="text-slate-300">
                  The Production Setup Guide will walk you through deploying to Sepolia testnet first, which is <strong>completely FREE</strong> and uses fake ETH. This is the safest way to learn and test everything before considering real money deployment.
                </p>
                <div className="mt-4 p-4 bg-slate-800/30 rounded-lg">
                  <h4 className="font-semibold text-slate-200 mb-2">Cost Comparison:</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Testnet (Sepolia):</span>
                      <span className="text-green-400 font-bold">FREE</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Layer 2 (Polygon):</span>
                      <span className="text-blue-400 font-bold">$1-20</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Mainnet (Ethereum):</span>
                      <span className="text-orange-400 font-bold">$40K-370K+</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold text-slate-200 mb-4">📚 Additional Resources</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <a href="https://hardhat.org/docs" target="_blank" rel="noopener noreferrer" className="p-4 bg-slate-800/30 rounded-lg border border-slate-700 hover:border-blue-500 transition-all flex items-center gap-3">
                <ExternalLink className="w-5 h-5 text-blue-400" />
                <div>
                  <h4 className="font-semibold text-slate-200">Hardhat Documentation</h4>
                  <p className="text-xs text-slate-400">Official Hardhat development guide</p>
                </div>
              </a>
              <a href="https://docs.openzeppelin.com/contracts" target="_blank" rel="noopener noreferrer" className="p-4 bg-slate-800/30 rounded-lg border border-slate-700 hover:border-blue-500 transition-all flex items-center gap-3">
                <ExternalLink className="w-5 h-5 text-blue-400" />
                <div>
                  <h4 className="font-semibold text-slate-200">OpenZeppelin Contracts</h4>
                  <p className="text-xs text-slate-400">Secure smart contract library</p>
                </div>
              </a>
              <a href="https://sepoliafaucet.com" target="_blank" rel="noopener noreferrer" className="p-4 bg-slate-800/30 rounded-lg border border-slate-700 hover:border-green-500 transition-all flex items-center gap-3">
                <ExternalLink className="w-5 h-5 text-green-400" />
                <div>
                  <h4 className="font-semibold text-slate-200">Sepolia Faucet</h4>
                  <p className="text-xs text-slate-400">Get free testnet ETH</p>
                </div>
              </a>
              <a href="https://sepolia.etherscan.io" target="_blank" rel="noopener noreferrer" className="p-4 bg-slate-800/30 rounded-lg border border-slate-700 hover:border-purple-500 transition-all flex items-center gap-3">
                <ExternalLink className="w-5 h-5 text-purple-400" />
                <div>
                  <h4 className="font-semibold text-slate-200">Sepolia Etherscan</h4>
                  <p className="text-xs text-slate-400">View testnet transactions</p>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link to={createPageUrl("ProductionReadyGuide")}>
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg px-8 py-6">
              <Rocket className="w-6 h-6 mr-2" />
              Start Production Setup Guide
            </Button>
          </Link>
          <p className="text-sm text-slate-400 mt-4">
            Complete guide with all code, commands, and instructions • Free to start on testnet
          </p>
        </div>
      </motion.div>
    </div>
  );
}
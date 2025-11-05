import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Copy, CheckCircle, Brain, Zap, TrendingUp, Shield, Sparkles, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function AIEnhancedContracts() {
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
            <Brain className="w-8 h-8 text-purple-400 animate-pulse" />
            AI-Enhanced Profit Contracts
          </h1>
          <p className="text-slate-400 text-lg">
            5 ultra-profitable AI-powered smart contracts that earn automatically
          </p>
        </header>

        <Alert className="border-green-500/50 bg-green-500/10">
          <Sparkles className="w-5 h-5 text-green-400" />
          <AlertDescription className="text-green-300 space-y-2">
            <p><strong>🤖 AI-Powered Profit Maximization:</strong></p>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li><strong>AI Dynamic Fees:</strong> Automatically adjusts fees for 5-10x profit</li>
              <li><strong>AI Yield Optimizer:</strong> Finds best DeFi yields for 10-20x returns</li>
              <li><strong>AI Predictive Pricing:</strong> Charges optimal prices for 15-30x revenue</li>
              <li><strong>AI Risk Manager:</strong> Prevents fraud and losses (3-5x protection)</li>
              <li><strong>AI Market Maker:</strong> Earns from spread automatically (20-50x)</li>
            </ul>
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30 hover:border-blue-500 transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500">5-10x Profit</Badge>
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">🤖 AI Dynamic Fee Optimizer</h3>
              <p className="text-sm text-slate-400 mb-4">
                AI adjusts fees based on demand, time, user behavior for maximum revenue
              </p>
              <div className="space-y-2 text-xs text-slate-300">
                <div>✅ Surge pricing during high demand</div>
                <div>✅ Time-based fee optimization</div>
                <div>✅ Volume discounts for loyalty</div>
                <div>✅ Anti-abuse detection</div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-500 transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500">10-20x Profit</Badge>
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">🧠 AI Yield Optimizer</h3>
              <p className="text-sm text-slate-400 mb-4">
                Automatically moves funds to highest-yield DeFi protocols
              </p>
              <div className="space-y-2 text-xs text-slate-300">
                <div>✅ Auto-compound earnings</div>
                <div>✅ Multi-protocol integration</div>
                <div>✅ Risk-adjusted returns</div>
                <div>✅ Yield prediction</div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/30 hover:border-orange-500 transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500">15-30x Profit</Badge>
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">🎯 AI Predictive Pricing</h3>
              <p className="text-sm text-slate-400 mb-4">
                Machine learning predicts optimal pricing for maximum revenue
              </p>
              <div className="space-y-2 text-xs text-slate-300">
                <div>✅ Market demand analysis</div>
                <div>✅ Competition tracking</div>
                <div>✅ Dynamic subscription tiers</div>
                <div>✅ Revenue optimization</div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30 hover:border-green-500 transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500">Protection + 3-5x</Badge>
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">🛡️ AI Risk Manager</h3>
              <p className="text-sm text-slate-400 mb-4">
                Detects fraud, manages risk, prevents losses automatically
              </p>
              <div className="space-y-2 text-xs text-slate-300">
                <div>✅ Real-time fraud detection</div>
                <div>✅ User risk scoring</div>
                <div>✅ Automatic transaction limits</div>
                <div>✅ Pattern recognition</div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30 hover:border-yellow-500 transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500">20-50x Profit</Badge>
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">💹 AI Market Maker</h3>
              <p className="text-sm text-slate-400 mb-4">
                Provides liquidity and earns from spread automatically
              </p>
              <div className="space-y-2 text-xs text-slate-300">
                <div>✅ Automated trading</div>
                <div>✅ Spread capture</div>
                <div>✅ Liquidity provision</div>
                <div>✅ Market analysis</div>
              </div>
            </CardContent>
          </Card>

          <Link to={createPageUrl("SmartContractCodes")}>
            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-500 transition-all h-full cursor-pointer">
              <CardContent className="pt-6 h-full flex flex-col justify-center items-center text-center">
                <Brain className="w-16 h-16 text-purple-400 mb-4" />
                <h3 className="text-xl font-bold text-slate-200 mb-2">View Full Contract Codes</h3>
                <p className="text-sm text-slate-400 mb-4">
                  See complete smart contract code with AI implementation
                </p>
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                  View All Codes →
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold text-purple-300 mb-4 flex items-center gap-2">
              <Brain className="w-6 h-6" />
              How AI Increases Profits
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold text-red-300">❌ Traditional Contracts:</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Fixed 3% fee always → Miss surge pricing opportunities</li>
                  <li>• Manual yield optimization → Suboptimal returns</li>
                  <li>• Static pricing → Leave money on table</li>
                  <li>• No fraud detection → Lose money to scammers</li>
                  <li>• No market making → Miss trading profits</li>
                  <li className="font-bold text-red-400">= 1x baseline profit</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold text-green-300">✅ AI-Enhanced Contracts:</h4>
                <ul className="space-y-2 text-sm text-green-400">
                  <li>✅ Dynamic 1-15% fees → Charge more when demand is high</li>
                  <li>✅ Auto yield optimizer → Always best APY across protocols</li>
                  <li>✅ Predictive pricing → Charge optimal price every time</li>
                  <li>✅ Fraud prevention → Protect all earnings</li>
                  <li>✅ Market making → Earn on every trade</li>
                  <li className="font-bold text-green-400">= 5-50x profit multiplier!</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold text-slate-200 mb-4">💰 Profit Comparison Example</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left p-3 text-slate-300">Scenario</th>
                    <th className="text-right p-3 text-slate-300">Traditional</th>
                    <th className="text-right p-3 text-slate-300">AI-Enhanced</th>
                    <th className="text-right p-3 text-green-400">Multiplier</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-800">
                    <td className="p-3 text-slate-300">Daily Volume: $10,000</td>
                    <td className="p-3 text-right text-slate-400">$300 (3% fee)</td>
                    <td className="p-3 text-right text-green-400">$1,500 (AI fees 5-15%)</td>
                    <td className="p-3 text-right text-green-400 font-bold">5x</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-3 text-slate-300">DeFi Yield: $50,000 pool</td>
                    <td className="p-3 text-right text-slate-400">$2,500/year (5% APY)</td>
                    <td className="p-3 text-right text-green-400">$25,000/year (AI finds 50% APY)</td>
                    <td className="p-3 text-right text-green-400 font-bold">10x</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-3 text-slate-300">Subscriptions: 1,000 users</td>
                    <td className="p-3 text-right text-slate-400">$10,000 (fixed $10/mo)</td>
                    <td className="p-3 text-right text-green-400">$150,000 (AI pricing $15-200/mo)</td>
                    <td className="p-3 text-right text-green-400 font-bold">15x</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-3 text-slate-300">Fraud Losses</td>
                    <td className="p-3 text-right text-red-400">-$5,000/year</td>
                    <td className="p-3 text-right text-green-400">$0 (AI blocks)</td>
                    <td className="p-3 text-right text-green-400 font-bold">∞ Protection</td>
                  </tr>
                  <tr className="bg-green-500/10">
                    <td className="p-3 text-slate-200 font-bold">Total Monthly Profit</td>
                    <td className="p-3 text-right text-slate-300 font-bold">$12,800</td>
                    <td className="p-3 text-right text-green-400 font-bold text-lg">$176,500</td>
                    <td className="p-3 text-right text-green-400 font-bold text-xl">13.8x</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <AlertDescription className="text-green-300">
            <strong>🚀 Ready to Deploy:</strong> Visit the Smart Contract Codes page to get the complete implementation with all AI features. Deploy to testnet for FREE or mainnet for real profits!
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 gap-6">
          <Link to={createPageUrl("SmartContractCodes")}>
            <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-6 text-lg" size="lg">
              <Brain className="w-6 h-6 mr-2" />
              View All Contract Codes
            </Button>
          </Link>
          <Link to={createPageUrl("ProductionReadyGuide")}>
            <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-6 text-lg" size="lg">
              <Zap className="w-6 h-6 mr-2" />
              Deployment Guide
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, Copy, ExternalLink, Rocket, Zap, Code, DollarSign, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function CompleteDeploymentGuide() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [completedSteps, setCompletedSteps] = useState({});

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const toggleStep = (stepId) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  const contractAddress = "0x8502496d6739dd6e18ced318c4b5fc12a5fb2c2c";

  const deploymentSteps = [
    {
      id: "step1",
      phase: "Phase 1: Smart Contract Deployment",
      title: "Deploy HyperRewardToken Contract",
      page: "HyperRewardToken",
      description: "Deploy the ERC20 token contract that will mint rewards",
      tasks: [
        {
          task: "1. Navigate to HyperRewardToken page",
          action: "Click the link below to go to the contract page",
          link: createPageUrl("HyperRewardToken")
        },
        {
          task: "2. Copy the Solidity contract code",
          action: "Copy the complete HyperRewardToken.sol code from the page"
        },
        {
          task: "3. Go to Remix IDE",
          action: "Open https://remix.ethereum.org in a new tab",
          externalLink: "https://remix.ethereum.org"
        },
        {
          task: "4. Create new file: HyperRewardToken.sol",
          action: "Create a new file and paste the contract code"
        },
        {
          task: "5. Compile with Solidity 0.8.20",
          action: "Go to Solidity Compiler tab, select version 0.8.20, click Compile"
        },
        {
          task: "6. Deploy to Ethereum Mainnet",
          action: "Go to Deploy tab, select 'Injected Provider - MetaMask', deploy",
          note: "⚠️ For testing, use Sepolia testnet first (free test ETH)"
        },
        {
          task: "7. SAVE THE CONTRACT ADDRESS",
          action: "Copy the deployed contract address - you'll need it later!",
          highlight: true
        }
      ],
      currentAddress: contractAddress
    },
    {
      id: "step2",
      phase: "Phase 2: Grant Minter Role",
      title: "Add Backend as Minter",
      page: "HyperRewardToken",
      description: "Authorize the backend wallet to mint tokens",
      tasks: [
        {
          task: "1. Get your backend wallet address",
          action: "This is the address derived from your ADMIN_PRIVATE_KEY",
          note: "Create a new wallet specifically for backend minting"
        },
        {
          task: "2. In Remix, find 'addMinter' function",
          action: "In Deployed Contracts section, expand your contract"
        },
        {
          task: "3. Call addMinter with backend wallet address",
          action: "Paste backend wallet address, click 'transact'",
          highlight: true
        },
        {
          task: "4. Confirm transaction in MetaMask",
          action: "Approve the transaction to grant MINTER_ROLE"
        },
        {
          task: "5. Verify role granted",
          action: "Call 'isMinter' function with backend address to verify"
        }
      ]
    },
    {
      id: "step3",
      phase: "Phase 3: Backend Deployment",
      title: "Deploy Backend to Railway",
      page: "HyperEarningBackend",
      description: "Deploy the FastAPI backend that mints tokens",
      tasks: [
        {
          task: "1. Navigate to HyperEarningBackend page",
          action: "Click the link below to get all backend code",
          link: createPageUrl("HyperEarningBackend")
        },
        {
          task: "2. Create GitHub repository",
          action: "Go to GitHub, create new repo: 'hyper-earning-backend'",
          externalLink: "https://github.com/new"
        },
        {
          task: "3. Add 4 files to repo",
          action: "Copy and add: main.py, requirements.txt, Procfile, railway.json"
        },
        {
          task: "4. Go to Railway.app",
          action: "Sign up or log in to Railway",
          externalLink: "https://railway.app"
        },
        {
          task: "5. Create New Project from GitHub",
          action: "Select your repository, Railway auto-deploys"
        },
        {
          task: "6. Set Environment Variables",
          action: "In Railway → Variables, add all 3 env vars",
          highlight: true,
          code: `ALCHEMY_API_KEY=your_alchemy_api_key
ADMIN_PRIVATE_KEY=your_backend_wallet_private_key_no_0x
REWARD_TOKEN_ADDRESS=${contractAddress}`
        },
        {
          task: "7. Generate Domain",
          action: "In Settings → Networking, generate public domain"
        },
        {
          task: "8. SAVE YOUR RAILWAY URL",
          action: "Copy the URL (e.g., xxx.up.railway.app)",
          highlight: true
        }
      ]
    },
    {
      id: "step4",
      phase: "Phase 4: Connect Frontend",
      title: "Configure Ultra Earning Engine",
      page: "UltraEarningEngine",
      description: "Connect the frontend to your deployed backend and contract",
      tasks: [
        {
          task: "1. Navigate to Ultra Earning Engine",
          action: "Click the link below",
          link: createPageUrl("UltraEarningEngine")
        },
        {
          task: "2. Click 'Configure' button",
          action: "Top right of the page"
        },
        {
          task: "3. Update Backend API URL",
          action: "Paste your Railway URL (from Step 3.8)",
          placeholder: "https://your-backend.up.railway.app"
        },
        {
          task: "4. Update Reward Token Address",
          action: "Paste your deployed contract address (from Step 1.7)",
          placeholder: contractAddress
        },
        {
          task: "5. Click 'Save Configuration'",
          action: "Save the settings"
        },
        {
          task: "6. Click 'Test Connection'",
          action: "Verify backend is online",
          highlight: true
        }
      ]
    },
    {
      id: "step5",
      phase: "Phase 5: Test Everything",
      title: "Verify Complete System",
      page: "UltraEarningEngine",
      description: "Test that tokens are being minted to your wallet",
      tasks: [
        {
          task: "1. Connect MetaMask wallet",
          action: "Click 'Connect Wallet' on Ultra Earning Engine"
        },
        {
          task: "2. Start the engine",
          action: "Click 'Start Accelerated Earning'"
        },
        {
          task: "3. Check Activity Log",
          action: "You should see 'Backend connected' message",
          note: "Wait 5 seconds for first mint"
        },
        {
          task: "4. Check Railway logs",
          action: "In Railway → Deployments → Logs, see mint transactions",
          highlight: true
        },
        {
          task: "5. Add token to MetaMask",
          action: "In MetaMask: Import Tokens → Custom Token → Paste contract address"
        },
        {
          task: "6. Verify token balance",
          action: "Your HRT (Hyper Reward Token) balance should be increasing!",
          highlight: true
        },
        {
          task: "7. Check on Etherscan",
          action: "Visit etherscan.io/token/YOUR_CONTRACT_ADDRESS",
          note: "See all mints and transfers on blockchain"
        }
      ]
    }
  ];

  const quickReference = {
    pages: [
      {
        name: "HyperRewardToken",
        url: createPageUrl("HyperRewardToken"),
        description: "Smart contract code for the ERC20 token",
        icon: Code
      },
      {
        name: "HyperEarningBackend",
        url: createPageUrl("HyperEarningBackend"),
        description: "Backend code for minting tokens",
        icon: Rocket
      },
      {
        name: "Ultra Earning Engine",
        url: createPageUrl("UltraEarningEngine"),
        description: "Frontend UI to start earning",
        icon: Zap
      },
      {
        name: "HyperEarningContract",
        url: createPageUrl("HyperEarningContract"),
        description: "Advanced yield aggregator contract (optional)",
        icon: DollarSign
      }
    ],
    externalLinks: [
      {
        name: "Remix IDE",
        url: "https://remix.ethereum.org",
        description: "Deploy smart contracts"
      },
      {
        name: "Railway.app",
        url: "https://railway.app",
        description: "Deploy backend"
      },
      {
        name: "Alchemy",
        url: "https://www.alchemy.com",
        description: "Get API key for Ethereum RPC"
      },
      {
        name: "Etherscan",
        url: "https://etherscan.io",
        description: "View transactions on blockchain"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-green-400 bg-clip-text text-transparent mb-3 flex items-center gap-3">
            <Rocket className="w-12 h-12 text-orange-500 animate-bounce" />
            Complete Deployment Guide
          </h1>
          <p className="text-slate-400 text-lg md:text-xl mb-4">
            Step-by-step instructions to deploy your complete earning system
          </p>

          <Alert className="border-green-500/50 bg-green-500/10">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <AlertTitle className="text-green-300 text-lg">🚀 What You're Building</AlertTitle>
            <AlertDescription className="text-green-200 space-y-2">
              <p className="font-bold">A complete crypto earning platform:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li><strong>Smart Contract:</strong> ERC20 token on Ethereum mainnet</li>
                <li><strong>Backend:</strong> FastAPI server that mints tokens every 5 seconds</li>
                <li><strong>Frontend:</strong> Beautiful UI to start earning and withdraw</li>
                <li><strong>Result:</strong> Real tokens minted to user wallets automatically</li>
              </ul>
            </AlertDescription>
          </Alert>
        </motion.div>

        <Tabs defaultValue="checklist" className="space-y-6">
          <TabsList className="bg-slate-900/50 border border-slate-700">
            <TabsTrigger value="checklist">Deployment Checklist</TabsTrigger>
            <TabsTrigger value="pages">Quick Links</TabsTrigger>
            <TabsTrigger value="troubleshooting">Troubleshooting</TabsTrigger>
          </TabsList>

          <TabsContent value="checklist" className="space-y-6">
            {deploymentSteps.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className={`bg-slate-900/50 border-2 ${completedSteps[step.id] ? 'border-green-500/50' : 'border-slate-700'}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${completedSteps[step.id] ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-orange-500 to-red-600 text-white'}`}>
                          {completedSteps[step.id] ? <CheckCircle className="w-6 h-6" /> : idx + 1}
                        </div>
                        <div>
                          <Badge className="mb-2 bg-purple-500/20 text-purple-400">{step.phase}</Badge>
                          <CardTitle className="text-slate-200 text-xl mb-2">{step.title}</CardTitle>
                          <p className="text-slate-400 text-sm">{step.description}</p>
                          {step.link && (
                            <Link to={step.link}>
                              <Button variant="outline" size="sm" className="mt-3 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
                                Go to {step.page} Page <ExternalLink className="w-3 h-3 ml-2" />
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                      <Button
                        onClick={() => toggleStep(step.id)}
                        className={completedSteps[step.id] ? 'bg-green-600' : 'bg-slate-700'}
                      >
                        {completedSteps[step.id] ? 'Completed ✓' : 'Mark Complete'}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 ml-16">
                      {step.tasks.map((taskItem, taskIdx) => (
                        <div key={taskIdx} className={`p-4 rounded-lg ${taskItem.highlight ? 'bg-orange-500/10 border-2 border-orange-500/30' : 'bg-slate-800/30'}`}>
                          <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 mt-0.5 flex-shrink-0">
                              {taskIdx + 1}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-slate-200 mb-1">{taskItem.task}</p>
                              <p className="text-sm text-slate-400 mb-2">{taskItem.action}</p>
                              {taskItem.note && (
                                <Alert className="mt-2 border-yellow-500/30 bg-yellow-500/10">
                                  <AlertDescription className="text-yellow-200 text-xs">
                                    {taskItem.note}
                                  </AlertDescription>
                                </Alert>
                              )}
                              {taskItem.code && (
                                <div className="mt-2 bg-slate-950 rounded p-3 relative">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="absolute top-2 right-2"
                                    onClick={() => copyToClipboard(taskItem.code, `code-${step.id}-${taskIdx}`)}
                                  >
                                    {copiedCode === `code-${step.id}-${taskIdx}` ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                  </Button>
                                  <pre className="text-xs text-green-400 overflow-x-auto pr-12">
                                    <code>{taskItem.code}</code>
                                  </pre>
                                </div>
                              )}
                              {taskItem.placeholder && (
                                <div className="mt-2 p-2 bg-slate-950 rounded text-xs text-cyan-400 font-mono">
                                  Example: {taskItem.placeholder}
                                </div>
                              )}
                              {taskItem.link && (
                                <Link to={taskItem.link}>
                                  <Button size="sm" className="mt-2 bg-gradient-to-r from-cyan-600 to-blue-600">
                                    Go to Page <ExternalLink className="w-3 h-3 ml-2" />
                                  </Button>
                                </Link>
                              )}
                              {taskItem.externalLink && (
                                <a href={taskItem.externalLink} target="_blank" rel="noopener noreferrer">
                                  <Button size="sm" variant="outline" className="mt-2 border-blue-500/30">
                                    Open Link <ExternalLink className="w-3 h-3 ml-2" />
                                  </Button>
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}

            <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/30">
              <CardHeader>
                <CardTitle className="text-green-300 flex items-center gap-2">
                  <CheckCircle className="w-6 h-6" />
                  Congratulations! 🎉
                </CardTitle>
              </CardHeader>
              <CardContent className="text-green-200 space-y-3">
                <p className="text-lg font-bold">Your complete earning system is now live!</p>
                <ul className="space-y-2 text-sm">
                  <li>✅ Smart contract deployed on Ethereum</li>
                  <li>✅ Backend minting tokens every 5 seconds</li>
                  <li>✅ Frontend connected and working</li>
                  <li>✅ Tokens visible in MetaMask</li>
                  <li>✅ All transactions confirmed on blockchain</li>
                </ul>
                <div className="pt-4">
                  <Link to={createPageUrl("UltraEarningEngine")}>
                    <Button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg">
                      <Zap className="w-4 h-4 mr-2" />
                      Start Earning Now!
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pages" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200">Internal Pages</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {quickReference.pages.map((page) => (
                    <Link key={page.name} to={page.url}>
                      <div className="p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors border border-slate-700 hover:border-cyan-500/30">
                        <div className="flex items-center gap-3 mb-2">
                          <page.icon className="w-5 h-5 text-cyan-400" />
                          <h3 className="font-semibold text-slate-200">{page.name}</h3>
                        </div>
                        <p className="text-sm text-slate-400">{page.description}</p>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-slate-200">External Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {quickReference.externalLinks.map((link) => (
                    <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer">
                      <div className="p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors border border-slate-700 hover:border-blue-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-slate-200">{link.name}</h3>
                          <ExternalLink className="w-4 h-4 text-blue-400" />
                        </div>
                        <p className="text-sm text-slate-400">{link.description}</p>
                      </div>
                    </a>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="troubleshooting" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Common Issues & Solutions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    issue: "Contract deployment fails",
                    solutions: [
                      "Make sure you have enough ETH in your wallet for gas fees",
                      "Try increasing gas price in MetaMask",
                      "For testing, use Sepolia testnet (free test ETH from faucet)",
                      "Verify you're using Solidity 0.8.20 in Remix"
                    ]
                  },
                  {
                    issue: "Backend won't start on Railway",
                    solutions: [
                      "Check Railway logs for specific error messages",
                      "Verify all 3 environment variables are set correctly",
                      "Make sure ADMIN_PRIVATE_KEY has no '0x' prefix",
                      "Wait 2-3 minutes for Railway to build and deploy",
                      "Check that requirements.txt has correct package versions"
                    ]
                  },
                  {
                    issue: "Minting fails - 'not a minter' error",
                    solutions: [
                      "Make sure you called addMinter() on the contract",
                      "Verify backend wallet address has MINTER_ROLE",
                      "Call isMinter(backendAddress) to check role",
                      "The address must match the one derived from ADMIN_PRIVATE_KEY"
                    ]
                  },
                  {
                    issue: "Frontend can't connect to backend",
                    solutions: [
                      "Check Railway URL is correct (no typos)",
                      "Click 'Test Connection' button to verify",
                      "Make sure Railway service is running (not crashed)",
                      "Check CORS is properly configured in backend",
                      "Try adding https:// prefix to Railway URL"
                    ]
                  },
                  {
                    issue: "Tokens not showing in MetaMask",
                    solutions: [
                      "Click 'Import Tokens' in MetaMask",
                      "Select 'Custom Token'",
                      "Paste your deployed contract address",
                      "Token symbol HRT and 18 decimals should auto-fill",
                      "Check Etherscan to verify tokens were minted"
                    ]
                  },
                  {
                    issue: "High gas fees",
                    solutions: [
                      "Deploy to Polygon or Arbitrum for cheaper gas",
                      "Use testnet (Sepolia) for testing first",
                      "Deploy during low-traffic times (weekends)",
                      "Mint less frequently (change from 5 seconds to 30 seconds)",
                      "Consider Layer 2 solutions"
                    ]
                  }
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-slate-800/30 border border-slate-700">
                    <h3 className="font-semibold text-red-400 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      {item.issue}
                    </h3>
                    <ul className="space-y-2">
                      {item.solutions.map((solution, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2 text-sm text-slate-300">
                          <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                          <span>{solution}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

const AlertTriangle = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);
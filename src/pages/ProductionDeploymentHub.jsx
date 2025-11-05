
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, CheckCircle, Copy, Code, Server, Coins, Zap, DollarSign, Shield, Terminal, TrendingUp, Flame, Rocket, FileText, ExternalLink, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function ProductionDeploymentHub() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [copiedCode, setCopiedCode] = useState(null);

  // ETHEREUM MAINNET ONLY - These are the deployed contract addresses
  const MAINNET_CONTRACTS = {
    rewardToken: '0xE1edB9510e468C745CCAD91238b83CF63BF7c7aD', // CORRECTED: Real deployed contract address
    yieldAggregator: '0x3fa8271e96a29d570f4766aaeabea3aa2df7a9ec',
    chainId: 1,
    network: 'Ethereum Mainnet',
    explorerUrl: 'https://etherscan.io'
  };

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const backendCode = `// main.py - Production Backend for Ethereum Mainnet
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from web3 import Web3
import os
from pydantic import BaseModel

app = FastAPI()

# CORS setup for production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ETHEREUM MAINNET ONLY - Chain ID 1
MAINNET_CHAIN_ID = 1
NETWORK = "mainnet"

# Your deployed contract addresses (MAINNET ONLY)
REWARD_TOKEN_ADDRESS = "${MAINNET_CONTRACTS.rewardToken}"
YIELD_AGGREGATOR_ADDRESS = "${MAINNET_CONTRACTS.yieldAggregator}"

# Connect to Ethereum Mainnet via Alchemy
ALCHEMY_API_KEY = os.getenv("ALCHEMY_API_KEY")
RPC_URL = f"https://eth-mainnet.g.alchemy.com/v2/{ALCHEMY_API_KEY}"
w3 = Web3(Web3.HTTPProvider(RPC_URL))

# Admin private key for minting/transfers
ADMIN_PRIVATE_KEY = os.getenv("ADMIN_PRIVATE_KEY")

class WithdrawRequest(BaseModel):
    walletAddress: str
    amount: float
    tokenAddress: str

@app.get("/")
def health_check():
    chain_id = w3.eth.chain_id if w3.is_connected() else 0
    return {
        "status": "online",
        "service": "10X Hyper Earning Backend",
        "version": "1.0.0",
        "network": NETWORK,
        "chain_id": chain_id,
        "mainnet_only": True,
        "web3_ready": w3.is_connected()
    }

@app.post("/api/engine/start")
async def start_engine(data: dict):
    # Verify we're on Mainnet
    if not w3.is_connected():
        raise HTTPException(status_code=503, detail="Not connected to Ethereum Mainnet")
    
    chain_id = w3.eth.chain_id
    if chain_id != MAINNET_CHAIN_ID:
        raise HTTPException(
            status_code=400, 
            detail=f"Wrong network! Expected Mainnet (1), got {chain_id}"
        )
    
    return {
        "status": "started",
        "message": "Engine started on Ethereum Mainnet",
        "network": NETWORK,
        "chain_id": chain_id
    }

@app.get("/api/engine/metrics")
async def get_metrics():
    return {
        "totalProfit": 0,
        "hourlyRate": 0,
        "dailyProfit": 0,
        "activePositions": 7,
        "pendingRewards": 0
    }

@app.post("/api/engine/withdraw")
async def withdraw(request: WithdrawRequest):
    if not w3.is_connected():
        raise HTTPException(status_code=503, detail="Not connected to Ethereum Mainnet")
    
    # Verify Mainnet
    chain_id = w3.eth.chain_id
    if chain_id != MAINNET_CHAIN_ID:
        raise HTTPException(
            status_code=400,
            detail=f"Wrong network! Mainnet only. Current: {chain_id}"
        )
    
    try:
        # Load admin account
        admin_account = w3.eth.account.from_key(ADMIN_PRIVATE_KEY)
        
        # ERC20 ABI for transfer
        ERC20_ABI = [
            {
                "inputs": [
                    {"name": "recipient", "type": "address"},
                    {"name": "amount", "type": "uint256"}
                ],
                "name": "transfer",
                "outputs": [{"name": "", "type": "bool"}],
                "stateMutability": "nonpayable",
                "type": "function"
            }
        ]
        
        # Connect to token contract
        token_contract = w3.eth.contract(
            address=Web3.to_checksum_address(request.tokenAddress),
            abi=ERC20_ABI
        )
        
        # Convert amount to Wei (18 decimals)
        amount_wei = w3.to_wei(request.amount, 'ether')
        
        # Build transaction
        nonce = w3.eth.get_transaction_count(admin_account.address)
        
        transaction = token_contract.functions.transfer(
            Web3.to_checksum_address(request.walletAddress),
            amount_wei
        ).build_transaction({
            'chainId': MAINNET_CHAIN_ID,
            'gas': 100000,
            'gasPrice': w3.eth.gas_price,
            'nonce': nonce,
        })
        
        # Sign and send transaction
        signed_txn = admin_account.sign_transaction(transaction)
        tx_hash = w3.eth.send_raw_transaction(signed_txn.rawTransaction)
        
        # Wait for confirmation
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
        
        return {
            "status": "success",
            "txHash": receipt['transactionHash'].hex(),
            "blockNumber": receipt['blockNumber'],
            "network": "mainnet"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))`;

  const requirementsTxt = `fastapi==0.104.1
uvicorn==0.24.0
web3==6.11.3
python-dotenv==1.0.0
pydantic==2.5.0`;

  const envConfig = `# ETHEREUM MAINNET ONLY
ALCHEMY_API_KEY=your_alchemy_mainnet_key_here
ADMIN_PRIVATE_KEY=your_private_key_here
PORT=8000

# Deployed Contract Addresses (Mainnet)
REWARD_TOKEN_ADDRESS=${MAINNET_CONTRACTS.rewardToken}
YIELD_AGGREGATOR_ADDRESS=${MAINNET_CONTRACTS.yieldAggregator}`;

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            💎 Production Deployment Hub - Ethereum Mainnet
          </h1>
          <p className="text-slate-400 text-lg">
            Your contracts are deployed on Ethereum Mainnet • Chain ID: 1 • Real blockchain transactions
          </p>
        </motion.div>

        {/* Mainnet Contract Status */}
        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <AlertTitle className="text-green-300 text-xl">✅ Contracts Live on Ethereum Mainnet!</AlertTitle>
          <AlertDescription className="text-green-200">
            <div className="space-y-4 mt-3">
              <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/30">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-green-300 text-lg">HyperRewardToken (Mainnet)</p>
                  <Badge className="bg-green-500/20 text-green-400">Chain ID: 1</Badge>
                </div>
                <code className="text-green-400 text-sm block mb-2">{MAINNET_CONTRACTS.rewardToken}</code>
                <a
                  href={`${MAINNET_CONTRACTS.explorerUrl}/address/${MAINNET_CONTRACTS.rewardToken}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Etherscan (Mainnet)
                </a>
              </div>
              
              <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/30">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-green-300 text-lg">YieldAggregator (Mainnet)</p>
                  <Badge className="bg-green-500/20 text-green-400">Chain ID: 1</Badge>
                </div>
                <code className="text-green-400 text-sm block mb-2">{MAINNET_CONTRACTS.yieldAggregator}</code>
                <a
                  href={`${MAINNET_CONTRACTS.explorerUrl}/address/${MAINNET_CONTRACTS.yieldAggregator}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Etherscan (Mainnet)
                </a>
              </div>

              <Alert className="border-blue-500/30 bg-blue-500/10">
                <Zap className="w-4 h-4 text-blue-400" />
                <AlertDescription className="text-blue-200 text-sm">
                  <p className="font-bold mb-2">⚠️ ETHEREUM MAINNET ONLY - NO TESTNETS</p>
                  <p>These contracts are deployed on Ethereum Mainnet (Chain ID: 1). All transactions are real and require ETH for gas fees.</p>
                  <p className="mt-2">❌ No Sepolia, No Goerli, No test networks supported.</p>
                </AlertDescription>
              </Alert>
            </div>
          </AlertDescription>
        </Alert>

        {/* Backend Deployment Code */}
        <Tabs defaultValue="backend" className="space-y-6">
          <TabsList className="bg-slate-900/50 border border-slate-700">
            <TabsTrigger value="backend">main.py (Backend)</TabsTrigger>
            <TabsTrigger value="requirements">requirements.txt</TabsTrigger>
            <TabsTrigger value="env">.env Configuration</TabsTrigger>
          </TabsList>

          <TabsContent value="backend">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className="w-6 h-6 text-blue-400" />
                    main.py - Production Backend (Mainnet Only)
                  </div>
                  <Button
                    onClick={() => copyToClipboard(backendCode, 'backend')}
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                    size="sm"
                  >
                    {copiedCode === 'backend' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-cyan-400 border border-slate-800 max-h-96 overflow-y-auto">
                  <code>{backendCode}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requirements">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-6 h-6 text-purple-400" />
                    requirements.txt
                  </div>
                  <Button
                    onClick={() => copyToClipboard(requirementsTxt, 'requirements')}
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                    size="sm"
                  >
                    {copiedCode === 'requirements' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-purple-400 border border-slate-800">
                  <code>{requirementsTxt}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="env">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-6 h-6 text-green-400" />
                    .env - Environment Variables (MAINNET ONLY)
                  </div>
                  <Button
                    onClick={() => copyToClipboard(envConfig, 'env')}
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                    size="sm"
                  >
                    {copiedCode === 'env' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="border-yellow-500/30 bg-yellow-500/10 mb-4">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <AlertDescription className="text-yellow-200 text-sm">
                    <p className="font-bold">⚠️ Security Warning:</p>
                    <p>Never commit your .env file to GitHub! Keep your private keys secret.</p>
                  </AlertDescription>
                </Alert>
                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-green-400 border border-slate-800">
                  <code>{envConfig}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Deployment Steps */}
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
          <CardHeader>
            <CardTitle className="text-green-300 flex items-center gap-2">
              <Rocket className="w-6 h-6" />
              🚀 Deploy Backend to Railway (5 Minutes)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                step: 1,
                title: "Get Alchemy API Key (Mainnet)",
                desc: "Sign up at alchemy.com → Create Mainnet app → Copy API key",
                important: "MUST be Ethereum Mainnet, NOT testnet!"
              },
              {
                step: 2,
                title: "Prepare Your Admin Private Key",
                desc: "Export private key from MetaMask → This wallet will send tokens",
                important: "Needs ETH for gas fees (~$20-50)"
              },
              {
                step: 3,
                title: "Create GitHub Repository",
                desc: "Create new repo → Add main.py, requirements.txt (NO .env!)",
                important: "Push to GitHub main branch"
              },
              {
                step: 4,
                title: "Deploy to Railway.app",
                desc: "Login to railway.app → New Project → Deploy from GitHub",
                important: "Free tier available"
              },
              {
                step: 5,
                title: "Set Environment Variables in Railway",
                desc: "Railway Dashboard → Variables → Add all from .env file",
                important: "ALCHEMY_API_KEY, ADMIN_PRIVATE_KEY required"
              },
              {
                step: 6,
                title: "Get Your Railway URL",
                desc: "Settings → Networking → Copy your .up.railway.app URL",
                important: "Use this in Ultra Earning Engine config"
              },
              {
                step: 7,
                title: "Test Backend Connection",
                desc: "Go to Ultra Earning Engine → Click 'Test Connection'",
                important: "Should show 'Backend Online' with Chain ID: 1"
              }
            ].map((phase) => (
              <div key={phase.step} className="border border-green-500/30 rounded-lg p-4 bg-slate-800/30">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {phase.step}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-green-200 mb-1">{phase.title}</h3>
                    <p className="text-sm text-green-100 mb-2">{phase.desc}</p>
                    <Badge className="bg-blue-500/20 text-blue-300 text-xs">
                      💡 {phase.important}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Important Notes */}
        <Alert className="border-orange-500/50 bg-orange-500/10">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
          <AlertTitle className="text-orange-300 text-xl">⚠️ Production Checklist</AlertTitle>
          <AlertDescription className="text-orange-200">
            <ul className="space-y-2 mt-3 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span><strong>Ethereum Mainnet Only:</strong> Chain ID must be 1. No testnets.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span><strong>Fund Admin Wallet:</strong> Your admin wallet needs ETH for gas (~$20-50 worth).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span><strong>Fund Token Contract:</strong> Admin wallet needs tokens to distribute to users.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span><strong>Security:</strong> Never expose private keys. Use Railway environment variables.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span><strong>Monitor Gas Prices:</strong> High gas = expensive withdrawals. Use during low traffic.</span>
              </li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}

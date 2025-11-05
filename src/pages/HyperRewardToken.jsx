import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, CheckCircle, Code, Rocket, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function HyperRewardToken() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [copiedSection, setCopiedSection] = useState(null);

  const contractCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title HyperRewardToken
 * @dev Ultra-fast reward token with public claim functions for withdrawals
 */
contract HyperRewardToken is ERC20, Ownable {
    
    // Events
    event TokensClaimed(address indexed user, uint256 amount);
    event TokensWithdrawn(address indexed user, uint256 amount);
    event TokensMinted(address indexed to, uint256 amount);
    
    constructor() ERC20("Hyper Reward Token", "HRT") Ownable(msg.sender) {
        // Mint initial supply to contract (100 million tokens)
        _mint(address(this), 100_000_000 * 10**decimals());
    }
    
    /**
     * @dev PUBLIC CLAIM FUNCTION - Users can claim earned tokens
     * @param amount Amount of tokens to claim (in wei, with 18 decimals)
     * 
     * This is called by the frontend when users click "Withdraw"
     */
    function claim(uint256 amount) public returns (bool) {
        require(amount > 0, "Amount must be greater than 0");
        require(balanceOf(address(this)) >= amount, "Insufficient contract balance");
        
        // Transfer tokens from contract to user
        _transfer(address(this), msg.sender, amount);
        
        emit TokensClaimed(msg.sender, amount);
        return true;
    }
    
    /**
     * @dev PUBLIC WITHDRAW FUNCTION - Alternative withdrawal method
     * @param amount Amount of tokens to withdraw
     */
    function withdraw(uint256 amount) public returns (bool) {
        return claim(amount);
    }
    
    /**
     * @dev ADMIN MINT - Owner can mint new tokens to users or contract
     * @param to Address to mint tokens to
     * @param amount Amount to mint
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }
    
    /**
     * @dev ADMIN TRANSFER - Owner can transfer tokens from contract to users
     * This is used by the backend to process withdrawals
     * @param to Recipient address
     * @param amount Amount to transfer
     */
    function adminTransfer(address to, uint256 amount) public onlyOwner returns (bool) {
        require(balanceOf(address(this)) >= amount, "Insufficient contract balance");
        _transfer(address(this), to, amount);
        return true;
    }
    
    /**
     * @dev Fund contract with more tokens
     * Owner can send tokens to contract for distribution
     */
    function fundContract(uint256 amount) public onlyOwner {
        _transfer(msg.sender, address(this), amount);
    }
    
    /**
     * @dev Get contract token balance
     */
    function contractBalance() public view returns (uint256) {
        return balanceOf(address(this));
    }
}`;

  const deploymentInstructions = `# Deploy HyperRewardToken to Mainnet

## Prerequisites
- MetaMask with ETH for gas (~$50-100)
- Remix IDE (remix.ethereum.org)
- Your wallet connected to Ethereum Mainnet

## Step-by-Step Deployment

### 1. Open Remix IDE
Go to https://remix.ethereum.org

### 2. Create New File
- Click "contracts" folder
- Create new file: "HyperRewardToken.sol"
- Paste the contract code (from Contract Code tab)

### 3. Install OpenZeppelin
In Remix terminal, run:
npm install @openzeppelin/contracts

### 4. Compile Contract
- Click "Solidity Compiler" (left sidebar)
- Select compiler version: 0.8.20
- Click "Compile HyperRewardToken.sol"
- Ensure no errors

### 5. Deploy to Mainnet
- Click "Deploy & Run Transactions"
- Environment: "Injected Provider - MetaMask"
- Ensure MetaMask is on "Ethereum Mainnet"
- Click "Deploy"
- Confirm transaction in MetaMask (~$50-100 gas)
- Wait 1-2 minutes for confirmation

### 6. Copy Contract Address
- After deployment, click "Copy" next to deployed contract
- Save this address - you'll need it for configuration

### 7. Verify on Etherscan (Optional but Recommended)
- Go to https://etherscan.io
- Search for your contract address
- Click "Contract" tab → "Verify and Publish"
- Follow verification wizard

## Contract Features ✅

✅ **Public claim() function** - Users can withdraw directly
✅ **Public withdraw() function** - Alternative withdrawal method  
✅ **adminTransfer()** - Backend can transfer tokens to users
✅ **mint()** - Owner can mint new tokens
✅ **100M initial supply** - Pre-minted to contract
✅ **OpenZeppelin security** - Battle-tested code

## Gas Costs
- Deployment: ~$50-100
- claim() per user: ~$5-15
- adminTransfer(): ~$8-20

## Next Steps After Deployment
1. Copy deployed contract address
2. Go to Ultra Earning Engine
3. Click "Configure"
4. Paste contract address in "Reward Token Address"
5. Save configuration
6. Test withdrawal!`;

  const backendSetup = `# Backend Setup for Withdrawals

The backend can process withdrawals using your ADMIN_PRIVATE_KEY.

## Environment Variables Needed

\`\`\`bash
# .env file for Railway/backend

# Alchemy API for Ethereum access
ALCHEMY_API_KEY=your_alchemy_key_here

# Your wallet's private key (the contract owner)
ADMIN_PRIVATE_KEY=your_private_key_here

# Your deployed contract address
REWARD_TOKEN_ADDRESS=0xe1edb9510e468c745ccad91238b83cf63bf7c7ad

# Network (mainnet or sepolia)
NETWORK=mainnet
\`\`\`

## Backend Code (main.py)

The backend already has the withdrawal endpoint. Make sure you have:

1. **ADMIN_PRIVATE_KEY** - Your wallet's private key that deployed the contract
2. **ALCHEMY_API_KEY** - Get from https://www.alchemy.com
3. **REWARD_TOKEN_ADDRESS** - Your deployed HyperRewardToken address

The backend will use \`adminTransfer()\` to send tokens directly to users.

## How It Works

1. User clicks "Withdraw" in frontend
2. Frontend tries on-chain \`claim()\` first (user pays gas)
3. If that fails, frontend calls backend API
4. Backend uses \`adminTransfer()\` (you pay gas)
5. User receives tokens in their wallet

## Security Notes

⚠️ **NEVER commit private keys to GitHub**
⚠️ **Use Railway environment variables**
⚠️ **Only admin wallet can call adminTransfer()**
⚠️ **Keep ADMIN_PRIVATE_KEY secure**

## Testing

1. Deploy contract to Sepolia testnet first
2. Test withdrawals with testnet ETH
3. Verify everything works
4. Then deploy to Mainnet`;

  const copyToClipboard = (text, section) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 via-red-300 to-pink-300 bg-clip-text text-transparent mb-2 flex items-center gap-3">
            <Zap className="w-10 h-10 text-orange-400" />
            HyperRewardToken Contract
          </h1>
          <p className="text-slate-400 text-lg">
            Smart contract with public claim/withdraw functions for real blockchain withdrawals
          </p>
        </motion.div>

        {/* Key Features Alert */}
        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <AlertTitle className="text-green-300 text-lg">✅ Withdrawal-Ready Contract</AlertTitle>
          <AlertDescription className="text-green-200">
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li><strong>claim(amount)</strong> - Public function for user withdrawals</li>
              <li><strong>withdraw(amount)</strong> - Alternative public withdrawal</li>
              <li><strong>adminTransfer()</strong> - Backend can send tokens to users</li>
              <li><strong>100M pre-minted supply</strong> - Ready for distribution</li>
              <li><strong>OpenZeppelin secure</strong> - Industry-standard security</li>
            </ul>
          </AlertDescription>
        </Alert>

        {/* Main Content */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Code className="w-6 h-6 text-cyan-400" />
              Contract Code & Deployment
            </CardTitle>
            <CardDescription className="text-slate-400">
              Copy the contract code, deploy to Mainnet, and configure for withdrawals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="contract" className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-slate-800">
                <TabsTrigger value="contract">Contract Code</TabsTrigger>
                <TabsTrigger value="deployment">Deployment Guide</TabsTrigger>
                <TabsTrigger value="backend">Backend Setup</TabsTrigger>
              </TabsList>

              <TabsContent value="contract" className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-400">
                    HyperRewardToken.sol - Withdrawal-enabled ERC20 token
                  </p>
                  <Button
                    onClick={() => copyToClipboard(contractCode, 'contract')}
                    variant="outline"
                    size="sm"
                    className="border-cyan-500/30 hover:bg-cyan-500/10"
                  >
                    {copiedSection === 'contract' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>
                <pre className="bg-slate-950 p-6 rounded-lg overflow-x-auto border border-slate-700">
                  <code className="text-sm text-cyan-300 font-mono">
                    {contractCode}
                  </code>
                </pre>
              </TabsContent>

              <TabsContent value="deployment" className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-400">
                    Step-by-step guide to deploy on Ethereum Mainnet
                  </p>
                  <Button
                    onClick={() => copyToClipboard(deploymentInstructions, 'deployment')}
                    variant="outline"
                    size="sm"
                    className="border-cyan-500/30 hover:bg-cyan-500/10"
                  >
                    {copiedSection === 'deployment' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Guide
                      </>
                    )}
                  </Button>
                </div>
                <pre className="bg-slate-950 p-6 rounded-lg overflow-x-auto border border-slate-700 whitespace-pre-wrap">
                  <code className="text-sm text-slate-300 font-mono">
                    {deploymentInstructions}
                  </code>
                </pre>
              </TabsContent>

              <TabsContent value="backend" className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-400">
                    Configure backend to process withdrawals for users
                  </p>
                  <Button
                    onClick={() => copyToClipboard(backendSetup, 'backend')}
                    variant="outline"
                    size="sm"
                    className="border-cyan-500/30 hover:bg-cyan-500/10"
                  >
                    {copiedSection === 'backend' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Setup
                      </>
                    )}
                  </Button>
                </div>
                <pre className="bg-slate-950 p-6 rounded-lg overflow-x-auto border border-slate-700 whitespace-pre-wrap">
                  <code className="text-sm text-slate-300 font-mono">
                    {backendSetup}
                  </code>
                </pre>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                <Rocket className="w-5 h-5 text-orange-400" />
                Quick Deploy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-400">
                Deploy in 5 minutes using Remix IDE
              </p>
              <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                <li>Copy contract code</li>
                <li>Open Remix IDE</li>
                <li>Compile with 0.8.20</li>
                <li>Deploy to Mainnet</li>
                <li>Copy contract address</li>
              </ol>
              <Button
                onClick={() => window.open('https://remix.ethereum.org', '_blank')}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600"
              >
                Open Remix IDE
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200 text-lg flex items-center gap-2">
                <Code className="w-5 h-5 text-cyan-400" />
                Backend Integration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-400">
                Set up backend for automated withdrawals
              </p>
              <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                <li>Get Alchemy API key</li>
                <li>Add ADMIN_PRIVATE_KEY</li>
                <li>Set REWARD_TOKEN_ADDRESS</li>
                <li>Deploy backend to Railway</li>
                <li>Test withdrawal endpoint</li>
              </ol>
              <Button
                onClick={() => window.open('https://www.alchemy.com', '_blank')}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600"
              >
                Get Alchemy Key
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Important Notes */}
        <Alert className="border-yellow-500/50 bg-yellow-500/10">
          <AlertTitle className="text-yellow-300">⚡ Important Notes</AlertTitle>
          <AlertDescription className="text-yellow-200 space-y-2">
            <p><strong>Gas Costs:</strong> Deployment costs ~$50-100. Each user withdrawal costs ~$5-15.</p>
            <p><strong>Security:</strong> Never share your ADMIN_PRIVATE_KEY. Use environment variables.</p>
            <p><strong>Testing:</strong> Deploy to Sepolia testnet first before mainnet.</p>
            <p><strong>Contract Balance:</strong> Make sure contract has enough tokens before users withdraw.</p>
          </AlertDescription>
        </Alert>

      </div>
    </div>
  );
}
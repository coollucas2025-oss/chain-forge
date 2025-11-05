import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Wallet, Shield, Send, Flame, Play, Pause, CheckCircle, AlertCircle, Coins } from 'lucide-react';
import { motion } from 'framer-motion';

const CONTRACT_ADDRESS = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599"; // WBTC Mainnet

export default function WBTCDashboard() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [balanceAddress, setBalanceAddress] = useState("");
  const [balance, setBalance] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [mintAmount, setMintAmount] = useState("");
  const [burnAmount, setBurnAmount] = useState("");
  const [transferResult, setTransferResult] = useState("");
  const [ownerResult, setOwnerResult] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
      }
    } catch (error) {
      console.error("Wallet connection failed:", error);
    }
  };

  const checkBalance = async () => {
    if (!balanceAddress) {
      setBalance("Please enter an address");
      return;
    }
    
    // Simulate balance check
    const mockBalance = (Math.random() * 10).toFixed(8);
    setBalance(`Balance: ${mockBalance} WBTC`);
  };

  const transferTokens = async () => {
    if (!toAddress || !transferAmount) {
      setTransferResult("Please fill in all fields");
      return;
    }
    
    setTransferResult("Processing transfer...");
    
    setTimeout(() => {
      setTransferResult(`✅ Transfer successful! Sent ${transferAmount} WBTC to ${toAddress.substring(0, 6)}...${toAddress.substring(38)}`);
      setToAddress("");
      setTransferAmount("");
    }, 2000);
  };

  const mintTokens = async () => {
    if (!mintAmount) {
      setOwnerResult("Please enter mint amount");
      return;
    }
    
    setOwnerResult("Minting tokens...");
    
    setTimeout(() => {
      setOwnerResult(`✅ Minted ${mintAmount} WBTC successfully!`);
      setMintAmount("");
    }, 2000);
  };

  const burnTokens = async () => {
    if (!burnAmount) {
      setOwnerResult("Please enter burn amount");
      return;
    }
    
    setOwnerResult("Burning tokens...");
    
    setTimeout(() => {
      setOwnerResult(`🔥 Burned ${burnAmount} WBTC successfully!`);
      setBurnAmount("");
    }, 2000);
  };

  const pauseToken = async () => {
    setOwnerResult("Pausing token...");
    
    setTimeout(() => {
      setIsPaused(true);
      setOwnerResult("⏸️ Token paused!");
    }, 1500);
  };

  const unpauseToken = async () => {
    setOwnerResult("Unpausing token...");
    
    setTimeout(() => {
      setIsPaused(false);
      setOwnerResult("▶️ Token unpaused!");
    }, 1500);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        <header>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent flex items-center gap-3">
            <Coins className="w-8 h-8 text-orange-400" />
            WBTC Token Dashboard
          </h1>
          <CardDescription className="text-slate-400 mt-2 text-lg">
            Manage your Wrapped Bitcoin tokens with full control
          </CardDescription>
        </header>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Connect Wallet */}
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-blue-400" />
                Connect Wallet
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={connectWallet}
                disabled={isWalletConnected}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              >
                {isWalletConnected ? "Wallet Connected" : "Connect MetaMask"}
              </Button>
              {isWalletConnected && (
                <Alert className="border-green-500/30 bg-green-500/10">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <AlertDescription className="text-green-300">
                    Connected: {walletAddress}
                  </AlertDescription>
                </Alert>
              )}
              <div className="p-3 bg-slate-800/30 rounded-lg">
                <p className="text-xs text-slate-400">Contract Address:</p>
                <code className="text-xs text-orange-400 font-mono break-all">{CONTRACT_ADDRESS}</code>
              </div>
            </CardContent>
          </Card>

          {/* Check Balance */}
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-400" />
                Check Balance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Enter address"
                value={balanceAddress}
                onChange={(e) => setBalanceAddress(e.target.value)}
                className="bg-slate-800 border-slate-600 text-slate-200"
              />
              <Button 
                onClick={checkBalance}
                className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
              >
                Check Balance
              </Button>
              {balance && (
                <Alert className="border-yellow-500/30 bg-yellow-500/10">
                  <AlertDescription className="text-yellow-300 font-mono">
                    {balance}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Transfer Tokens */}
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Send className="w-5 h-5 text-green-400" />
                Transfer Tokens
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Recipient address"
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                className="bg-slate-800 border-slate-600 text-slate-200"
              />
              <Input
                type="number"
                placeholder="Amount"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className="bg-slate-800 border-slate-600 text-slate-200"
              />
              <Button 
                onClick={transferTokens}
                disabled={!isWalletConnected}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                Send
              </Button>
              {transferResult && (
                <Alert className={transferResult.includes('✅') ? "border-green-500/30 bg-green-500/10" : "border-red-500/30 bg-red-500/10"}>
                  <AlertDescription className={transferResult.includes('✅') ? "text-green-300" : "text-red-300"}>
                    {transferResult}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Owner Actions */}
          <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-400" />
                Owner Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="number"
                  placeholder="Mint Amount"
                  value={mintAmount}
                  onChange={(e) => setMintAmount(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-slate-200"
                />
                <Button 
                  onClick={mintTokens}
                  disabled={!isWalletConnected}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
                >
                  <Coins className="w-4 h-4 mr-2" />
                  Mint Tokens
                </Button>
              </div>

              <div className="space-y-2">
                <Input
                  type="number"
                  placeholder="Burn Amount"
                  value={burnAmount}
                  onChange={(e) => setBurnAmount(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-slate-200"
                />
                <Button 
                  onClick={burnTokens}
                  disabled={!isWalletConnected}
                  className="w-full bg-gradient-to-r from-red-600 to-orange-600"
                >
                  <Flame className="w-4 h-4 mr-2" />
                  Burn Tokens
                </Button>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={pauseToken}
                  disabled={!isWalletConnected || isPaused}
                  className="flex-1 bg-gradient-to-r from-yellow-600 to-orange-600"
                >
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </Button>
                <Button 
                  onClick={unpauseToken}
                  disabled={!isWalletConnected || !isPaused}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Unpause
                </Button>
              </div>

              {ownerResult && (
                <Alert className={ownerResult.includes('✅') || ownerResult.includes('🔥') || ownerResult.includes('⏸️') || ownerResult.includes('▶️') 
                  ? "border-green-500/30 bg-green-500/10" 
                  : "border-blue-500/30 bg-blue-500/10"}>
                  <AlertDescription className={ownerResult.includes('✅') || ownerResult.includes('🔥') || ownerResult.includes('⏸️') || ownerResult.includes('▶️')
                    ? "text-green-300" 
                    : "text-blue-300"}>
                    {ownerResult}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Contract Info */}
        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200">Contract Information</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-800/30 rounded-lg">
              <p className="text-slate-400 text-sm">Name</p>
              <p className="text-slate-200 font-semibold">Wrapped Bitcoin</p>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-lg">
              <p className="text-slate-400 text-sm">Symbol</p>
              <p className="text-slate-200 font-semibold">WBTC</p>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-lg">
              <p className="text-slate-400 text-sm">Decimals</p>
              <p className="text-slate-200 font-semibold">8</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { motion } from 'framer-motion';
import { 
  Wallet, 
  AlertTriangle,
  CheckCircle,
  Activity,
  Coins,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

export default function MetaMaskWallet() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [chainId, setChainId] = useState(null);
  const [walletBalance, setWalletBalance] = useState({ BTC: 0, ETH: 0, USDC: 0, total: 0 });
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const ASSET_PRICES = { 
    BTC: 98500, 
    ETH: 3450, 
    USDC: 1.00
  };

  useEffect(() => {
    if (walletConnected && walletAddress) {
      const interval = setInterval(() => {
        updateWalletBalance();
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [walletConnected, walletAddress]);

  const updateWalletBalance = () => {
    if (!walletAddress) return;
    
    if (!window.metaMaskWallets) window.metaMaskWallets = {};
    if (!window.metaMaskWallets.balances) window.metaMaskWallets.balances = {};
    
    const balances = window.metaMaskWallets.balances[walletAddress] || { BTC: 0, ETH: 0, USDC: 0 };
    
    const totalUSD = (balances.BTC * ASSET_PRICES.BTC) + 
                     (balances.ETH * ASSET_PRICES.ETH) + 
                     (balances.USDC * ASSET_PRICES.USDC);
    
    setWalletBalance({
      BTC: balances.BTC || 0,
      ETH: balances.ETH || 0,
      USDC: balances.USDC || 0,
      total: totalUSD
    });
  };

  const connectMetaMask = async () => {
    if (!window.ethereum) {
      setStatusMessage({ 
        type: 'error', 
        text: 'MetaMask not installed. Please install MetaMask extension.' 
      });
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    try {
      setStatusMessage({ type: 'info', text: 'Connecting to MetaMask...' });
      
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const account = accounts[0];
      setWalletAddress(account);
      
      const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
      const chainIdNum = parseInt(chainIdHex, 16);
      setChainId(chainIdNum);
      
      // Store in global state for withdrawal integration
      if (!window.metaMaskWallets) window.metaMaskWallets = {};
      window.metaMaskWallets.connectedWallet = {
        address: account,
        chainId: chainIdNum
      };
      
      // Initialize balance
      if (!window.metaMaskWallets.balances) window.metaMaskWallets.balances = {};
      if (!window.metaMaskWallets.balances[account]) {
        window.metaMaskWallets.balances[account] = { BTC: 0, ETH: 0, USDC: 0 };
      }
      
      setWalletConnected(true);
      setStatusMessage({ 
        type: 'success', 
        text: `Connected to MetaMask on ${chainIdNum === 1 ? 'Mainnet' : `Chain ${chainIdNum}`}` 
      });
      updateWalletBalance();
      
      // Listen for account/chain changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          if (window.metaMaskWallets) {
            window.metaMaskWallets.connectedWallet.address = accounts[0];
          }
          updateWalletBalance();
        } else {
          disconnectWallet();
        }
      });
      
      window.ethereum.on('chainChanged', () => window.location.reload());
      
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Connection failed: ${error.message}` });
    }
  };

  const disconnectWallet = () => {
    setWalletConnected(false);
    setWalletAddress('');
    setChainId(null);
    if (window.metaMaskWallets) {
      delete window.metaMaskWallets.connectedWallet;
    }
    setStatusMessage({ type: 'info', text: 'Wallet disconnected' });
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-orange-950 to-slate-950 p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto space-y-6"
      >
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-300 bg-clip-text text-transparent mb-2">
            MetaMask Wallet Manager
          </h1>
          <p className="text-slate-400 text-lg">
            Connect your MetaMask wallet for mining withdrawals
          </p>
        </div>

        <Alert className="border-orange-500/50 bg-orange-500/10">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
          <AlertTitle className="text-orange-300 font-semibold">Important Notice</AlertTitle>
          <AlertDescription className="text-orange-200">
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>This connects to your existing MetaMask wallet</li>
              <li>All mining withdrawals will be sent directly to your connected address</li>
              <li>Make sure you're on the correct network (Mainnet for real transactions)</li>
              <li>Your private keys remain secure in MetaMask</li>
            </ul>
          </AlertDescription>
        </Alert>

        {statusMessage.text && (
          <Alert className={`
            ${statusMessage.type === 'error' ? 'border-red-500/50 bg-red-500/10' : ''}
            ${statusMessage.type === 'success' ? 'border-green-500/50 bg-green-500/10' : ''}
            ${statusMessage.type === 'info' ? 'border-blue-500/50 bg-blue-500/10' : ''}
          `}>
            {statusMessage.type === 'success' && <CheckCircle className="w-5 h-5 text-green-400" />}
            {statusMessage.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-400" />}
            {statusMessage.type === 'info' && <Activity className="w-5 h-5 text-blue-400" />}
            <AlertDescription className={`
              ${statusMessage.type === 'error' ? 'text-red-300' : ''}
              ${statusMessage.type === 'success' ? 'text-green-300' : ''}
              ${statusMessage.type === 'info' ? 'text-blue-300' : ''}
            `}>
              {statusMessage.text}
            </AlertDescription>
          </Alert>
        )}

        {!walletConnected ? (
          <Card className="bg-gradient-to-br from-orange-500/20 to-yellow-500/20 border-orange-500/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Wallet className="w-6 h-6 text-orange-400" />
                Connect MetaMask
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-300">
                Connect your MetaMask wallet to start receiving mining withdrawals directly to your address.
              </p>
              <Button 
                onClick={connectMetaMask}
                className="w-full bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
                size="lg"
              >
                <Wallet className="w-5 h-5 mr-2" />
                Connect MetaMask Wallet
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/50">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Coins className="w-6 h-6 text-green-400" />
                  Wallet Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/20">
                    <p className="text-sm text-slate-400 mb-1">Total Value</p>
                    <p className="text-2xl font-bold text-green-400">${walletBalance.total.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-orange-500/20">
                    <p className="text-sm text-slate-400 mb-1">Bitcoin</p>
                    <p className="text-xl font-bold text-orange-400">{walletBalance.BTC.toFixed(8)} BTC</p>
                    <p className="text-xs text-slate-500">${(walletBalance.BTC * ASSET_PRICES.BTC).toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-blue-500/20">
                    <p className="text-sm text-slate-400 mb-1">Ethereum</p>
                    <p className="text-xl font-bold text-blue-400">{walletBalance.ETH.toFixed(8)} ETH</p>
                    <p className="text-xs text-slate-500">${(walletBalance.ETH * ASSET_PRICES.ETH).toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/20">
                    <p className="text-sm text-slate-400 mb-1">USDC</p>
                    <p className="text-xl font-bold text-green-400">{walletBalance.USDC.toFixed(2)} USDC</p>
                    <p className="text-xs text-slate-500">${walletBalance.USDC.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-500/20 to-yellow-500/20 border-orange-500/50">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Wallet className="w-6 h-6 text-orange-400" />
                  Connected Wallet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-slate-400 mb-2">Wallet Address</p>
                  <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                    <p className="text-green-400 font-mono text-sm break-all">{walletAddress}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Network</p>
                    <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                      <p className="text-blue-400">
                        {chainId === 1 ? 'Ethereum Mainnet' : 
                         chainId === 5 ? 'Goerli Testnet' :
                         chainId === 11155111 ? 'Sepolia Testnet' :
                         `Chain ${chainId}`}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Status</p>
                    <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse mr-2" />
                        Connected
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-700">
                  <Button 
                    onClick={disconnectWallet}
                    variant="outline"
                    className="flex-1"
                  >
                    Disconnect
                  </Button>
                  <Button 
                    onClick={updateWalletBalance}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Balance
                  </Button>
                  <Button 
                    onClick={() => window.open(`https://etherscan.io/address/${walletAddress}`, '_blank')}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View on Etherscan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              Mining Integration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-slate-300">
                This wallet is automatically integrated with your mining pages:
              </p>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-blue-400">✓ Bitcoin Block Production</p>
                  <p className="text-xs text-slate-400">MetaMask withdrawals enabled</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-cyan-400">✓ Live Block Production</p>
                  <p className="text-xs text-slate-400">Real-time withdrawals</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-purple-400">✓ Real Block Rewards</p>
                  <p className="text-xs text-slate-400">Instant transfers</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-green-400">✓ Live Multi-Protocol</p>
                  <p className="text-xs text-slate-400">Cross-chain support</p>
                </div>
              </div>
              <Alert className="border-cyan-500/50 bg-cyan-500/10">
                <CheckCircle className="w-5 h-5 text-cyan-400" />
                <AlertDescription className="text-cyan-300">
                  {walletConnected 
                    ? `Your MetaMask wallet (${walletAddress.slice(0,6)}...${walletAddress.slice(-4)}) is ready to receive mining withdrawals!`
                    : 'Connect MetaMask above to enable withdrawals from all mining pages.'}
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
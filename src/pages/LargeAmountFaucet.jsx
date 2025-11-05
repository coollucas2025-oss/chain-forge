import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Droplets, Wallet, Bitcoin, CheckCircle, Loader2, Coins, Timer } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const FAUCET_AMOUNT = 0.1; // 0.1 WBTC
const COOLDOWN_SECONDS = 3600; // 1 hour

export default function LargeAmountFaucet() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isClaiming, setIsClaiming] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [cooldown, setCooldown] = useState(0);
  
  useEffect(() => {
    if (!isAuthorized) return;

    const lastClaimTime = localStorage.getItem('largeFaucetLastClaim');
    if (lastClaimTime) {
      const timePassed = Math.floor((Date.now() - parseInt(lastClaimTime)) / 1000);
      const remainingCooldown = COOLDOWN_SECONDS - timePassed;
      if (remainingCooldown > 0) {
        setCooldown(remainingCooldown);
      }
    }
  }, [isAuthorized]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => {
        setCooldown(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const handleClaim = async () => {
    if (!walletAddress.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid wallet address.' });
      return;
    }
    if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress.trim())) {
        setStatusMessage({ type: 'error', text: 'Invalid wallet address format.' });
        return;
    }

    setIsClaiming(true);
    setStatusMessage({ type: 'info', text: 'Processing your faucet claim...' });

    // Simulate a network request
    setTimeout(() => {
      setIsClaiming(false);
      setStatusMessage({ type: 'success', text: `Successfully sent ${FAUCET_AMOUNT} WBTC to your address.` });
      
      localStorage.setItem('largeFaucetLastClaim', Date.now().toString());
      setCooldown(COOLDOWN_SECONDS);
      setWalletAddress('');

      setTimeout(() => setStatusMessage({ type: '', text: '' }), 8000);
    }, 2500);
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <Card className="bg-slate-900/50 border-slate-700 shadow-2xl shadow-cyan-500/10">
          <CardHeader>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                        <Droplets className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-slate-200 text-2xl">Large Amount Faucet</CardTitle>
                        <CardDescription className="text-slate-400">Claim a significant amount of testnet WBTC.</CardDescription>
                    </div>
                </div>
                 <Badge variant="outline" className="border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                    <Bitcoin className="w-3 h-3 mr-1.5" /> WBTC
                </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            
            <Card className="bg-slate-800/40 border-slate-700/50">
                <CardContent className="p-6 flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-sm">Faucet Amount</p>
                        <p className="text-3xl font-bold text-white">{FAUCET_AMOUNT} WBTC</p>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-400 text-sm">Cooldown</p>
                        <p className="text-xl font-mono text-slate-300">1 Hour</p>
                    </div>
                </CardContent>
            </Card>

            {statusMessage.text && (
              <Alert variant={statusMessage.type === 'error' ? 'destructive' : 'default'} className={`
                ${statusMessage.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-300' : ''}
                ${statusMessage.type === 'info' ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : ''}
              `}>
                {statusMessage.type === 'success' && <CheckCircle className="h-4 w-4" />}
                <AlertDescription>{statusMessage.text}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="walletAddress" className="text-sm font-medium text-slate-300">Your WBTC Wallet Address</label>
                <div className="relative">
                  <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="walletAddress"
                    placeholder="0x..."
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    className="pl-10 bg-slate-800 border-slate-600 text-slate-200"
                    disabled={isClaiming || cooldown > 0}
                  />
                </div>
              </div>

              <Button
                onClick={handleClaim}
                disabled={isClaiming || cooldown > 0}
                className="w-full text-lg py-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 shadow-lg hover:shadow-cyan-500/20 disabled:opacity-50"
              >
                {isClaiming ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : cooldown > 0 ? (
                  <div className="flex items-center gap-2">
                    <Timer className="w-5 h-5" />
                    <span>Cooldown: {formatTime(cooldown)}</span>
                  </div>
                ) : (
                   'Claim Tokens'
                )}
              </Button>
            </div>
            
            <p className="text-xs text-slate-500 text-center">
                This is a simulated faucet for testing purposes. Funds are not real cryptocurrency.
            </p>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
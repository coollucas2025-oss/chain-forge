import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Cpu, Clock, Award, Shield, Link as LinkIcon, Wallet, Activity, Loader2 } from 'lucide-react';

// SIMULATION CONSTANTS
const BASE_REWARD_RATE = 0.05; // Tokens per second at base score
const SCORE_DECAY_RATE = 0.5; // Points per second
const SCORE_INCREASE_PER_CLICK = 5;

export default function MiningAddon({ userProfile, onUpdateProfile }) {
  const [isMining, setIsMining] = useState(false);
  const [uptime, setUptime] = useState(0);
  const [activityScore, setActivityScore] = useState(100);
  const [rewardsThisSession, setRewardsThisSession] = useState(0);
  
  const [coinbaseAddress, setCoinbaseAddress] = useState(userProfile?.coinbase_deposit_address || '');
  const [isSavingCoinbase, setIsSavingCoinbase] = useState(false);

  const miningIntervalRef = useRef(null);
  const uptimeIntervalRef = useRef(null);

  useEffect(() => {
    const handleUserActivity = () => {
      setActivityScore(prev => Math.min(500, prev + SCORE_INCREASE_PER_CLICK));
    };

    window.addEventListener('click', handleUserActivity);
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);

    return () => {
      window.removeEventListener('click', handleUserActivity);
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      clearInterval(miningIntervalRef.current);
      clearInterval(uptimeIntervalRef.current);
    };
  }, []);

  const startMining = () => {
    // In a real app, you would verify wallet signature here
    setIsMining(true);
    
    uptimeIntervalRef.current = setInterval(() => setUptime(prev => prev + 1), 1000);
    
    miningIntervalRef.current = setInterval(() => {
      // Decay activity score over time
      setActivityScore(prev => Math.max(0, prev - SCORE_DECAY_RATE));

      // Calculate rewards based on activity score
      const rewardMultiplier = 1 + (activityScore / 100); // Higher score = higher reward
      const reward = BASE_REWARD_RATE * rewardMultiplier;
      
      setRewardsThisSession(prev => prev + reward);
      onUpdateProfile({ token_balance: (userProfile.token_balance || 0) + reward, activity_score: activityScore });
    }, 1000);
  };

  const stopMining = () => {
    setIsMining(false);
    clearInterval(miningIntervalRef.current);
    clearInterval(uptimeIntervalRef.current);
    setUptime(0);
    setRewardsThisSession(0);
  };

  const handleSaveCoinbase = async () => {
    setIsSavingCoinbase(true);
    // SIMULATE: Backend call to save the address
    await new Promise(res => setTimeout(res, 1000));
    onUpdateProfile({ coinbase_deposit_address: coinbaseAddress });
    setIsSavingCoinbase(false);
    alert('Coinbase address saved!');
  };

  const formatUptime = (seconds) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl w-full">
      <CardHeader>
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Zap className="w-6 h-6 text-green-400" />
          Proof of Engagement Miner
        </CardTitle>
        <CardDescription className="text-slate-400">
          Earn tokens by interacting with the site. 100,000x more efficient than traditional mining.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center">
          <Button
            onClick={isMining ? stopMining : startMining}
            size="lg"
            className={`w-48 h-16 rounded-full text-xl font-bold transition-all duration-300 ${
              isMining
                ? 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-500/20'
                : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20'
            }`}
          >
            {isMining ? 'Stop Mining' : 'Start Mining'}
          </Button>
        </div>

        <AnimatePresence>
        {isMining && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-400 flex items-center justify-center gap-1"><Clock size={14}/> Uptime</p>
                <p className="font-mono text-lg font-bold text-slate-200">{formatUptime(uptime)}</p>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-400 flex items-center justify-center gap-1"><Activity size={14}/> Activity Score</p>
                <p className="font-mono text-lg font-bold text-green-400">{activityScore.toFixed(0)}</p>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-400 flex items-center justify-center gap-1"><Award size={14}/> Tier</p>
                <p className="font-mono text-lg font-bold text-yellow-400">{userProfile?.mining_tier}</p>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-400 flex items-center justify-center gap-1"><Cpu size={14}/> Session Rewards</p>
                <p className="font-mono text-lg font-bold text-cyan-400">{rewardsThisSession.toFixed(4)}</p>
              </div>
            </div>
            <div>
              <Progress value={activityScore / 5} className="w-full h-3 [&>*]:bg-green-500" />
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        <div className="border-t border-slate-700 pt-4">
          <h4 className="font-semibold text-slate-300 mb-2">Direct Coinbase Deposit</h4>
          <p className="text-sm text-slate-400 mb-3">
            Enter your Coinbase email or wallet address to have rewards sent directly to your account.
          </p>
          <div className="flex gap-2">
            <Input 
              placeholder="your.email@coinbase.com or 0x..."
              value={coinbaseAddress}
              onChange={(e) => setCoinbaseAddress(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-200"
            />
            <Button onClick={handleSaveCoinbase} disabled={isSavingCoinbase}>
              {isSavingCoinbase ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Save'}
            </Button>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
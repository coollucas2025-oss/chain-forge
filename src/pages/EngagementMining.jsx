
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { MiningProfile } from '@/api/entities';
import { RewardLedger } from '@/api/entities';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Gift, BarChart2, Users, Loader2, Shield, Settings } from 'lucide-react';

import MiningAddon from '../components/mining/MiningAddon';
import WalletConnector from '../components/wallet/WalletConnector';

export default function EngagementMiningPage() {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [rewardHistory, setRewardHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);

                // Check if user has a mining profile, create if not
                let userProfile = await MiningProfile.filter({ user_id: currentUser.id });
                if (userProfile.length === 0) {
                    const referralCode = Math.random().toString(36).substring(2, 10).toUpperCase();
                    userProfile = await MiningProfile.create({ user_id: currentUser.id, referral_code: referralCode });
                } else {
                    userProfile = userProfile[0];
                }
                setProfile(userProfile);

                const history = await RewardLedger.filter({ user_id: currentUser.id }, "-created_date", 20);
                setRewardHistory(history);
            } catch (error) {
                console.error("Error loading user data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const handleProfileUpdate = async (data) => {
        if (!profile) return;
        const updatedProfile = await MiningProfile.update(profile.id, data);
        setProfile(updatedProfile);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950">
                <Loader2 className="w-12 h-12 text-green-400 animate-spin" />
            </div>
        );
    }
    
    if (!profile) {
        return (
          <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
            <p>Could not load your mining profile. Please refresh the page.</p>
          </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent">
                        Engagement Mining Dashboard
                    </h1>
                    <p className="text-slate-400 mt-2 text-lg">
                        Your central hub for mining, rewards, and referrals.
                    </p>
                </motion.div>
                
                <div className="grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                        <MiningAddon userProfile={profile} onUpdateProfile={handleProfileUpdate} />
                    </div>
                    
                    <div className="space-y-8">
                        <WalletConnector/>
                        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                            <CardHeader>
                                <CardTitle className="text-slate-200">Your Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Total Balance</span>
                                    <span className="font-bold text-2xl text-green-400">
                                        {(profile.token_balance || 0).toFixed(4)} <span className="text-lg">ENGAGE</span>
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Staked Amount</span>
                                    <span className="font-medium text-slate-200">{(profile.staked_amount || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Mining Tier</span>
                                    <span className="font-medium text-yellow-400">{profile.mining_tier}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <Tabs defaultValue="history" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 bg-slate-800 border-slate-700">
                        <TabsTrigger value="history"><BarChart2 className="w-4 h-4 mr-2" />Reward History</TabsTrigger>
                        <TabsTrigger value="staking"><Shield className="w-4 h-4 mr-2" />Staking</TabsTrigger>
                        <TabsTrigger value="referrals"><Users className="w-4 h-4 mr-2" />Referrals</TabsTrigger>
                    </TabsList>
                    <TabsContent value="history" className="mt-6">
                        <Card className="bg-slate-900/50 border-slate-700">
                           <CardHeader><CardTitle>Recent Rewards</CardTitle></CardHeader>
                           <CardContent>
                               <Table>
                                   <TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                                   <TableBody>
                                       {rewardHistory.map(r => (
                                           <TableRow key={r.id}>
                                               <TableCell className="capitalize">{r.type}</TableCell>
                                               <TableCell className="text-green-400">+{r.amount.toFixed(4)} ENGAGE</TableCell>
                                               <TableCell>{new Date(r.created_date).toLocaleString()}</TableCell>
                                           </TableRow>
                                       ))}
                                   </TableBody>
                               </Table>
                           </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="staking" className="mt-6">
                        <Card className="bg-slate-900/50 border-slate-700">
                           <CardHeader>
                             <CardTitle>Stake Your Tokens</CardTitle>
                             <CardDescription>Stake ENGAGE to increase your mining tier and earn higher rewards.</CardDescription>
                           </CardHeader>
                           <CardContent className="text-center">
                               <p className="text-lg text-slate-400">Staking feature coming soon!</p>
                           </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="referrals" className="mt-6">
                        <Card className="bg-slate-900/50 border-slate-700">
                           <CardHeader>
                             <CardTitle>Refer Friends, Earn More</CardTitle>
                             <CardDescription>Share your unique link. You'll both receive a bonus when they start mining.</CardDescription>
                           </CardHeader>
                           <CardContent className="space-y-4">
                               <div className="flex gap-2">
                                   <Input readOnly value={`${window.location.origin}${createPageUrl('EngagementMining')}?ref=${profile.referral_code}`} className="bg-slate-800" />
                                   <Button onClick={() => navigator.clipboard.writeText(`${window.location.origin}${createPageUrl('EngagementMining')}?ref=${profile.referral_code}`)}><Copy className="w-4 h-4" /></Button>
                               </div>
                               <Alert>
                                 <Gift className="h-4 w-4" />
                                 <AlertTitle>Referral Bonus: 1000 ENGAGE</AlertTitle>
                                 <AlertDescription>You and your friend will each receive 1000 ENGAGE tokens after they mine for their first hour.</AlertDescription>
                               </Alert>
                           </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}

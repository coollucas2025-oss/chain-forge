
import React, { useState, useEffect } from 'react';
import { MiningProfile } from '@/api/entities';
import { RewardLedger } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User } from '@/api/entities';
import { Loader2, UserX, DollarSign, Settings, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt'; // Added import

export default function AdminDashboard() {
    const [profiles, setProfiles] = useState([]);
    const [stats, setStats] = useState({ totalMiners: 0, totalTokens: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [logEntries, setLogEntries] = useState([]); // Added state
    const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false); // Added state

    useEffect(() => {
        if (!isAuthorized) return; // Added guard clause

        const checkAdminAndLoad = async () => {
            try {
                const currentUser = await User.me();
                if (currentUser.role !== 'admin') {
                    setIsAdmin(false);
                    setIsLoading(false);
                    return;
                }
                setIsAdmin(true);

                const allProfiles = await MiningProfile.list();
                setProfiles(allProfiles);

                const totalTokens = allProfiles.reduce((sum, p) => sum + (p.token_balance || 0), 0);
                setStats({ totalMiners: allProfiles.length, totalTokens });

            } catch (error) {
                console.error("Error loading admin data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        checkAdminAndLoad();
    }, [isAuthorized]); // Added isAuthorized to dependency array

    const handleBlacklist = async (profileId) => {
        // SIMULATION: In a real app, this would be a secure backend call.
        alert(`Simulating blacklist for profile ID: ${profileId}`);
        const updatedProfiles = profiles.map(p =>
            p.id === profileId ? { ...p, is_blacklisted: !p.is_blacklisted } : p
        );
        setProfiles(updatedProfiles);
        // Find the original profile to get its current is_blacklisted state
        const originalProfile = profiles.find(p => p.id === profileId);
        if (originalProfile) {
            await MiningProfile.update(profileId, { is_blacklisted: !originalProfile.is_blacklisted });
        }
    };

    // Conditional rendering for password prompt
    if (!isAuthorized) {
        return (
            <MiningPasswordPrompt onSuccess={() => {
                setIsAuthorized(true);
                window.miningAccessGranted = true;
            }} />
        );
    }

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>;
    }

    if (!isAdmin) {
        return <div className="flex items-center justify-center min-h-screen"><p>Access Denied. Admins only.</p></div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-white">
            <div className="max-w-7xl mx-auto space-y-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-4xl font-bold">Admin Dashboard</h1>
                    <p className="text-slate-400 mt-2">Manage the Proof of Engagement Mining System.</p>
                </motion.div>

                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="bg-slate-900/50 border-slate-700">
                        <CardHeader><CardTitle className="flex items-center gap-2"><Users /> Total Miners</CardTitle></CardHeader>
                        <CardContent><p className="text-3xl font-bold">{stats.totalMiners}</p></CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-700">
                        <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign /> Tokens Distributed</CardTitle></CardHeader>
                        <CardContent><p className="text-3xl font-bold">{stats.totalTokens.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p></CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-700">
                        <CardHeader><CardTitle className="flex items-center gap-2"><Settings /> System Controls</CardTitle></CardHeader>
                        <CardContent className="flex gap-2">
                            <Button onClick={() => alert("SIMULATION: Reward settings opened.")}>Adjust Rewards</Button>
                            <Button variant="destructive" onClick={() => alert("SIMULATION: Manual payout modal opened.")}>Manual Payout</Button>
                        </CardContent>
                    </Card>
                </div>

                <Card className="bg-slate-900/50 border-slate-700">
                    <CardHeader><CardTitle>Miner Management</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User ID</TableHead>
                                    <TableHead>Balance</TableHead>
                                    <TableHead>Activity Score</TableHead>
                                    <TableHead>Tier</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {profiles.map(p => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-mono text-xs">{p.user_id}</TableCell>
                                        <TableCell>{(p.token_balance || 0).toFixed(2)}</TableCell>
                                        <TableCell>{p.activity_score.toFixed(0)}</TableCell>
                                        <TableCell>{p.mining_tier}</TableCell>
                                        <TableCell>
                                            <Badge variant={p.is_blacklisted ? 'destructive' : 'default'}>
                                                {p.is_blacklisted ? 'Blacklisted' : 'Active'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Button size="sm" variant="outline" onClick={() => handleBlacklist(p.id)}>
                                                <UserX className="w-4 h-4 mr-2" />
                                                {p.is_blacklisted ? 'Unlist' : 'Blacklist'}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

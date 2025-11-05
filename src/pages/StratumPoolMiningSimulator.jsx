
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Layers, Zap, Share2, Check, X, Link2, Unlink2, Loader2, Activity } from 'lucide-react';

const POOL_URL = "wss://simulated.pool.stratum.com";
const MINING_DIFFICULTY = 10000; // A simple simulation difficulty

export default function StratumPoolMiningSimulator() {
    const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
    const [connectionStatus, setConnectionStatus] = useState("Disconnected");
    const [currentJob, setCurrentJob] = useState(null);
    const [hashrate, setHashrate] = useState(0);
    const [acceptedShares, setAcceptedShares] = useState(0);
    const [rejectedShares, setRejectedShares] = useState(0);
    const [log, setLog] = useState([]);
    
    const workerInterval = useRef(null);
    const hashrateInterval = useRef(null);

    const addLog = (message, type = 'info') => {
        setLog(prev => [{ message, type, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 50)]);
    };

    const handleConnect = () => {
        setConnectionStatus("Connecting");
        addLog(`Connecting to pool: ${POOL_URL}`, 'info');
        setTimeout(() => {
            setConnectionStatus("Connected");
            addLog("Successfully connected to Stratum pool. Subscribed to jobs.", 'success');
            
            // Start receiving jobs
            workerInterval.current = setInterval(() => {
                const newJob = {
                    job_id: `j${Math.random().toString(36).substr(2, 4)}`,
                    prevhash: Math.random().toString(36).substr(2, 32),
                    coinb1: Math.random().toString(36).substr(2, 16),
                    coinb2: Math.random().toString(36).substr(2, 16),
                    merkle_branch: [],
                    version: '20000000',
                    nbits: '170fffff',
                    ntime: Math.floor(Date.now() / 1000),
                    clean_jobs: true
                };
                setCurrentJob(newJob);
                addLog(`Received new job: ${newJob.job_id}`, 'job');
            }, 10000); // New job every 10 seconds

            // Simulate hashing
            hashrateInterval.current = setInterval(() => {
                const hashes = Math.floor(Math.random() * 5000) + 10000; // 10k-15k hashes per tick
                setHashrate(hashes / 0.5); // Hashes per second

                // Simulate finding a share
                if (Math.random() < 0.3) { // 30% chance to find a share each tick
                    const isAccepted = Math.random() > 0.05; // 5% rejection rate
                    if (isAccepted) {
                        setAcceptedShares(s => s + 1);
                        addLog(`Share accepted by pool. (${(acceptedShares + 1)} total)`, 'share-good');
                    } else {
                        setRejectedShares(s => s + 1);
                        addLog(`Share rejected by pool (stale). (${(rejectedShares + 1)} total)`, 'share-bad');
                    }
                }
            }, 500);

        }, 1500);
    };

    const handleDisconnect = () => {
        clearInterval(workerInterval.current);
        clearInterval(hashrateInterval.current);
        setConnectionStatus("Disconnected");
        addLog("Disconnected from pool.", 'error');
        setHashrate(0);
        setCurrentJob(null);
    };

    useEffect(() => {
        return () => {
            clearInterval(workerInterval.current);
            clearInterval(hashrateInterval.current);
        };
    }, []);

    const formatHashrate = (hr) => {
        if (hr < 1e3) return `${hr.toFixed(2)} H/s`;
        if (hr < 1e6) return `${(hr / 1e3).toFixed(2)} KH/s`;
        if (hr < 1e9) return `${(hr / 1e6).toFixed(2)} MH/s`;
        if (hr < 1e12) return `${(hr / 1e9).toFixed(2)} GH/s`;
        return `${(hr / 1e12).toFixed(2)} TH/s`;
    };
    
    if (!isAuthorized) {
        return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
    }

    const getLogIcon = (type) => {
        switch (type) {
            case 'success': return <Check className="w-4 h-4 text-green-400 flex-shrink-0" />;
            case 'error': return <X className="w-4 h-4 text-red-400 flex-shrink-0" />;
            case 'job': return <Layers className="w-4 h-4 text-blue-400 flex-shrink-0" />;
            case 'share-good': return <Share2 className="w-4 h-4 text-green-400 flex-shrink-0" />;
            case 'share-bad': return <Share2 className="w-4 h-4 text-red-400 flex-shrink-0" />;
            default: return <Activity className="w-4 h-4 text-slate-400 flex-shrink-0" />;
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-300 to-indigo-300 bg-clip-text text-transparent mb-2">
                        Stratum Pool Mining Simulator
                    </h1>
                    <p className="text-slate-400 text-lg">
                        Simulates connecting to a mining pool, receiving jobs, and submitting shares.
                    </p>
                </motion.div>
                
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                     <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-700/50">
                        <div className="flex items-center gap-3">
                            {connectionStatus === 'Connected' ? <Link2 className="w-6 h-6 text-green-400"/> : connectionStatus === 'Connecting' ? <Loader2 className="w-6 h-6 animate-spin text-yellow-400"/> : <Unlink2 className="w-6 h-6 text-red-400"/>}
                            <div>
                                <CardTitle className="text-slate-200">Pool Connection</CardTitle>
                                <p className="text-sm text-slate-400">Status: {connectionStatus}</p>
                            </div>
                        </div>
                         {connectionStatus === 'Connected' ? (
                            <Button onClick={handleDisconnect} variant="destructive" className="w-full md:w-auto shadow-lg hover:shadow-red-500/20"><Unlink2 className="w-4 h-4 mr-2"/>Disconnect</Button>
                         ) : (
                            <Button onClick={handleConnect} disabled={connectionStatus === 'Connecting'} className="bg-blue-600 hover:bg-blue-700 w-full md:w-auto shadow-lg hover:shadow-blue-500/20"><Link2 className="w-4 h-4 mr-2"/>Connect to Pool</Button>
                         )}
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="grid md:grid-cols-3 gap-6 mb-6">
                            <div className="p-4 bg-slate-800/50 rounded-lg text-center border border-slate-700">
                                <p className="text-slate-400 text-sm mb-1">Simulated Hashrate</p>
                                <p className="text-3xl font-bold text-cyan-400">{formatHashrate(hashrate)}</p>
                            </div>
                             <div className="p-4 bg-slate-800/50 rounded-lg text-center border border-slate-700">
                                <p className="text-slate-400 text-sm mb-1">Accepted Shares</p>
                                <p className="text-3xl font-bold text-green-400">{acceptedShares}</p>
                            </div>
                             <div className="p-4 bg-slate-800/50 rounded-lg text-center border border-slate-700">
                                <p className="text-slate-400 text-sm mb-1">Rejected Shares</p>
                                <p className="text-3xl font-bold text-red-400">{rejectedShares}</p>
                            </div>
                        </div>
                        
                        <Alert className="border-blue-500/30 bg-blue-900/20 mb-6">
                            <Layers className="h-4 w-4 text-blue-300" />
                            <AlertDescription className="text-blue-300 font-mono text-xs md:text-sm">
                                Current Job ID: {currentJob ? currentJob.job_id : 'N/A'}
                            </AlertDescription>
                        </Alert>

                        <div>
                            <p className="text-slate-300 font-semibold mb-2">Live Pool Log</p>
                            <div className="h-80 overflow-y-auto bg-black/50 rounded-lg p-4 font-mono text-xs md:text-sm border border-slate-700 space-y-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                                {log.map((entry, i) => (
                                    <div key={i} className="flex items-start gap-3 animate-in fade-in">
                                        <span className="text-slate-500">{entry.time}</span>
                                        {getLogIcon(entry.type)}
                                        <span className="flex-1 text-slate-300">{entry.message}</span>
                                    </div>
                                ))}
                                {log.length === 0 && <p className="text-slate-500">Awaiting connection...</p>}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

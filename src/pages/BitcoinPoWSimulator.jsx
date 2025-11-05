
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Puzzle, ShieldCheck, Hash, ChevronsRight, Search, StopCircle, Loader2, Info } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// A simple (and not cryptographically secure) hash function for simulation purposes.
// In a real scenario, this would be a double SHA-256 hash.
const pseudoHash = async (str) => {
    const buffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export default function BitcoinPoWSimulator() {
    const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
    const [blockHeader, setBlockHeader] = useState({
        version: "0x20000000",
        prevHash: "0000000000000000000b9d9b62a6f44d9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f9f",
        merkleRoot: "a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3",
        time: Math.floor(Date.now() / 1000),
        bits: "0x170fffff", // Represents the difficulty target
        nonce: 0,
    });
    const [isMining, setIsMining] = useState(false);
    const [finalHash, setFinalHash] = useState("");
    const [miningStatus, setMiningStatus] = useState("");
    const [hashesPerSecond, setHashesPerSecond] = useState(0);

    const target = useMemo(() => {
        // Simplified target calculation from 'bits'
        const exponent = parseInt(blockHeader.bits.substring(2, 4), 16);
        const coefficient = parseInt(blockHeader.bits.substring(4), 16);
        const targetValue = coefficient * (2 ** (8 * (exponent - 3)));
        return targetValue.toString(16).padStart(64, '0');
    }, [blockHeader.bits]);

    const startMining = useCallback(async () => {
        setIsMining(true);
        setFinalHash("");
        setMiningStatus("Searching for a valid nonce...");
        let currentNonce = blockHeader.nonce;
        let hash = "";
        let hashCount = 0;
        const startTime = Date.now();

        const mineLoop = async () => {
            if (!isMiningRef.current) return;
            
            const headerString = Object.values({ ...blockHeader, nonce: currentNonce }).join('');
            hash = await pseudoHash(headerString);
            hashCount++;

            if (hash < target) {
                setBlockHeader(h => ({ ...h, nonce: currentNonce }));
                setFinalHash(hash);
                setIsMining(false);
                setHashesPerSecond(0); // Reset hashrate on success
                setMiningStatus(`Success! Found valid hash with nonce ${currentNonce}.`);
                return; // Stop the loop
            } else {
                currentNonce++;
                setBlockHeader(h => ({ ...h, nonce: currentNonce }));

                if (currentNonce % 200 === 0) { // Update status periodically
                    const elapsedTime = (Date.now() - startTime) / 1000;
                    setHashesPerSecond(elapsedTime > 0 ? hashCount / elapsedTime : 0);
                    setMiningStatus(`Checked ${currentNonce} nonces...`);
                }
                
                requestAnimationFrame(mineLoop); // Use requestAnimationFrame for smoother UI
            }
        };

        const isMiningRef = { current: true };
        const stop = () => { 
            isMiningRef.current = false; 
            setHashesPerSecond(0); // Reset hashrate on stop
        };
        
        mineLoop();

        return stop;
    }, [blockHeader, target]);
    
    useEffect(() => {
        let stopMining;
        if (isMining) {
          (async () => {
            stopMining = await startMining();
          })();
        }
        return () => {
          if (stopMining) {
            stopMining();
          }
        };
    }, [isMining, startMining]);

    const handleStop = () => {
        setIsMining(false);
        setMiningStatus("Mining stopped by user.");
    }
    
    if (!isAuthorized) {
        return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
    }

    const formatHashrate = (hr) => {
        if (hr < 1e3) return `${hr.toFixed(0)} H/s`;
        if (hr < 1e6) return `${(hr / 1e3).toFixed(2)} KH/s`;
        if (hr < 1e9) return `${(hr / 1e6).toFixed(2)} MH/s`;
        return `${(hr / 1e9).toFixed(2)} GH/s`;
    };

    return (
        <div className="min-h-screen bg-slate-950 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-300 to-amber-300 bg-clip-text text-transparent mb-2">
                        Bitcoin PoW Simulator
                    </h1>
                    <p className="text-slate-400 text-lg">
                        Construct a block header and find a valid nonce through simulated Proof-of-Work.
                    </p>
                </motion.div>

                <div className="grid lg:grid-cols-2 gap-8 items-start">
                    {/* Left Column: Block Header */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                            <CardHeader>
                                <CardTitle className="text-slate-200 flex items-center gap-3"><Puzzle className="text-yellow-400 w-6 h-6"/>Block Header</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 font-mono text-sm">
                                {Object.entries(blockHeader).map(([key, value]) => (
                                    <div key={key} className="flex flex-col gap-2">
                                        <label className="text-slate-400 capitalize">{key}:</label>
                                        <Input
                                            value={value}
                                            onChange={(e) => setBlockHeader(h => ({...h, [key]: e.target.value}))}
                                            disabled={isMining || key === 'time' || key === 'nonce'}
                                            className="bg-slate-800 border-slate-600 text-slate-200 flex-1 placeholder:text-slate-500 focus:ring-yellow-500 focus:border-yellow-500"
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </motion.div>
                    
                    {/* Right Column: PoW and Results */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-8">
                        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl shadow-lg">
                            <CardHeader>
                                <CardTitle className="text-slate-200 flex items-center gap-3"><ShieldCheck className="text-green-400 w-6 h-6"/>Proof-of-Work</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 font-mono text-sm">
                                <div>
                                    <p className="text-slate-400 mb-2 flex items-center gap-2"><Hash className="w-4 h-4"/>Target Hash (must be lower than):</p>
                                    <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-md">
                                        <p className="text-red-400 break-all text-xs">{target}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-slate-400 mb-2 flex items-center gap-2"><ChevronsRight className="w-4 h-4"/>Resulting Hash:</p>
                                     <div className={`p-3 rounded-md border transition-all duration-300 ${finalHash ? 'bg-green-900/20 border-green-500/30' : 'bg-slate-800/50 border-slate-600'}`}>
                                        <p className={`break-all text-xs ${finalHash ? 'text-green-400 animate-pulse' : 'text-slate-500'}`}>
                                            {finalHash || 'Pending...'}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-4">
                                    {!isMining ? (
                                        <Button onClick={() => setIsMining(true)} className="bg-green-600 hover:bg-green-700 w-full shadow-lg hover:shadow-green-500/20">
                                            <Search className="w-4 h-4 mr-2"/>Start Mining
                                        </Button>
                                    ) : (
                                        <Button onClick={handleStop} variant="destructive" className="w-full shadow-lg hover:shadow-red-500/20">
                                            <StopCircle className="w-4 h-4 mr-2"/>Stop Mining
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-900/50 border-slate-700">
                             <CardHeader>
                                <CardTitle className="text-slate-200 flex items-center gap-3"><Info className="text-blue-400 w-6 h-6"/>Mining Status</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="p-4 bg-slate-800/50 rounded-lg text-center">
                                    <p className="text-slate-400 text-sm mb-1">Simulated Hashrate</p>
                                    <p className="text-2xl font-bold text-blue-400">{formatHashrate(hashesPerSecond)}</p>
                                </div>
                                <Alert className="border-blue-500/30 bg-blue-900/20 text-blue-300">
                                    <div className="flex items-center gap-3">
                                    {isMining && <Loader2 className="w-4 h-4 animate-spin"/>}
                                    <AlertDescription>{miningStatus || "Ready to mine."}</AlertDescription>
                                    </div>
                                </Alert>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

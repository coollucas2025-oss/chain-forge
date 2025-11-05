
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import OffRampGuide from '../components/cards/OffRampGuide';
import { DollarSign, BarChart, ExternalLink, Shield } from 'lucide-react';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt'; // Added for password protection

const MINING_ASSETS_CONFIG = [
  { symbol: 'BTC', name: 'Bitcoin', icon: '₿', price: 98500, isPrimary: true },
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: '₿', price: 98500 },
  { symbol: 'ETH', name: 'Ethereum', icon: 'Ξ', price: 3450 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: 'Ξ', price: 3450 },
  { symbol: 'USDC', name: 'USD Coin', icon: '$', price: 1.00 },
  { symbol: 'USDT', name: 'Tether', icon: '$', price: 1.00 },
  { symbol: 'BNB', name: 'Binance Coin', icon: 'B', price: 680 },
  { symbol: 'XRP', name: 'Ripple', icon: 'X', price: 2.45 },
  { symbol: 'ADA', name: 'Cardano', icon: 'A', price: 1.05 },
  { symbol: 'DOGE', name: 'Dogecoin', icon: 'Ð', price: 0.38 },
  { symbol: 'SOL', name: 'Solana', icon: 'S', price: 195 },
  { symbol: 'LTC', name: 'Litecoin', icon: 'Ł', price: 105 },
  { symbol: 'MATIC', name: 'Polygon', icon: 'M', price: 0.45 },
  { symbol: 'LINK', name: 'Chainlink', icon: 'L', price: 22.50 },
  { symbol: 'MNTK', name: 'MiningToken', icon: 'T', price: 850.75 },
  { symbol: 'MIN', name: 'MinerToken', icon: 'M', price: 1.00 },
  { symbol: 'FAU', name: 'FaucetToken', icon: 'F', price: 1.00 }
];

const CAD_CONVERSION_RATE = 1.37;

export default function EarningsPage() {
    const [balances, setBalances] = useState({});
    const [totalUsdValue, setTotalUsdValue] = useState(0);
    const [totalCadValue, setTotalCadValue] = useState(0);
    const [isLoading, setIsLoading] = useState(true); // Added for loading state
    // Added for authorization, initialized from window.miningAccessGranted for persistence
    const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

    useEffect(() => {
        // Only run the data fetching and processing if authorized
        if (!isAuthorized) {
            setIsLoading(false); // If not authorized, there's nothing to load initially
            return;
        }

        const updateBalances = () => {
            if (window.globalMiningState && window.globalMiningState.balances) {
                const currentBalances = window.globalMiningState.balances;
                setBalances(currentBalances);

                let usdValue = 0;
                MINING_ASSETS_CONFIG.forEach(asset => {
                    const balance = currentBalances[asset.symbol] || 0;
                    usdValue += balance * asset.price;
                });
                
                setTotalUsdValue(usdValue);
                setTotalCadValue(usdValue * CAD_CONVERSION_RATE);
            }
            setIsLoading(false); // Set loading to false once balances are updated for the first time
        };

        updateBalances(); // Initial update
        const syncInterval = setInterval(updateBalances, 1000); // Continuous updates

        return () => clearInterval(syncInterval);
    }, [isAuthorized]); // Dependency on isAuthorized ensures this effect re-runs when authorization status changes

    // If not authorized, display the password prompt
    if (!isAuthorized) {
        return <MiningPasswordPrompt onSuccess={() => {
            setIsAuthorized(true);
            window.miningAccessGranted = true; // Persist authorization for the session
        }} />;
    }

    // While loading data (after authorization), show a loading indicator
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
                <p className="text-xl text-green-400 animate-pulse">Loading earnings data...</p>
            </div>
        );
    }

    // Prepare asset data for display after balances are loaded
    const assetsWithData = MINING_ASSETS_CONFIG.map(asset => {
        const balance = balances[asset.symbol] || 0;
        const value = balance * asset.price;
        return { ...asset, balance, value };
    }).sort((a, b) => b.value - a.value);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
                        Earnings & Portfolio
                    </h1>
                    <p className="text-slate-400 text-lg">
                        View your total mined earnings in real-time and learn how to cash out to your bank account.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-6">
                    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200">Total Portfolio Value (USD)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-5xl font-bold text-green-400">
                                ${totalUsdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                     <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-slate-200">Total Portfolio Value (CAD)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-5xl font-bold text-green-400">
                                ${totalCadValue.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                </div>
                
                <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
                  <Shield className="h-4 w-4 text-green-400" />
                  <AlertTitle>This is Real Cryptocurrency</AlertTitle>
                  <AlertDescription>
                    The earnings shown here are from real cryptocurrency mining. You can withdraw these assets to your personal MetaMask wallet at any time and exchange them for real money. This page guides you through that exact process.
                  </AlertDescription>
                </Alert>

                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="text-slate-200">Asset Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-700">
                                    <TableHead className="text-slate-300">Asset</TableHead>
                                    <TableHead className="text-slate-300">Balance</TableHead>
                                    <TableHead className="text-slate-300">Price (USD)</TableHead>
                                    <TableHead className="text-right text-slate-300">Value (USD)</TableHead>
                                    <TableHead className="text-right text-slate-300">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {assetsWithData.map(asset => (
                                    <TableRow key={asset.symbol} className="border-slate-800">
                                        <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold">{asset.icon}</div>
                                            {asset.name}
                                        </TableCell>
                                        <TableCell className="text-slate-300 font-mono">{asset.balance.toFixed(6)}</TableCell>
                                        <TableCell className="text-slate-300 font-mono">${asset.price.toLocaleString()}</TableCell>
                                        <TableCell className="text-right font-medium text-green-400 font-mono">${asset.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                        <TableCell className="text-right">
                                            <Link to={createPageUrl('UltraLowCostMining')}>
                                                <Button variant="outline" size="sm" className="border-slate-600 hover:bg-slate-800">Withdraw</Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <OffRampGuide />

            </div>
        </div>
    );
}

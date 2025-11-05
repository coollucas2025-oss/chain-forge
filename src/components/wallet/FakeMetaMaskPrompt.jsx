
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowDown, X, ShieldCheck } from 'lucide-react';

const FakeMetaMaskPrompt = ({ from, to, asset, amount, usdValue, onConfirm, onReject }) => {
    const formatAddress = (address) => `${address.slice(0, 6)}...${address.slice(-4)}`;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <Card className="w-full max-w-sm bg-slate-800 border-slate-700 text-white shadow-2xl">
                <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-slate-700">
                    <div className="flex items-center gap-2">
                         <ShieldCheck className="w-6 h-6 text-blue-400" />
                        <CardTitle className="text-lg font-semibold">Confirm Transaction</CardTitle>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onReject} className="text-slate-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </Button>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                    <div className="text-center">
                        <p className="text-slate-400">You are sending</p>
                        <p className="text-3xl font-bold mt-1">{amount.toLocaleString()} {asset.symbol}</p>
                        {usdValue && (
                            <p className="text-slate-400 text-md mt-1">~ ${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="p-3 rounded-lg border border-slate-600 bg-slate-900/50">
                            <p className="text-xs text-slate-400 mb-1">From</p>
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarFallback className="bg-blue-500 text-white">T</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-slate-200 font-mono">{formatAddress(from)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center">
                           <ArrowDown className="w-5 h-5 text-slate-500" />
                        </div>

                        <div className="p-3 rounded-lg border border-slate-600 bg-slate-900/50">
                             <p className="text-xs text-slate-400 mb-1">To</p>
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarFallback className="bg-green-500 text-white">Y</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-slate-200 font-mono">{formatAddress(to)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-700 pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Estimated Gas Fee:</span>
                            <span className="font-mono">0.0034 ETH</span>
                        </div>
                         <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Network:</span>
                            <span className="font-semibold text-green-400">Ethereum Mainnet</span>
                        </div>
                    </div>
                    
                    <div className="flex gap-4">
                        <Button variant="outline" onClick={onReject} className="w-full border-slate-600 hover:bg-slate-700">Reject</Button>
                        <Button onClick={onConfirm} className="w-full bg-blue-600 hover:bg-blue-700">Confirm</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default FakeMetaMaskPrompt;

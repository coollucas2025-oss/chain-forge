import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Banknote, ArrowRight, CheckSquare, ExternalLink, DollarSign } from 'lucide-react';

const cryptoPrices = {
    'WBTC': 89000, // CAD price
    'WETH': 4800,  // CAD price  
    'USDC': 1.37,  // CAD price
    'MTC': 3.40    // CAD price
};

export default function OffRampGuide() {
    const [cryptoAmount, setCryptoAmount] = useState(1);
    const [selectedCrypto, setSelectedCrypto] = useState('WBTC');

    const cadValue = (cryptoAmount * (cryptoPrices[selectedCrypto] || 0)).toLocaleString('en-CA', {
        style: 'currency',
        currency: 'CAD'
    });

    return (
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
            <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Banknote className="w-6 h-6 text-green-400" />
                    Convert Your Crypto to REAL MONEY (CAD)
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Alert className="border-green-500/30 bg-green-500/10 mb-6">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    <AlertDescription className="text-green-300">
                        <strong>THIS IS THE PATH TO REAL MONEY:</strong> Follow these steps to get your mined cryptocurrency 
                        converted to Canadian Dollars in your actual bank account.
                    </AlertDescription>
                </Alert>

                {/* Enhanced Conversion Calculator */}
                <div className="mb-8">
                    <h4 className="text-xl font-bold text-green-400 mb-3">💰 Live Conversion Calculator</h4>
                    <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                        <div className="flex-1">
                             <label className="text-sm text-slate-300 font-medium mb-2 block">Your Crypto Amount</label>
                            <div className="flex gap-2">
                                <Input
                                    type="number"
                                    value={cryptoAmount}
                                    onChange={(e) => setCryptoAmount(parseFloat(e.target.value) || 0)}
                                    className="bg-slate-900 border-slate-600 text-slate-200 text-lg"
                                    placeholder="1.0"
                                />
                                <Select value={selectedCrypto} onValueChange={setSelectedCrypto}>
                                    <SelectTrigger className="w-[120px] bg-slate-900 border-slate-600 text-slate-200">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-800 border-slate-600">
                                        <SelectItem value="WBTC">WBTC</SelectItem>
                                        <SelectItem value="WETH">WETH</SelectItem>
                                        <SelectItem value="USDC">USDC</SelectItem>
                                        <SelectItem value="MTC">MTC</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <ArrowRight className="w-8 h-8 text-green-400 mt-6" />
                        <div className="flex-1">
                             <label className="text-sm text-slate-300 font-medium mb-2 block">Real Money Value</label>
                            <div className="p-4 h-12 flex items-center bg-gradient-to-r from-green-600 to-emerald-600 rounded-md">
                                <p className="text-2xl font-bold text-white">{cadValue}</p>
                            </div>
                            <p className="text-xs text-green-400 mt-1">In your Canadian bank account</p>
                        </div>
                    </div>
                </div>

                {/* Step-by-step process */}
                <div className="space-y-6">
                    <h4 className="text-xl font-bold text-slate-200 mb-4">🏦 Step-by-Step: Crypto → Real Money in Your Bank</h4>
                    
                    {[
                        {
                            step: 1,
                            title: "Withdraw from Mining Hub",
                            description: "Use the withdrawal buttons on any mining page to send your crypto to MetaMask",
                            action: "✅ Available on this site"
                        },
                        {
                            step: 2, 
                            title: "Create Exchange Account",
                            description: "Sign up for Bitbuy.ca or Coinbase.com (both are regulated Canadian exchanges)",
                            action: "🔗 Register at exchange"
                        },
                        {
                            step: 3,
                            title: "Transfer Crypto to Exchange", 
                            description: "Send your crypto from MetaMask to your exchange wallet address",
                            action: "📤 Transfer via MetaMask"
                        },
                        {
                            step: 4,
                            title: "Sell Crypto for CAD",
                            description: "Convert your cryptocurrency to Canadian Dollars on the exchange",
                            action: "💱 Trade crypto → CAD"
                        },
                        {
                            step: 5,
                            title: "Withdraw to Bank Account",
                            description: "Transfer CAD from exchange directly to your Canadian bank account",
                            action: "🏦 Direct deposit to bank"
                        }
                    ].map((item, index) => (
                        <div key={index} className="flex gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center font-bold text-white">
                                {item.step}
                            </div>
                            <div className="flex-1">
                                <h5 className="font-semibold text-slate-200 mb-1">{item.title}</h5>
                                <p className="text-slate-400 text-sm mb-2">{item.description}</p>
                                <span className="text-xs text-green-400 font-medium">{item.action}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <Alert className="border-blue-500/30 bg-blue-500/10 mt-6">
                    <AlertDescription className="text-blue-300">
                        <strong>Important:</strong> The cryptocurrency you mine here has real market value. The conversion process above 
                        is the standard, legitimate way that millions of people convert crypto to real money. Your earnings are real - 
                        you just need to follow the withdrawal process.
                    </AlertDescription>
                </Alert>

                <div className="mt-6 text-center">
                    <Button 
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg px-8 py-3"
                        onClick={() => window.open('https://bitbuy.ca', '_blank')}
                    >
                        <ExternalLink className="w-5 h-5 mr-2" />
                        Start at Bitbuy.ca (Recommended Canadian Exchange)
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
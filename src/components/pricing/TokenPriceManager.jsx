import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Save,
  Calculator,
  Coins,
  BarChart3
} from "lucide-react";
import { motion } from "framer-motion";

export default function TokenPriceManager({ contract, onPriceUpdate }) {
  const [newPrice, setNewPrice] = useState(contract.token_price || 1.0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [priceHistory, setPriceHistory] = useState([
    { price: 1.0, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { price: 1.2, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    { price: 0.95, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { price: contract.token_price || 1.0, date: new Date() }
  ]);

  const handleUpdatePrice = async () => {
    setIsUpdating(true);
    
    // Simulate price update
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const updatedContract = {
      ...contract,
      token_price: parseFloat(newPrice),
      market_cap: parseFloat(newPrice) * (contract.total_supply || 1000000000)
    };
    
    // Add to price history
    setPriceHistory(prev => [...prev, { price: parseFloat(newPrice), date: new Date() }]);
    
    onPriceUpdate(updatedContract);
    setIsUpdating(false);
  };

  const calculatePriceChange = () => {
    if (priceHistory.length < 2) return 0;
    const current = priceHistory[priceHistory.length - 1].price;
    const previous = priceHistory[priceHistory.length - 2].price;
    return ((current - previous) / previous * 100).toFixed(2);
  };

  const priceChange = calculatePriceChange();
  const isPositive = parseFloat(priceChange) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            Token Pricing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">Current Price</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold text-green-400">
                  ${(contract.token_price || 1.0).toFixed(4)}
                </p>
                <Badge 
                  variant="outline" 
                  className={`text-xs ${
                    isPositive 
                      ? 'border-green-500/20 text-green-400' 
                      : 'border-red-500/20 text-red-400'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(priceChange)}%
                  </div>
                </Badge>
              </div>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">Market Cap</p>
              <p className="text-2xl font-bold text-blue-400">
                ${((contract.token_price || 1.0) * (contract.total_supply || 1000000000)).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300 block">
              Set New Token Price (USD)
            </label>
            <div className="flex gap-3">
              <Input
                type="number"
                step="0.0001"
                placeholder="1.0000"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="bg-slate-800 border-slate-600 text-slate-200"
              />
              <Button
                onClick={handleUpdatePrice}
                disabled={isUpdating || !newPrice || parseFloat(newPrice) <= 0}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                {isUpdating ? (
                  <Calculator className="w-4 h-4 animate-pulse" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
              </Button>
            </div>
            <div className="text-xs text-slate-400">
              <p>New Market Cap: ${(parseFloat(newPrice || 0) * (contract.total_supply || 1000000000)).toLocaleString()}</p>
            </div>
          </div>

          <Alert className="border-blue-500/30 bg-blue-500/10">
            <BarChart3 className="h-4 w-4 text-blue-400" />
            <AlertDescription className="text-blue-300">
              Price updates affect market cap calculations and wallet valuations across the platform.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-400" />
            Price History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {priceHistory.slice(-5).reverse().map((entry, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-slate-800/30 rounded">
                <span className="text-slate-400 text-sm">
                  {entry.date.toLocaleDateString()}
                </span>
                <span className="text-slate-200 font-mono">
                  ${entry.price.toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, TrendingUp, Wallet, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export default function WalletBalance({ walletAddress }) {
  const [tokens, setTokens] = useState([]);
  const [totalValue, setTotalValue] = useState("0");
  const [isLoading, setIsLoading] = useState(false);

  // Mock token data - in production, you'd fetch from a real API
  const mockTokens = [
    { symbol: "ETH", name: "Ethereum", balance: "2.5431", value: "$4,250.32", change: "+5.2%" },
    { symbol: "USDC", name: "USD Coin", balance: "1,250.00", value: "$1,250.00", change: "0%" },
    { symbol: "UNI", name: "Uniswap", balance: "45.23", value: "$312.45", change: "-2.1%" },
    { symbol: "LINK", name: "Chainlink", balance: "28.91", value: "$198.73", change: "+8.3%" }
  ];

  useEffect(() => {
    if (walletAddress) {
      // Simulate loading
      setIsLoading(true);
      setTimeout(() => {
        setTokens(mockTokens);
        setTotalValue("$6,011.50");
        setIsLoading(false);
      }, 1000);
    }
  }, [walletAddress]);

  if (!walletAddress) {
    return null;
  }

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader className="border-b border-slate-700">
        <div className="flex justify-between items-center">
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-green-400" />
            Portfolio Balance
          </CardTitle>
          <div className="text-right">
            <p className="text-2xl font-bold text-slate-200">{totalValue}</p>
            <Badge variant="outline" className="border-green-500/20 text-green-400">
              +12.3% 24h
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-6 text-center">
            <RefreshCw className="w-8 h-8 text-slate-400 animate-spin mx-auto mb-2" />
            <p className="text-slate-400">Loading portfolio...</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-700">
            {tokens.map((token, index) => (
              <motion.div
                key={token.symbol}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                      <Coins className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">{token.symbol}</p>
                      <p className="text-sm text-slate-400">{token.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-200">{token.balance}</p>
                    <p className="text-sm text-slate-400">{token.value}</p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${
                      token.change.startsWith('+') 
                        ? 'border-green-500/20 text-green-400' 
                        : token.change.startsWith('-')
                        ? 'border-red-500/20 text-red-400'
                        : 'border-slate-500/20 text-slate-400'
                    }`}
                  >
                    {token.change}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
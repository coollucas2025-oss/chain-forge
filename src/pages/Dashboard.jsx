
import React, { useState, useEffect, useCallback } from "react";
import { SmartContract } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Code, 
  Plus, 
  Zap, 
  Brain, 
  Rocket, 
  TrendingUp,
  Activity,
  Coins,
  Network,
  RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";

import StatsCard from "../components/dashboard/StatsCard";
import RecentContracts from "../components/dashboard/RecentContracts";
import QuickActions from "../components/dashboard/QuickActions";
import WalletConnector from "../components/wallet/WalletConnector";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import AdvancedMiningDashboards from "../components/dashboard/AdvancedMiningDashboards";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalContracts: 0,
    deployedContracts: 0,
    totalValue: 0,
    aiGenerated: 0,
    tokensCreated: 0,
    miningBalance: 0
  });
  const [contracts, setContracts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingBalance, setIsUpdatingBalance] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const getMiningBalance = useCallback(() => {
    // Get mining balance from the global mining state
    if (window.hyperspeedMining && window.hyperspeedMining.walletBalances) {
      const ASSET_PRICES = { 
        BTC: 98500, 
        WBTC: 98500,
        ETH: 3450, 
        WETH: 3450,
        USDC: 1.00, 
        USDT: 1.00, 
        BNB: 680, 
        XRP: 2.45,
        ADA: 1.05,
        DOGE: 0.38,
        SOL: 195,
        LTC: 105,
        MATIC: 0.45,
        LINK: 22.50,
        MIN: 1.00,
        FAU: 1.00
      };

      let totalValue = 0;
      Object.entries(window.hyperspeedMining.walletBalances).forEach(([symbol, amount]) => {
        const price = ASSET_PRICES[symbol] || 0;
        const value = amount * price;
        totalValue += value;
        
        // Debug log to see what's happening
        if (amount > 0) {
          console.log(`${symbol}: ${amount.toFixed(8)} × $${price} = $${value.toFixed(2)}`);
        }
      });
      
      console.log(`Total mining balance: $${totalValue.toFixed(2)}`);
      return totalValue;
    }
    return 0;
  }, []); // No dependencies, as ASSET_PRICES and window.hyperspeedMining are global/constant

  const updateMiningBalance = useCallback(() => {
    const newMiningBalance = getMiningBalance();
    setStats(prev => ({
      ...prev,
      miningBalance: newMiningBalance
    }));
  }, [getMiningBalance]);

  const loadDashboardData = useCallback(async () => {
    try {
      const contractsData = await SmartContract.list("-created_date"); 
      setContracts(contractsData);
      
      // Calculate total portfolio value including token valuations
      const totalPortfolioValue = contractsData.reduce((sum, contract) => {
        const tokenPrice = parseFloat(contract.token_price);
        const totalSupply = parseFloat(contract.total_supply);

        if (contract.contract_type === 'token' && !isNaN(tokenPrice) && !isNaN(totalSupply) && tokenPrice > 0 && totalSupply > 0) {
          return sum + (tokenPrice * totalSupply);
        }
        return sum + (Math.random() * 100000); 
      }, 0);

      // Get mining balance
      const miningBalance = getMiningBalance();

      setStats({
        totalContracts: contractsData.length,
        deployedContracts: contractsData.filter(c => c.status === 'deployed').length,
        totalValue: totalPortfolioValue,
        aiGenerated: contractsData.filter(c => c.ai_generated).length,
        tokensCreated: contractsData.filter(c => c.contract_type === 'token').length,
        miningBalance: miningBalance
      });
    } catch (error) {
      console.error("Error loading dashboard:", error);
    }
    setIsLoading(false);
  }, [getMiningBalance]); // getMiningBalance is a dependency here

  useEffect(() => {
    if (!isAuthorized) return; // Only proceed if authorized

    loadDashboardData();
    
    // Auto-update mining balance every 500ms for real-time updates
    const miningBalanceInterval = setInterval(() => {
      updateMiningBalance();
    }, 500); // Faster updates for mining balance

    return () => clearInterval(miningBalanceInterval);
  }, [isAuthorized, loadDashboardData, updateMiningBalance]); // Dependencies updated for useCallback and isAuthorized

  const handleUpdateBalance = async () => {
    setIsUpdatingBalance(true);
    
    // Force update mining balance
    updateMiningBalance();
    
    // Simulate some processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Reload all dashboard data
    await loadDashboardData();
    
    setIsUpdatingBalance(false);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true; // Persist across refreshes if needed (e.g., via session storage)
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
              Smart Contract Studio
            </h1>
            <p className="text-slate-400 text-base md:text-lg">
              Build, deploy, and manage smart contracts with AI assistance
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleUpdateBalance}
              disabled={isUpdatingBalance}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0 shadow-lg hover:shadow-cyan-500/20 transition-all"
            >
              {isUpdatingBalance ? (
                <>
                  <RefreshCw className="w-4 h-4 md:w-5 md:h-5 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                  Update Balance
                </>
              )}
            </Button>
            <Link to={createPageUrl("AIAssistant")}>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0 shadow-lg hover:shadow-purple-500/20 transition-all">
                <Brain className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                AI Assistant
              </Button>
            </Link>
            <Link to={createPageUrl("CodeEditor")}>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white border-0 shadow-lg hover:shadow-green-500/20 transition-all">
                <Plus className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                New Contract
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          <StatsCard
            title="Total Contracts"
            value={stats.totalContracts}
            icon={Code}
            gradient="from-blue-500 to-cyan-500"
            trend="+12% this month"
          />
          <StatsCard
            title="Deployed"
            value={stats.deployedContracts}
            icon={Rocket}
            gradient="from-green-500 to-emerald-500"
            trend="3 this week"
          />
          <StatsCard
            title="AI Generated"
            value={stats.aiGenerated}
            icon={Brain}
            gradient="from-purple-500 to-pink-500"
            trend="Latest: 2 hours ago"
          />
          <StatsCard
            title="Tokens Created"
            value={stats.tokensCreated}
            icon={Coins}
            gradient="from-yellow-500 to-orange-500"
            trend="2 new this week"
          />
          <StatsCard
            title="Mining Balance"
            value={`$${stats.miningBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={Activity}
            gradient="from-orange-500 to-red-500"
            trend={window.hyperspeedMining?.isActive ? "Live Mining Active" : "Mining Stopped"}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <RecentContracts 
              contracts={contracts}
              isLoading={isLoading}
              onRefresh={loadDashboardData}
            />
          </div>

          <div className="space-y-6">
            <WalletConnector />
            <QuickActions />
            <AdvancedMiningDashboards />
            
            {/* Network Status */}
            <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl hover:border-slate-600/50 transition-all shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Network className="w-5 h-5 text-green-400" />
                  Network Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: "Ethereum", status: "Active", color: "green", gasPrice: "25 Gwei" },
                  { name: "Polygon", status: "Active", color: "green", gasPrice: "2 Gwei" },
                  { name: "BSC", status: "Active", color: "green", gasPrice: "5 Gwei" },
                  { name: "Arbitrum", status: "Maintenance", color: "yellow", gasPrice: "0.1 Gwei" },
                ].map((network) => (
                  <div key={network.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        network.color === 'green' 
                          ? 'bg-green-400 animate-pulse shadow-lg shadow-green-400/50' 
                          : 'bg-yellow-400 animate-pulse shadow-lg shadow-yellow-400/50'
                      }`} />
                      <span className="text-slate-300 font-medium">{network.name}</span>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          network.color === 'green' 
                            ? 'border-green-500/30 text-green-400 bg-green-500/10' 
                            : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                        }`}
                      >
                        {network.status}
                      </Badge>
                      <p className="text-xs text-slate-400 mt-1">{network.gasPrice}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

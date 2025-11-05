
import React, { useState, useEffect } from "react";
import { SmartContract } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { 
  DollarSign, 
  Loader2, 
  Wand2, 
  TrendingUp, 
  Target, 
  Users, 
  Coins,
  Brain,
  Sparkles,
  BarChart,
  Zap,
  Shield
} from "lucide-react";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function MonetizationAssistant() {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [monetizationGoals, setMonetizationGoals] = useState({
    primaryGoal: "revenue",
    targetRevenue: "",
    timeframe: "3-months",
    userBase: "",
    currentStage: "pre-launch"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [strategy, setStrategy] = useState("");
  const [selectedStrategy, setSelectedStrategy] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const monetizationModels = [
    {
      id: "transaction-fees",
      title: "Transaction Fee Model",
      description: "Earn fees on every transaction through your contract",
      icon: Coins,
      color: "from-green-500 to-emerald-500",
      difficulty: "Medium",
      potential: "High"
    },
    {
      id: "staking-rewards",
      title: "Staking & Yield Farming",
      description: "Generate revenue through staking pools and LP rewards",
      icon: TrendingUp,
      color: "from-blue-500 to-cyan-500",
      difficulty: "High",
      potential: "Very High"
    },
    {
      id: "nft-marketplace",
      title: "NFT Marketplace Fees",
      description: "Create marketplace with listing and trading fees",
      icon: Shield,
      color: "from-purple-500 to-pink-500",
      difficulty: "High",
      potential: "High"
    },
    {
      id: "subscription-model",
      title: "Subscription Access",
      description: "Recurring payments for premium contract features",
      icon: Users,
      color: "from-orange-500 to-red-500",
      difficulty: "Medium",
      potential: "Medium"
    },
    {
      id: "governance-tokens",
      title: "Governance Token Sales",
      description: "Sell governance tokens for decision-making rights",
      icon: BarChart,
      color: "from-indigo-500 to-purple-500",
      difficulty: "Medium",
      potential: "High"
    },
    {
      id: "liquidity-mining",
      title: "Liquidity Mining Program",
      description: "Attract liquidity and earn from trading volume",
      icon: Zap,
      color: "from-yellow-500 to-orange-500",
      difficulty: "High",
      potential: "Very High"
    }
  ];

  useEffect(() => {
    const fetchContracts = async () => {
      const allContracts = await SmartContract.list("-created_date");
      setContracts(allContracts);
    };
    fetchContracts();
  }, []);

  const handleGenerateStrategy = async () => {
    if (!selectedContractId) return;
    
    setIsLoading(true);
    setStrategy("");
    
    const selectedContract = contracts.find(c => c.id === selectedContractId);
    
    const prompt = `
You are a world-class DeFi strategist and blockchain monetization expert with deep experience in tokenomics, yield farming, and Web3 business models. Your task is to create a comprehensive monetization strategy for a smart contract project.

**Project Details:**
- **Contract Name:** ${selectedContract.name}
- **Contract Type:** ${selectedContract.contract_type}
- **Description:** ${selectedContract.description || "Custom smart contract"}
- **Current Stage:** ${monetizationGoals.currentStage}

**Monetization Goals:**
- **Primary Goal:** ${monetizationGoals.primaryGoal}
- **Target Revenue:** $${monetizationGoals.targetRevenue || "Not specified"}
- **Timeframe:** ${monetizationGoals.timeframe}
- **Expected User Base:** ${monetizationGoals.userBase || "Not specified"}

**Your Task:**
Create a detailed, actionable monetization strategy. Use Markdown formatting with clear sections:

### 1. Revenue Model Analysis
Analyze the contract type and recommend the best monetization approaches. Consider:
- Transaction fees and gas optimization strategies
- Staking mechanisms and yield generation
- Token utility and value accrual methods
- Marketplace and platform fees

### 2. Implementation Roadmap
Provide a phased approach with specific milestones:
- **Phase 1 (0-3 months):** Initial revenue streams
- **Phase 2 (3-6 months):** Scaling and optimization  
- **Phase 3 (6-12 months):** Advanced features and partnerships

### 3. Technical Implementation
For each revenue stream, provide:
- Smart contract modifications needed
- Integration requirements (oracles, DEXs, etc.)
- Security considerations and audit requirements
- Gas optimization strategies

### 4. Marketing & Growth Strategy
- Community building tactics
- Partnership opportunities
- Liquidity bootstrap strategies
- Token launch and distribution tactics

### 5. Financial Projections
- Revenue estimates based on user adoption curves
- Break-even analysis
- ROI projections for different scenarios
- Risk assessment and mitigation strategies

### 6. Competitive Analysis
- Similar projects and their monetization approaches
- Differentiation strategies
- Market positioning recommendations

Make the strategy practical, detailed, and immediately actionable. Include specific smart contract code suggestions where relevant.
    `;
    
    try {
      const response = await InvokeLLM({ 
        prompt,
        add_context_from_internet: true 
      });
      setStrategy(response);
    } catch (error) {
      console.error("Error generating strategy:", error);
      setStrategy("Sorry, an error occurred while generating the monetization strategy. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectModel = async (modelId) => {
    if (!selectedContractId) return;
    
    setSelectedStrategy(modelId);
    setIsLoading(true);
    
    const selectedContract = contracts.find(c => c.id === selectedContractId);
    const selectedModel = monetizationModels.find(m => m.id === modelId);
    
    const prompt = `
You are an expert DeFi architect and smart contract monetization specialist. Create a detailed implementation guide for the "${selectedModel.title}" monetization model.

**Project Context:**
- **Contract:** ${selectedContract.name}
- **Type:** ${selectedContract.contract_type}
- **Monetization Model:** ${selectedModel.title}

**Your Task:**
Provide a comprehensive implementation guide with:

### 1. Model Overview
Explain how this monetization model works specifically for this contract type.

### 2. Smart Contract Architecture
- Required contract modifications
- New functions and events needed
- Security considerations and best practices
- Integration with existing contract logic

### 3. Revenue Mechanics
- Exact fee structures and calculations
- Revenue collection and distribution methods
- Token economics and incentive alignment
- Automated vs manual revenue collection

### 4. Implementation Code
Provide production-ready Solidity code snippets for:
- Fee collection mechanisms
- Revenue distribution functions
- Access control and ownership management
- Integration interfaces

### 5. Deployment Strategy
- Step-by-step deployment process
- Required external integrations
- Testing and auditing recommendations
- Migration strategy if upgrading existing contract

### 6. Growth Optimization
- Parameter tuning for maximum revenue
- A/B testing strategies for fee structures
- Community incentives and retention tactics
- Scaling considerations for high volume

Make this immediately actionable with specific code examples and clear implementation steps.
    `;
    
    try {
      const response = await InvokeLLM({ 
        prompt,
        add_context_from_internet: true 
      });
      setStrategy(response);
    } catch (error) {
      console.error("Error generating model strategy:", error);
      setStrategy("Sorry, an error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            AI Monetization Assistant
          </h1>
          <p className="text-slate-400 text-lg">
            Generate revenue strategies and implement monetization models for your smart contracts
          </p>
        </motion.div>

        <Alert className="mb-8 border-green-500/30 bg-green-500/10 text-green-300">
          <DollarSign className="h-4 w-4 text-green-400" />
          <AlertTitle>Maximize Your Contract's Revenue Potential</AlertTitle>
          <AlertDescription>
            Our AI analyzes your contract and market conditions to suggest the most profitable monetization strategies, complete with implementation guides.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="strategy" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-800 border-slate-700">
            <TabsTrigger value="strategy" className="data-[state=active]:bg-slate-700">
              <Brain className="w-4 h-4 mr-2" />
              Custom Strategy
            </TabsTrigger>
            <TabsTrigger value="models" className="data-[state=active]:bg-slate-700">
              <Sparkles className="w-4 h-4 mr-2" />
              Monetization Models
            </TabsTrigger>
          </TabsList>

          <TabsContent value="strategy" className="mt-6">
            <div className="grid lg:grid-cols-3 gap-8 items-start">
              {/* Configuration */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Target className="w-5 h-5 text-green-400" />
                      Strategy Configuration
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        1. Select Your Contract
                      </label>
                      <Select value={selectedContractId} onValueChange={setSelectedContractId}>
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue placeholder="Choose a contract..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          {contracts.map(c => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name} ({c.contract_type})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        2. Primary Goal
                      </label>
                      <Select 
                        value={monetizationGoals.primaryGoal} 
                        onValueChange={(value) => setMonetizationGoals(prev => ({ ...prev, primaryGoal: value }))}
                      >
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          <SelectItem value="revenue">Maximum Revenue</SelectItem>
                          <SelectItem value="adoption">User Adoption</SelectItem>
                          <SelectItem value="sustainability">Long-term Sustainability</SelectItem>
                          <SelectItem value="liquidity">Liquidity Generation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          3. Target Revenue
                        </label>
                        <Input 
                          placeholder="e.g., 100000"
                          value={monetizationGoals.targetRevenue}
                          onChange={(e) => setMonetizationGoals(prev => ({ ...prev, targetRevenue: e.target.value }))}
                          className="bg-slate-800 border-slate-600 text-slate-200"
                        />
                        <p className="text-xs text-slate-400 mt-1">USD per timeframe</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          4. Timeframe
                        </label>
                        <Select 
                          value={monetizationGoals.timeframe} 
                          onValueChange={(value) => setMonetizationGoals(prev => ({ ...prev, timeframe: value }))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-600">
                            <SelectItem value="1-month">1 Month</SelectItem>
                            <SelectItem value="3-months">3 Months</SelectItem>
                            <SelectItem value="6-months">6 Months</SelectItem>
                            <SelectItem value="1-year">1 Year</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        5. Expected User Base
                      </label>
                      <Input 
                        placeholder="e.g., 10000 active users"
                        value={monetizationGoals.userBase}
                        onChange={(e) => setMonetizationGoals(prev => ({ ...prev, userBase: e.target.value }))}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        6. Current Stage
                      </label>
                      <Select 
                        value={monetizationGoals.currentStage} 
                        onValueChange={(value) => setMonetizationGoals(prev => ({ ...prev, currentStage: value }))}
                      >
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          <SelectItem value="pre-launch">Pre-Launch</SelectItem>
                          <SelectItem value="just-launched">Just Launched</SelectItem>
                          <SelectItem value="growing">Growing</SelectItem>
                          <SelectItem value="established">Established</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button 
                      onClick={handleGenerateStrategy} 
                      disabled={isLoading || !selectedContractId}
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {isLoading ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Strategy...</>
                      ) : (
                        <><Wand2 className="w-4 h-4 mr-2" /> Generate Monetization Strategy</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Result */}
              <div className="lg:col-span-2">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl min-h-[500px]">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                      Your Monetization Strategy
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AnimatePresence mode="wait">
                      {isLoading && (
                        <motion.div 
                          key="loader"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <Loader2 className="w-16 h-16 mb-4 animate-spin text-green-400" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">AI is analyzing market opportunities...</h3>
                          <p>Creating your personalized monetization strategy</p>
                        </motion.div>
                      )}
                      {!isLoading && !strategy && (
                        <motion.div 
                          key="placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <DollarSign className="w-20 h-20 mb-4 text-slate-600" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Your monetization strategy will appear here</h3>
                          <p>Configure your goals and let AI create a comprehensive revenue plan</p>
                        </motion.div>
                      )}
                      {!isLoading && strategy && (
                        <motion.div
                          key="strategy"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="prose prose-invert prose-headings:text-green-300 prose-a:text-emerald-400 prose-strong:text-slate-100 prose-code:text-green-400 max-w-none"
                        >
                          <ReactMarkdown>{strategy}</ReactMarkdown>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="models" className="mt-6">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Model Selection */}
              <div className="lg:col-span-1">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      Select Contract
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Select value={selectedContractId} onValueChange={setSelectedContractId}>
                      <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                        <SelectValue placeholder="Choose a contract..." />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-600">
                        {contracts.map(c => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name} ({c.contract_type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>

                <div className="mt-6 grid gap-4">
                  {monetizationModels.map((model, index) => (
                    <motion.div
                      key={model.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card 
                        className={`bg-slate-900/50 border-slate-700 hover:border-slate-600 transition-all duration-300 cursor-pointer ${
                          selectedStrategy === model.id ? 'border-green-500 bg-green-500/10' : ''
                        }`}
                        onClick={() => handleSelectModel(model.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${model.color} flex items-center justify-center`}>
                              <model.icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-slate-200 mb-1">{model.title}</h3>
                              <p className="text-sm text-slate-400 mb-3">{model.description}</p>
                              <div className="flex gap-2">
                                <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                                  {model.difficulty}
                                </Badge>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${
                                    model.potential === 'Very High' 
                                      ? 'border-green-500/20 text-green-400'
                                      : model.potential === 'High'
                                      ? 'border-yellow-500/20 text-yellow-400'
                                      : 'border-blue-500/20 text-blue-400'
                                  }`}
                                >
                                  {model.potential} Revenue
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Implementation Guide */}
              <div className="lg:col-span-2">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl min-h-[600px]">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Wand2 className="w-5 h-5 text-purple-400" />
                      Implementation Guide
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AnimatePresence mode="wait">
                      {isLoading && (
                        <motion.div 
                          key="model-loader"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <div className="relative">
                            <Sparkles className="w-16 h-16 mb-4 text-purple-400" />
                            <Loader2 className="w-6 h-6 absolute top-5 left-5 animate-spin text-pink-400" />
                          </div>
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Creating implementation guide...</h3>
                          <p>Generating code and deployment strategy</p>
                        </motion.div>
                      )}
                      {!isLoading && !strategy && (
                        <motion.div 
                          key="model-placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <Target className="w-20 h-20 mb-4 text-slate-600" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Select a monetization model</h3>
                          <p>Choose from proven revenue models and get detailed implementation guides</p>
                        </motion.div>
                      )}
                      {!isLoading && strategy && (
                        <motion.div
                          key="model-result"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="prose prose-invert prose-headings:text-purple-300 prose-a:text-pink-400 prose-strong:text-slate-100 prose-code:text-green-400 max-w-none"
                        >
                          <ReactMarkdown>{strategy}</ReactMarkdown>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

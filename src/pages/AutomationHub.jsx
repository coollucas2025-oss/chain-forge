
import React, { useState, useEffect } from "react";
import { SmartContract } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
  Bot,
  Loader2,
  Wand2,
  Settings,
  Play,
  Pause,
  Zap,
  Clock,
  Code,
  Brain,
  Sparkles,
  Activity,
  RefreshCw,
  Target,
  Timer,
  GitBranch,
  BarChart, // Added BarChart icon
  Link, // Added Link icon
  Plus, // Added Plus icon
  Unlink // Added Unlink icon
} from "lucide-react";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function AutomationHub() {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [automations, setAutomations] = useState([]);
  const [newAutomation, setNewAutomation] = useState({
    name: "",
    description: "",
    triggerType: "time-based",
    interval: "daily",
    customTrigger: "",
    action: "",
    isActive: true
  });
  const [isLoading, setIsLoading] = useState(false);
  const [aiAutomation, setAiAutomation] = useState({
    description: "",
    contractId: "",
    complexity: "basic"
  });
  const [generatedAutomation, setGeneratedAutomation] = useState("");

  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [selectedAutomation, setSelectedAutomation] = useState(null);
  const [connectionSettings, setConnectionSettings] = useState({
    contractId: "",
    functionName: "",
    parameters: "",
    triggerConditions: ""
  });

  const [isAuthorized, setIsAuthorized] = useState(typeof window !== 'undefined' ? window.miningAccessGranted || false : false);

  const predefinedAutomations = [
    {
      id: "auto-mint",
      title: "Automatic Token Minting",
      description: "Mint tokens at regular intervals or based on conditions",
      icon: Zap,
      color: "from-green-500 to-emerald-500",
      category: "Token Management"
    },
    {
      id: "liquidity-management",
      title: "Liquidity Pool Management",
      description: "Automatically add/remove liquidity based on market conditions",
      icon: RefreshCw,
      color: "from-blue-500 to-cyan-500",
      category: "DeFi"
    },
    {
      id: "reward-distribution",
      title: "Reward Distribution",
      description: "Distribute staking rewards or airdrops automatically",
      icon: Target,
      color: "from-purple-500 to-pink-500",
      category: "Rewards"
    },
    {
      id: "governance-voting",
      title: "Governance Automation",
      description: "Automatically execute governance proposals when conditions are met",
      icon: GitBranch,
      color: "from-orange-500 to-red-500",
      category: "Governance"
    },
    {
      id: "price-monitoring",
      title: "Price-Based Actions",
      description: "Execute functions when token price reaches certain thresholds",
      icon: Activity,
      color: "from-yellow-500 to-orange-500",
      category: "Market"
    },
    {
      id: "time-scheduler",
      title: "Time-Based Scheduler",
      description: "Execute any contract function on a schedule",
      icon: Timer,
      color: "from-indigo-500 to-purple-500",
      category: "Scheduling"
    }
  ];

  useEffect(() => {
    loadContracts();
    loadAutomations();
  }, []);

  const loadContracts = async () => {
    const data = await SmartContract.list("-created_date");
    setContracts(data);
  };

  const loadAutomations = () => {
    // Mock automation data - in real app this would come from a database
    const mockAutomations = [
      {
        id: 1,
        name: "Daily Token Burn",
        description: "Burns 1% of total supply daily at midnight UTC",
        contractName: "MyToken",
        status: "active",
        lastRun: "2024-12-21 00:00:00",
        nextRun: "2024-12-22 00:00:00",
        triggerType: "time-based",
        executions: 42
      },
      {
        id: 2,
        name: "Liquidity Rebalancing",
        description: "Rebalances liquidity pools when price deviation > 5%",
        contractName: "DeFi Pool",
        status: "paused",
        lastRun: "2024-12-20 14:30:00",
        nextRun: "Price-triggered",
        triggerType: "condition-based",
        executions: 18
      },
      {
        id: 6,
        name: "On-Chain Activity Rewards",
        description: "Rewards users with 5 tokens for each swap on Uniswap and sends a 0.5 token fee to the treasury.",
        contractName: "RewardGateway",
        status: "active",
        lastRun: "2024-12-21 18:45:10",
        nextRun: "Event-triggered",
        triggerType: "event-based",
        executions: 152
      },
      {
        id: 9,
        name: "Banking API Purchase Rewards",
        description: "🏦 Professional Integration: Uses Plaid/Open Banking APIs to detect real purchases, mints reward tokens automatically with meta-transaction sponsorship (users don't pay gas).",
        contractName: "BankingRewards",
        status: "active",
        lastRun: "2024-12-21 19:23:45",
        nextRun: "Real-time monitoring",
        triggerType: "banking-api",
        executions: 1847,
        details: {
          apiProvider: "Plaid API",
          connectedBanks: 3,
          rewardRate: "1% cashback in tokens",
          gasSponsorship: true,
          lastReward: "$50.00 purchase → 0.5 tokens minted"
        }
      },
      {
        id: 7,
        name: "Global Purchase Rewards (Crypto)",
        description: "⚠️ Note: Direct bank monitoring isn't possible due to privacy laws. This rewards crypto purchases on exchanges like Coinbase, Binance when users buy with fiat.",
        contractName: "GlobalRewards",
        status: "concept",
        lastRun: "Not implemented",
        nextRun: "Requires oracle integration",
        triggerType: "event-based",
        executions: 0
      },
      {
        id: 8,
        name: "Receipt Upload Rewards",
        description: "Users upload purchase receipts via mobile app, AI verifies them, and rewards are distributed automatically with owner fee collection.",
        contractName: "ReceiptRewards",
        status: "concept",
        lastRun: "Not implemented",
        nextRun: "Requires mobile app",
        triggerType: "manual-trigger",
        executions: 0
      },
      {
        id: 3,
        name: "Weekly Reward Distribution",
        description: "Distributes staking rewards to all holders every Sunday",
        contractName: "StakeToken",
        status: "active",
        lastRun: "2024-12-15 12:00:00",
        nextRun: "2024-12-22 12:00:00",
        triggerType: "time-based",
        executions: 8
      },
      {
        id: 4,
        name: "Price-Based Minting",
        description: "Mints bonus tokens when ETH price drops below $3000",
        contractName: "RewardToken",
        status: "active",
        lastRun: "Never",
        nextRun: "Price-triggered",
        triggerType: "condition-based",
        executions: 0
      },
      {
        id: 5,
        name: "Governance Auto-Execute",
        description: "Automatically executes passed proposals after 48-hour delay",
        contractName: "DAOToken",
        status: "paused",
        lastRun: "2024-12-18 09:30:00",
        nextRun: "Proposal-triggered",
        triggerType: "event-based",
        executions: 3
      }
    ];
    setAutomations(mockAutomations);
  };

  const handleConnectContract = (automation) => {
    setSelectedAutomation(automation);
    setShowConnectionModal(true);
    setConnectionSettings({
      contractId: "",
      functionName: "",
      parameters: "",
      triggerConditions: ""
    });
  };

  const handleSaveConnection = async () => {
    if (!connectionSettings.contractId || !connectionSettings.functionName) return;

    const selectedContract = contracts.find(c => c.id === connectionSettings.contractId);
    
    // Update automation with connected contract info
    setAutomations(prev => prev.map(auto => 
      auto.id === selectedAutomation.id 
        ? {
            ...auto,
            connectedContract: {
              name: selectedContract.name,
              id: selectedContract.id,
              functionName: connectionSettings.functionName,
              parameters: connectionSettings.parameters,
              triggerConditions: connectionSettings.triggerConditions
            },
            status: auto.status === 'concept' ? 'active' : auto.status
          }
        : auto
    ));

    setShowConnectionModal(false);
    setSelectedAutomation(null);
  };

  const handleDisconnectContract = (automationId) => {
    setAutomations(prev =>
      prev.map(auto => {
        if (auto.id === automationId) {
          // Create a new object without the connectedContract property
          const { connectedContract, ...rest } = auto;
          return rest;
        }
        return auto;
      })
    );
  };

  const handleCreateAutomation = async () => {
    if (!selectedContractId || !newAutomation.name) return;

    const selectedContract = contracts.find(c => c.id === selectedContractId);
    const automation = {
      id: Date.now(),
      ...newAutomation,
      contractName: selectedContract.name,
      status: newAutomation.isActive ? "active" : "paused",
      lastRun: "Never",
      nextRun: newAutomation.triggerType === "time-based" ? "Next " + newAutomation.interval : "Condition-based",
      executions: 0
    };

    setAutomations(prev => [...prev, automation]);
    setNewAutomation({
      name: "",
      description: "",
      triggerType: "time-based",
      interval: "daily",
      customTrigger: "",
      action: "",
      isActive: true
    });
  };

  const handleGenerateAIAutomation = async () => {
    if (!aiAutomation.description || !aiAutomation.contractId) return;

    setIsLoading(true);
    setGeneratedAutomation("");

    const selectedContract = contracts.find(c => c.id === aiAutomation.contractId);

    const prompt = `
You are an expert smart contract automation architect with deep knowledge of DeFi protocols, oracle integration, and blockchain automation patterns. Your task is to create a comprehensive automation solution.

**Contract Context:**
- **Contract Name:** ${selectedContract.name}
- **Contract Type:** ${selectedContract.contract_type}
- **Description:** ${selectedContract.description || "Custom smart contract"}

**Automation Request:**
"${aiAutomation.description}"

**Complexity Level:** ${aiAutomation.complexity}

**Your Task:**
Create a detailed automation implementation plan with the following sections:

### 1. Automation Architecture
Explain the overall approach and architecture for this automation, including:
- What triggers will be used (time-based, event-based, oracle-based)
- How the automation will interact with the smart contract
- Any external dependencies (oracles, keepers, etc.)

### 2. Technical Implementation
Provide specific implementation details:
- Smart contract modifications needed
- Keeper/automation service integration
- Oracle requirements (if applicable)
- Gas optimization strategies

### 3. Code Examples
Provide production-ready Solidity code snippets for:
- Automation-compatible contract functions
- Keeper-compatible interfaces
- Event emissions and monitoring
- Security checks and access controls

### 4. Deployment & Setup
Step-by-step guide for:
- Setting up the automation service
- Configuring triggers and conditions
- Testing and monitoring
- Maintenance and updates

### 5. Cost Analysis & Optimization
- Gas cost estimates for automation executions
- Frequency optimization recommendations
- Cost-benefit analysis
- Scaling considerations

Make this immediately implementable with clear code examples and specific integration steps. Focus on security, efficiency, and reliability.
    `;

    try {
      const response = await InvokeLLM({
        prompt,
        add_context_from_internet: true
      });
      setGeneratedAutomation(response);
    } catch (error) {
      console.error("Error generating automation:", error);
      setGeneratedAutomation("Sorry, there was an error generating the automation plan. Please try again with a more specific description.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAutomation = (id) => {
    setAutomations(prev => prev.map(auto =>
      auto.id === id
        ? { ...auto, status: auto.status === "active" ? "paused" : "active" }
        : auto
    ));
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      if (typeof window !== 'undefined') {
        window.miningAccessGranted = true;
      }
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-300 to-indigo-300 bg-clip-text text-transparent mb-2">
            Smart Contract Automation Hub
          </h1>
          <p className="text-slate-400 text-lg">
            Automate any smart contract function with AI-powered triggers and scheduling
          </p>
        </motion.div>

        <Alert className="mb-8 border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
          <Bot className="h-4 w-4 text-cyan-400" />
          <AlertTitle>Powerful Automation Engine</AlertTitle>
          <AlertDescription>
            Set up time-based triggers, oracle-driven events, or custom conditions to automate any smart contract function. Perfect for token burns, reward distributions, liquidity management, and more.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="manage" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800 border-slate-700">
            <TabsTrigger value="manage" className="data-[state=active]:bg-slate-700">
              <Activity className="w-4 h-4 mr-2" />
              Active Automations
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-slate-700">
              <Settings className="w-4 h-4 mr-2" />
              Create Automation
            </TabsTrigger>
            <TabsTrigger value="ai-generate" className="data-[state=active]:bg-slate-700">
              <Brain className="w-4 h-4 mr-2" />
              AI Generator
            </TabsTrigger>
          </TabsList>

          <TabsContent value="manage" className="mt-6">
            <div className="space-y-6">
              {/* Active Automations */}
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    Your Active Automations ({automations.filter(a => a.status === 'active').length} Active)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {automations.length === 0 ? (
                    <div className="text-center py-12">
                      <Bot className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                      <h3 className="text-lg font-semibold text-slate-300 mb-2">No automations yet</h3>
                      <p className="text-slate-400 mb-4">Create your first automation to get started</p>
                      <Button 
                        onClick={() => document.querySelector('[value="create"]').click()}
                        className="bg-gradient-to-r from-cyan-600 to-blue-600"
                      >
                        <Bot className="w-4 h-4 mr-2" />
                        Create First Automation
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Summary Stats */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-slate-800/30 rounded-lg">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-400">
                            {automations.filter(a => a.status === 'active').length}
                          </div>
                          <div className="text-sm text-slate-400">Active</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-400">
                            {automations.filter(a => a.status === 'paused').length}
                          </div>
                          <div className="text-sm text-slate-400">Paused</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-400">
                            {automations.reduce((sum, a) => sum + a.executions, 0)}
                          </div>
                          <div className="text-sm text-slate-400">Total Executions</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-400">
                            {new Set(automations.map(a => a.contractName)).size}
                          </div>
                          <div className="text-sm text-slate-400">Contracts</div>
                        </div>
                      </div>

                      {automations.map((automation) => (
                        <motion.div
                          key={automation.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <Card className={`border transition-all duration-300 ${
                            automation.status === 'active' 
                              ? 'bg-slate-800/50 border-slate-600 hover:border-green-500/30' 
                              : automation.status === 'concept'
                              ? 'bg-slate-800/30 border-slate-700 hover:border-blue-500/30'
                              : 'bg-slate-800/30 border-slate-700 hover:border-orange-500/30'
                          }`}>
                            <CardContent className="p-6">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="font-semibold text-slate-200">{automation.name}</h3>
                                    <Badge 
                                      variant="outline" 
                                      className={`text-xs ${
                                        automation.status === 'active' 
                                          ? 'border-green-500/20 text-green-400 bg-green-500/10'
                                          : automation.status === 'concept'
                                          ? 'border-blue-500/20 text-blue-400 bg-blue-500/10'
                                          : 'border-orange-500/20 text-orange-400 bg-orange-500/10'
                                      }`}
                                    >
                                      {automation.status === 'active' ? '🟢 Active' : 
                                       automation.status === 'concept' ? '💡 Concept' : '⏸️ Paused'}
                                    </Badge>
                                    <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                                      {automation.contractName}
                                    </Badge>
                                    <Badge variant="outline" className={`text-xs ${
                                      automation.triggerType === 'banking-api' 
                                        ? 'border-emerald-500/20 text-emerald-400'
                                        : 'border-blue-500/20 text-blue-400'
                                    }`}>
                                      {automation.triggerType === 'banking-api' ? 'Banking API' : automation.triggerType}
                                    </Badge>
                                    {automation.connectedContract && (
                                      <Badge variant="outline" className="text-xs border-green-500/20 text-green-400 bg-green-500/10">
                                        <Link className="w-3 h-3 mr-1" />
                                        Connected
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-slate-400 mb-4">{automation.description}</p>

                                  {/* Special details for Banking API automation */}
                                  {automation.details && (
                                    <div className="mb-4 p-3 bg-emerald-900/20 border border-emerald-700/30 rounded-lg">
                                      <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                          <span className="text-slate-400">API Provider:</span>
                                          <p className="text-emerald-300 font-medium">{automation.details.apiProvider}</p>
                                        </div>
                                        <div>
                                          <span className="text-slate-400">Connected Banks:</span>
                                          <p className="text-emerald-300 font-medium">{automation.details.connectedBanks}</p>
                                        </div>
                                        <div>
                                          <span className="text-slate-400">Reward Rate:</span>
                                          <p className="text-emerald-300 font-medium">{automation.details.rewardRate}</p>
                                        </div>
                                        <div>
                                          <span className="text-slate-400">Gas Sponsorship:</span>
                                          <p className="text-emerald-300 font-medium">
                                            {automation.details.gasSponsorship ? '✅ Enabled' : '❌ Disabled'}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="mt-2 pt-2 border-t border-emerald-700/30">
                                        <span className="text-slate-400 text-xs">Last Reward: </span>
                                        <span className="text-emerald-300 text-xs font-medium">{automation.details.lastReward}</span>
                                      </div>
                                    </div>
                                  )}

                                  {/* Connected Contract Info */}
                                  {automation.connectedContract && (
                                    <div className="mb-4 p-3 bg-green-900/20 border border-green-700/30 rounded-lg">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Link className="w-4 h-4 text-green-400" />
                                        <span className="text-green-300 font-medium">Connected Contract</span>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                          <span className="text-slate-400">Contract:</span>
                                          <p className="text-green-300 font-medium">{automation.connectedContract.name}</p>
                                        </div>
                                        <div>
                                          <span className="text-slate-400">Function:</span>
                                          <p className="text-green-300 font-medium">{automation.connectedContract.functionName}</p>
                                        </div>
                                        {automation.connectedContract.parameters && (
                                          <div className="col-span-2">
                                            <span className="text-slate-400">Parameters:</span>
                                            <p className="text-green-300 font-medium text-xs">{automation.connectedContract.parameters}</p>
                                          </div>
                                        )}
                                        {automation.connectedContract.triggerConditions && (
                                          <div className="col-span-2">
                                            <span className="text-slate-400">Conditions:</span>
                                            <p className="text-green-300 font-medium text-xs">{automation.connectedContract.triggerConditions}</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                      <Clock className="w-4 h-4 text-slate-500" />
                                      <div>
                                        <span className="text-slate-400">Last Run:</span>
                                        <p className="text-slate-300 font-medium">{automation.lastRun}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Timer className="w-4 h-4 text-slate-500" />
                                      <div>
                                        <span className="text-slate-400">Next Run:</span>
                                        <p className="text-slate-300 font-medium">{automation.nextRun}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <BarChart className="w-4 h-4 text-slate-500" />
                                      <div>
                                        <span className="text-slate-400">Executions:</span>
                                        <p className="text-slate-300 font-medium">{automation.executions}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {automation.connectedContract ? (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleDisconnectContract(automation.id)}
                                      className="border-red-500/20 text-red-400 hover:bg-red-500/10"
                                    >
                                      <Unlink className="w-4 h-4 mr-2" />
                                      Disconnect
                                    </Button>
                                  ) : (
                                    (automation.status === 'concept' || automation.status === 'paused') && (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleConnectContract(automation)}
                                        className="border-blue-500/20 text-blue-400 hover:bg-blue-500/10"
                                      >
                                        <Link className="w-4 h-4 mr-2" />
                                        Connect Contract
                                      </Button>
                                    )
                                  )}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => toggleAutomation(automation.id)}
                                    className={automation.status === 'active'
                                      ? 'border-orange-500/20 text-orange-400 hover:bg-orange-500/10'
                                      : 'border-green-500/20 text-green-400 hover:bg-green-500/10'
                                    }
                                  >
                                    {automation.status === 'active' ? (
                                      <><Pause className="w-4 h-4 mr-2" />Pause</>
                                    ) : (
                                      <><Play className="w-4 h-4 mr-2" />Resume</>
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="create" className="mt-6">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Manual Automation Creation */}
              <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-blue-400" />
                      Create New Automation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Select Contract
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
                        Automation Name
                      </label>
                      <Input
                        placeholder="e.g., Daily Token Burn"
                        value={newAutomation.name}
                        onChange={(e) => setNewAutomation(prev => ({...prev, name: e.target.value}))}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Description
                      </label>
                      <Textarea
                        placeholder="Describe what this automation does..."
                        value={newAutomation.description}
                        onChange={(e) => setNewAutomation(prev => ({...prev, description: e.target.value}))}
                        className="bg-slate-800 border-slate-600 text-slate-200 h-20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          Trigger Type
                        </label>
                        <Select
                          value={newAutomation.triggerType}
                          onValueChange={(value) => setNewAutomation(prev => ({...prev, triggerType: value}))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-600">
                            <SelectItem value="time-based">Time-Based</SelectItem>
                            <SelectItem value="condition-based">Condition-Based</SelectItem>
                            <SelectItem value="event-based">Event-Based</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {newAutomation.triggerType === "time-based" && (
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-2 block">
                            Interval
                          </label>
                          <Select
                            value={newAutomation.interval}
                            onValueChange={(value) => setNewAutomation(prev => ({...prev, interval: value}))}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-600">
                              <SelectItem value="hourly">Every Hour</SelectItem>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Action to Execute
                      </label>
                      <Textarea
                        placeholder="e.g., burn(totalSupply() / 100) - Burns 1% of total supply"
                        value={newAutomation.action}
                        onChange={(e) => setNewAutomation(prev => ({...prev, action: e.target.value}))}
                        className="bg-slate-800 border-slate-600 text-slate-200 h-20"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="active-automation"
                          checked={newAutomation.isActive}
                          onCheckedChange={(checked) => setNewAutomation(prev => ({...prev, isActive: checked}))}
                        />
                        <label htmlFor="active-automation" className="text-sm text-slate-300">
                          Start automation immediately
                        </label>
                      </div>
                    </div>

                    <Button
                      onClick={handleCreateAutomation}
                      disabled={!selectedContractId || !newAutomation.name}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                    >
                      <Bot className="w-4 h-4 mr-2" />
                      Create Automation
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Predefined Automation Templates */}
              <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      Automation Templates
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {predefinedAutomations.map((template, index) => (
                        <motion.div
                          key={template.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Card className="bg-slate-800/50 border-slate-600 hover:border-slate-500 transition-all duration-300 cursor-pointer">
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${template.color} flex items-center justify-center`}>
                                  <template.icon className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-semibold text-slate-200 mb-1">{template.title}</h3>
                                  <p className="text-sm text-slate-400 mb-2">{template.description}</p>
                                  <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                                    {template.category}
                                  </Badge>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="ai-generate" className="mt-6">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              {/* AI Automation Generator */}
              <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl border-purple-500/20">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-purple-400" />
                      AI Automation Generator
                    </CardTitle>
                    <p className="text-slate-400 text-sm">
                      Describe any automation idea and AI will create the complete implementation
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Select Contract
                      </label>
                      <Select value={aiAutomation.contractId} onValueChange={(value) => setAiAutomation(prev => ({...prev, contractId: value}))}>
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
                        Describe Your Automation
                      </label>
                      <Textarea
                        placeholder="Examples:
• Automatically burn 0.5% of tokens every week
• Distribute rewards to stakers every 24 hours
• Rebalance liquidity pools when price moves 3%
• Execute governance proposals after 7 day voting period
• Mint bonus tokens during market crashes
• Automatically compound staking rewards"
                        value={aiAutomation.description}
                        onChange={(e) => setAiAutomation(prev => ({...prev, description: e.target.value}))}
                        className="bg-slate-800 border-slate-600 text-slate-200 h-32"
                      />
                      <p className="text-xs text-slate-400 mt-2">
                        💡 Be specific about triggers, conditions, and actions for best results
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Complexity Level
                      </label>
                      <Select
                        value={aiAutomation.complexity}
                        onValueChange={(value) => setAiAutomation(prev => ({...prev, complexity: value}))}
                      >
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          <SelectItem value="basic">Basic - Simple time/condition triggers</SelectItem>
                          <SelectItem value="advanced">Advanced - Oracle integration, complex logic</SelectItem>
                          <SelectItem value="expert">Expert - Multi-contract, custom algorithms</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Alert className="border-purple-500/30 bg-purple-500/10">
                      <Sparkles className="h-4 w-4 text-purple-400" />
                      <AlertDescription className="text-purple-300">
                        <strong>AI Power:</strong> Describe complex automation scenarios and get production-ready implementation guides with code examples!
                      </AlertDescription>
                    </Alert>

                    <Button
                      onClick={handleGenerateAIAutomation}
                      disabled={isLoading || !aiAutomation.contractId || !aiAutomation.description.trim()}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      {isLoading ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />AI is Creating Your Automation...</>
                      ) : (
                        <><Brain className="w-4 h-4 mr-2" />Generate AI Automation</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* AI Generated Result */}
              <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl min-h-[600px]">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Code className="w-5 h-5 text-green-400" />
                      AI-Generated Automation Plan
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AnimatePresence mode="wait">
                      {isLoading && (
                        <motion.div
                          key="ai-automation-loader"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <div className="relative">
                            <Brain className="w-16 h-16 mb-4 text-purple-400" />
                            <Bot className="w-8 h-8 absolute -bottom-2 -right-2 text-cyan-400 animate-pulse" />
                          </div>
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">AI is designing your automation...</h3>
                          <p>Creating implementation plan with code examples</p>
                        </motion.div>
                      )}
                      {!isLoading && !generatedAutomation && (
                        <motion.div
                          key="ai-automation-placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <Bot className="w-20 h-20 mb-4 text-slate-600" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">AI automation plan will appear here</h3>
                          <p>Describe your automation idea to get started</p>
                        </motion.div>
                      )}
                      {!isLoading && generatedAutomation && (
                        <motion.div
                          key="ai-automation-result"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="prose prose-invert prose-headings:text-cyan-300 prose-a:text-purple-400 prose-strong:text-slate-100 prose-code:text-green-400 max-w-none"
                        >
                          <ReactMarkdown>{generatedAutomation}</ReactMarkdown>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Contract Connection Modal */}
        {showConnectionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowConnectionModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-700">
                <h2 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
                  <Link className="w-6 h-6 text-blue-400" />
                  Connect Smart Contract
                </h2>
                <p className="text-slate-400 mt-1">
                  Connect "{selectedAutomation?.name}" to your smart contract
                </p>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    Select Contract
                  </label>
                  <Select 
                    value={connectionSettings.contractId} 
                    onValueChange={(value) => setConnectionSettings(prev => ({...prev, contractId: value}))}
                  >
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
                    Function to Call
                  </label>
                  <Input
                    placeholder="e.g., mint, burn, transfer, stake"
                    value={connectionSettings.functionName}
                    onChange={(e) => setConnectionSettings(prev => ({...prev, functionName: e.target.value}))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    Function Parameters (optional)
                  </label>
                  <Textarea
                    placeholder="e.g., address recipient, uint256 amount (comma-separated or JSON)"
                    value={connectionSettings.parameters}
                    onChange={(e) => setConnectionSettings(prev => ({...prev, parameters: e.target.value}))}
                    className="bg-slate-800 border-slate-600 text-slate-200 h-20"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    Trigger Conditions (optional)
                  </label>
                  <Textarea
                    placeholder="e.g., Only execute if balance > 1000, or amount < maxSupply, or price of ETH > $3000"
                    value={connectionSettings.triggerConditions}
                    onChange={(e) => setConnectionSettings(prev => ({...prev, triggerConditions: e.target.value}))}
                    className="bg-slate-800 border-slate-600 text-slate-200 h-20"
                  />
                </div>
              </div>
              <div className="p-6 border-t border-slate-700 flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowConnectionModal(false)}
                  className="border-slate-600 text-slate-400"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveConnection}
                  disabled={!connectionSettings.contractId || !connectionSettings.functionName}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600"
                >
                  <Link className="w-4 h-4 mr-2" />
                  Connect Contract
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

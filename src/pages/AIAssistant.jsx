
import React, { useState } from "react";
import { InvokeLLM } from "@/api/integrations";
import { SmartContract } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; 
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; 
import { 
  Brain, 
  Send, 
  Code, 
  Sparkles, 
  Copy, 
  Save,
  Loader2,
  Zap,
  Shield,
  Coins,
  Globe, 
  TrendingUp 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import ChatMessage from "../components/ai/ChatMessage";
import ContractPreview from "../components/ai/ContractPreview";
import TemplateSelector from "../components/ai/TemplateSelector";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function AIAssistant() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm your AI Smart Contract Assistant. I can help you create smart contracts, analyze websites for blockchain integration opportunities, explain blockchain concepts, and provide development guidance. What would you like to build today?",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContract, setGeneratedContract] = useState(null);
  const [contractDetails, setContractDetails] = useState({
    name: "",
    description: "",
    contractType: "custom",
    network: "ethereum"
  });
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const contractPrompts = [
    {
      title: "New Cryptocurrency",
      description: "Launch your own ERC-20 token",
      prompt: "Create an ERC-20 token contract with basic functionality including transfer, approve, and allowance functions. Include proper events and security features.",
      icon: Coins,
      color: "from-yellow-500 to-orange-500"
    },
    {
      title: "Multi-Sig Wallet",
      description: "Secure wallet requiring multiple signatures",
      prompt: "Create a multi-signature wallet contract that requires multiple owners to approve transactions before execution. Include functions to add/remove owners and change the required signature threshold.",
      icon: Shield,
      color: "from-blue-500 to-cyan-500"
    },
    {
      title: "DeFi Staking Pool",
      description: "Yield farming and staking contract",
      prompt: "Create a DeFi staking pool contract where users can stake tokens to earn rewards. Include functions for staking, unstaking, claiming rewards, and reward calculation based on time staked.",
      icon: Zap,
      color: "from-purple-500 to-pink-500"
    }
  ];

  const websiteAnalysisPrompts = [
    {
      title: "Analyze Website",
      description: "Get blockchain integration suggestions for any website",
      prompt: "Please analyze this website and suggest blockchain integration opportunities",
      icon: Globe,
      color: "from-cyan-500 to-blue-500"
    },
    {
      title: "Tokenization Ideas",
      description: "Find ways to tokenize website features",
      prompt: "Analyze this website and suggest how to create tokens or NFTs based on their business model",
      icon: Sparkles,
      color: "from-pink-500 to-purple-500"
    },
    {
      title: "DeFi Opportunities",
      description: "Identify DeFi integration potential",
      prompt: "Look at this website and suggest DeFi protocols or financial smart contracts they could implement",
      icon: TrendingUp,
      color: "from-green-500 to-emerald-500"
    }
  ];

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      role: "user",
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const prompt = `You are an expert Solidity smart contract developer. User message: "${inputMessage}"

If the user is asking for a smart contract to be generated, please provide:
1. Complete, production-ready Solidity code
2. Explanation of key functions and security considerations
3. Deployment instructions

Always prioritize security best practices and include proper error handling.
If the request involves illegal activities (like unauthorized access to banking systems), explain why it's not possible and suggest legitimate alternatives.

Please provide helpful, accurate information about blockchain development.`;

      const response = await InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      const assistantMessage = {
        role: "assistant",
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Check if the response contains Solidity code
      if (response.includes("pragma solidity") || response.includes("contract ")) {
        const codeMatch = response.match(/```solidity\n([\s\S]*?)\n```|```\n([\s\S]*?)\n```/);
        if (codeMatch) {
          setGeneratedContract(codeMatch[1] || codeMatch[2]);
        }
      }

    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: "I apologize, but I encountered an error processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  const handleAnalyzeWebsite = async (analysisType = "general") => {
    if (!websiteUrl.trim() || isAnalyzing) return;

    // Add URL validation
    let url = websiteUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const userMessage = {
      role: "user",
      content: `Please analyze this website: ${url}`,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsAnalyzing(true);

    try {
      let prompt = "";
      
      if (analysisType === "general") {
        prompt = `You are a blockchain and Web3 expert analyst. Please analyze the website at ${url} and provide comprehensive insights.

**Your Analysis Should Include:**

### 1. Website Overview
- What type of business/service is this?
- What is their core value proposition?
- Who is their target audience?

### 2. Blockchain Integration Opportunities
- **Tokenization Potential:** How could they create utility tokens, governance tokens, or NFTs?
- **DeFi Integration:** What DeFi protocols could enhance their business model?
- **Smart Contract Use Cases:** Specific smart contracts that would benefit their users
- **Web3 Features:** How could they integrate wallet connectivity, on-chain payments, or decentralized features?

### 3. Competitive Advantage Through Blockchain
- How would blockchain technology give them an edge over competitors?
- What unique value propositions could Web3 features provide?
- Revenue opportunities through tokenomics

### 4. Implementation Roadmap
- **Phase 1:** Easy wins and low-hanging fruit
- **Phase 2:** Medium complexity integrations
- **Phase 3:** Advanced DeFi and tokenomic features

### 5. Technical Recommendations
- Suggest specific smart contract types they should consider
- Recommend blockchain networks that fit their needs
- Integration complexity and development timeline estimates

Please provide actionable, specific recommendations that could realistically be implemented.`;
      } else if (analysisType === "tokenization") {
        prompt = `You are a tokenomics expert. Analyze ${url} and focus specifically on tokenization opportunities.

Provide detailed suggestions for:
1. **Utility Tokens:** How they could create tokens that provide access to services
2. **Governance Tokens:** How users could participate in decision-making
3. **Reward Tokens:** Loyalty programs and incentive mechanisms
4. **NFT Opportunities:** What digital assets could be turned into NFTs
5. **Token Economics:** Revenue models, supply mechanisms, and distribution strategies

Include specific smart contract suggestions and tokenomic models.`;
      } else if (analysisType === "defi") {
        prompt = `You are a DeFi protocol expert. Analyze ${url} and suggest DeFi integration opportunities.

Focus on:
1. **Liquidity Solutions:** How they could provide or utilize liquidity
2. **Yield Farming:** Opportunities for staking and rewards
3. **Lending/Borrowing:** Credit and financing integrations
4. **Payment Solutions:** DeFi payment rails and stablecoin integration
5. **Insurance:** DeFi insurance products they could offer or use

Provide specific DeFi protocol recommendations and implementation strategies.`;
      }

      const response = await InvokeLLM({
        prompt: prompt,
        add_context_from_internet: true
      });

      const assistantMessage = {
        role: "assistant",
        content: response,
        timestamp: new Date(),
        websiteAnalysis: true,
        analyzedUrl: url
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: `I encountered an error analyzing the website "${url}". This could be due to the website being inaccessible or having restrictions. Please verify the URL is correct and try again. 

In the meantime, I can still help you with general blockchain integration ideas if you describe the website's purpose and business model.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsAnalyzing(false);
    setWebsiteUrl("");
  };

  const handleQuickPrompt = async (prompt) => {
    setInputMessage(prompt);
    // Auto-send the prompt
    const userMessage = {
      role: "user",
      content: prompt,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const aiPrompt = `Generate a complete, production-ready Solidity smart contract based on this request: "${prompt}"

Please provide:
1. Complete Solidity code with proper imports and pragma statements
2. Comprehensive comments explaining each function
3. Security best practices implemented
4. Gas optimization considerations
5. Brief explanation of the contract's functionality

Make sure the code is deployable and follows current Solidity best practices.`;

      const response = await InvokeLLM({
        prompt: aiPrompt,
        add_context_from_internet: false
      });

      const assistantMessage = {
        role: "assistant",
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Extract Solidity code
      const codeMatch = response.match(/```solidity\n([\s\S]*?)\n```|```\n([\s\S]*?)\n```/);
      if (codeMatch) {
        setGeneratedContract(codeMatch[1] || codeMatch[2]);
      }

    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: "I apologize, but I encountered an error generating the contract. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  const handleSaveContract = async () => {
    if (!generatedContract || !contractDetails.name) return;

    try {
      const newContract = await SmartContract.create({
        name: contractDetails.name,
        description: contractDetails.description,
        solidity_code: generatedContract,
        contract_type: contractDetails.contractType,
        network: contractDetails.network,
        ai_generated: true,
        status: "draft"
      });

      // Navigate to code editor to show the newly created contract
      navigate(createPageUrl("CodeEditor"));
    } catch (error) {
      console.error("Error saving contract:", error);
    }
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 md:mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-300 bg-clip-text text-transparent mb-2">
            AI Smart Contract Assistant
          </h1>
          <p className="text-slate-400 text-base md:text-lg">
            Generate, analyze, and optimize smart contracts with AI-powered assistance
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          {/* Chat Interface */}
          <div className="lg:col-span-2 space-y-6">
            {/* Website Analysis Section */}
            <Card className="bg-slate-900/30 border-slate-700/50 backdrop-blur-xl border-cyan-500/20 hover:border-cyan-500/30 transition-all shadow-lg">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-3 flex-wrap">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-base md:text-lg">Website Blockchain Analysis</span>
                  <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                    New Feature
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    Enter any website URL to analyze blockchain opportunities
                  </label>
                  <div className="flex gap-3">
                    <Input
                      placeholder="https://example.com or just example.com"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      className="bg-slate-800/50 border-slate-600 text-slate-200 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500"
                      onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeWebsite()}
                    />
                    <Button 
                      onClick={() => handleAnalyzeWebsite()}
                      disabled={isAnalyzing || !websiteUrl.trim()}
                      className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 shadow-lg hover:shadow-cyan-500/20 transition-all"
                    >
                      {isAnalyzing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Globe className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Website Analysis Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {websiteAnalysisPrompts.map((prompt, index) => (
                    <Button
                      key={prompt.title}
                      variant="outline"
                      size="sm"
                      onClick={() => websiteUrl.trim() && handleAnalyzeWebsite(prompt.title.toLowerCase().includes('tokenization') ? 'tokenization' : prompt.title.toLowerCase().includes('defi') ? 'defi' : 'general')}
                      disabled={!websiteUrl.trim() || isAnalyzing}
                      className={`border-slate-600 text-slate-300 hover:bg-gradient-to-r hover:${prompt.color} hover:text-white hover:border-transparent transition-all duration-300 h-auto py-3`}
                    >
                      <prompt.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="text-xs">{prompt.title}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {contractPrompts.map((prompt, index) => (
                <motion.div
                  key={prompt.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <Card 
                    className="bg-slate-900/50 border-slate-700/50 hover:border-slate-600 transition-all duration-300 cursor-pointer group backdrop-blur-xl shadow-lg hover:shadow-xl h-full"
                    onClick={() => handleQuickPrompt(prompt.prompt)}
                  >
                    <CardContent className="p-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${prompt.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                        <prompt.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-slate-200 mb-2 text-sm md:text-base">{prompt.title}</h3>
                      <p className="text-xs md:text-sm text-slate-400 line-clamp-2">{prompt.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Chat Messages */}
            <Card className="bg-slate-900/30 border-slate-700/50 backdrop-blur-xl shadow-lg">
              <CardHeader className="border-b border-slate-700/50">
                <CardTitle className="flex items-center gap-3 text-slate-200 flex-wrap">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-base md:text-lg">AI Assistant Chat</span>
                  <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/10">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse mr-2" />
                    Online
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-96 overflow-y-auto p-4 md:p-6 space-y-4">
                  <AnimatePresence>
                    {messages.map((message, index) => (
                      <ChatMessage key={index} message={message} />
                    ))}
                  </AnimatePresence>
                  {(isLoading || isAnalyzing) && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-slate-400 p-4 bg-slate-800/30 rounded-lg"
                    >
                      <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                      <span>{isAnalyzing ? "Analyzing website..." : "AI is thinking..."}</span>
                    </motion.div>
                  )}
                </div>
                <div className="border-t border-slate-700/50 p-4">
                  <div className="flex gap-3">
                    <Input
                      placeholder="Ask me to generate a smart contract or analyze a website..."
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="bg-slate-800/50 border-slate-600 text-slate-200 placeholder:text-slate-500 focus:ring-2 focus:ring-purple-500"
                    />
                    <Button 
                      onClick={handleSendMessage}
                      disabled={isLoading || !inputMessage.trim()}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-purple-500/20 transition-all"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contract Preview & Save */}
          <div className="space-y-6">
            {generatedContract && (
              <ContractPreview 
                contract={generatedContract}
                contractDetails={contractDetails}
                setContractDetails={setContractDetails}
                onSave={handleSaveContract}
              />
            )}

            <TemplateSelector onSelect={handleQuickPrompt} />
          </div>
        </div>
      </div>
    </div>
  );
}

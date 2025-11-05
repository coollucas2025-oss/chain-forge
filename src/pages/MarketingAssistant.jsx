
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
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { 
  Megaphone, 
  Loader2, 
  Wand2, 
  TrendingUp, 
  Users, 
  Heart,
  MessageCircle,
  Share2,
  Copy,
  Brain,
  Sparkles,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  Facebook,
  Globe
} from "lucide-react";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function MarketingAssistant() {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [campaignGoals, setCampaignGoals] = useState({
    objective: "awareness",
    targetAudience: "",
    budget: "free",
    timeline: "1-month",
    platforms: ["twitter", "reddit"]
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCampaign, setGeneratedCampaign] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const platforms = [
    { id: "twitter", name: "Twitter/X", icon: Twitter, color: "from-blue-400 to-blue-600", audience: "Crypto enthusiasts, developers" },
    { id: "reddit", name: "Reddit", icon: MessageCircle, color: "from-orange-400 to-red-600", audience: "Tech communities, DeFi users" },
    { id: "linkedin", name: "LinkedIn", icon: Linkedin, color: "from-blue-600 to-blue-800", audience: "Professionals, investors" },
    { id: "instagram", name: "Instagram", icon: Instagram, color: "from-pink-400 to-purple-600", audience: "Visual content, younger demographics" },
    { id: "youtube", name: "YouTube", icon: Youtube, color: "from-red-500 to-red-700", audience: "Educational content seekers" },
    { id: "facebook", name: "Facebook", icon: Facebook, color: "from-blue-500 to-blue-700", audience: "Broad demographic reach" },
    { id: "medium", name: "Medium", icon: Globe, color: "from-green-500 to-green-700", audience: "Technical writers, thought leaders" },
    { id: "discord", name: "Discord", icon: Users, color: "from-indigo-500 to-purple-600", audience: "Gaming, crypto communities" }
  ];

  const marketingTemplates = [
    {
      id: "token-launch",
      title: "Token Launch Campaign",
      description: "Complete marketing strategy for new token launch",
      icon: TrendingUp,
      color: "from-green-500 to-emerald-500"
    },
    {
      id: "community-building",
      title: "Community Building",
      description: "Strategies to grow and engage your community",
      icon: Users,
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: "defi-protocol",
      title: "DeFi Protocol Marketing",
      description: "Marketing for DeFi platforms and protocols",
      icon: TrendingUp,
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "nft-collection",
      title: "NFT Collection Promotion",
      description: "Launch and promote your NFT collection",
      icon: Heart,
      color: "from-orange-500 to-red-500"
    },
    {
      id: "dao-governance",
      title: "DAO & Governance",
      description: "Marketing for decentralized organizations",
      icon: MessageCircle,
      color: "from-indigo-500 to-purple-500"
    },
    {
      id: "viral-campaign",
      title: "Viral Social Campaign",
      description: "Create buzz with viral marketing tactics",
      icon: Share2,
      color: "from-yellow-500 to-orange-500"
    }
  ];

  useEffect(() => {
    const fetchContracts = async () => {
      const allContracts = await SmartContract.list("-created_date");
      setContracts(allContracts);
    };
    fetchContracts();
  }, []);

  const handleGenerateCampaign = async () => {
    if (!selectedContractId) return;
    
    setIsLoading(true);
    setGeneratedCampaign("");
    
    const selectedContract = contracts.find(c => c.id === selectedContractId);
    const selectedPlatforms = platforms.filter(p => campaignGoals.platforms.includes(p.id));
    
    const prompt = `
You are a world-class digital marketing strategist and Web3 marketing expert with deep experience in cryptocurrency marketing, community building, and viral campaigns. Your expertise spans traditional marketing and cutting-edge blockchain marketing tactics.

**Project Details:**
- **Contract Name:** ${selectedContract.name}
- **Contract Type:** ${selectedContract.contract_type}
- **Description:** ${selectedContract.description || "Custom smart contract"}

**Campaign Goals:**
- **Primary Objective:** ${campaignGoals.objective}
- **Target Audience:** ${campaignGoals.targetAudience || "General crypto community"}
- **Budget:** ${campaignGoals.budget}
- **Timeline:** ${campaignGoals.timeline}
- **Platforms:** ${selectedPlatforms.map(p => p.name).join(", ")}

**Your Task:**
Create a comprehensive, actionable marketing campaign with specific tactics, content examples, and growth strategies. Use Markdown formatting for clear structure:

### 1. Campaign Strategy Overview
- Core messaging and value proposition
- Target audience analysis and personas
- Competitive positioning and differentiation
- Success metrics and KPIs

### 2. Platform-Specific Tactics
For each selected platform, provide:
- **Content Strategy:** What types of content perform best
- **Posting Schedule:** Optimal timing and frequency
- **Engagement Tactics:** How to build community interaction
- **Growth Hacks:** Platform-specific strategies for viral growth

### 3. Content Calendar & Examples
- **Week 1-4 Content Plan:** Detailed posting schedule
- **Sample Posts:** 5+ ready-to-use social media posts with hashtags
- **Visual Content Ideas:** Infographics, memes, videos concepts
- **Community Engagement:** AMA questions, polls, contests

### 4. Free Growth Strategies
- **Organic Reach Tactics:** No-budget methods to gain visibility
- **Partnership Opportunities:** Cross-promotion and collaborations
- **Community Building:** Discord, Telegram, Reddit strategies
- **Influencer Outreach:** Micro-influencer engagement tactics

### 5. Viral Campaign Ideas
- **Trending Topic Integration:** How to ride current trends
- **Meme Marketing:** Crypto-specific meme strategies
- **Challenge Campaigns:** Interactive user-generated content
- **Giveaway Strategies:** Token airdrops and contest mechanics

### 6. Crisis Management & Community Guidelines
- **Common Issues:** How to handle FUD, technical problems, criticism
- **Response Templates:** Pre-written responses for various scenarios
- **Community Moderation:** Guidelines for managing discussions
- **Transparency Practices:** Building trust through open communication

### 7. Analytics & Optimization
- **Tracking Methods:** Free tools for monitoring campaign performance
- **Key Metrics:** What to measure and how often
- **A/B Testing:** Content variations to test
- **Iteration Strategy:** How to improve based on data

Make this immediately actionable with specific examples, ready-to-use content, and clear step-by-step instructions. Focus on free and low-cost strategies that deliver maximum impact.
    `;
    
    try {
      const response = await InvokeLLM({ 
        prompt,
        add_context_from_internet: true 
      });
      setGeneratedCampaign(response);
    } catch (error) {
      console.error("Error generating campaign:", error);
      setGeneratedCampaign("Sorry, there was an error generating the marketing campaign. Please try again with more specific details about your target audience and goals.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTemplate = async (templateId) => {
    if (!selectedContractId) return;
    
    setSelectedTemplate(templateId);
    setIsLoading(true);
    setGeneratedCampaign("");
    
    const selectedContract = contracts.find(c => c.id === selectedContractId);
    const template = marketingTemplates.find(t => t.id === templateId);
    
    const prompt = `
You are a world-class digital marketing strategist specializing in Web3 and cryptocurrency marketing. Create a comprehensive marketing campaign using the "${template.title}" template.

**Project Context:**
- **Contract:** ${selectedContract.name} (${selectedContract.contract_type})
- **Template:** ${template.title}
- **Focus:** ${template.description}

**Your Task:**
Create a detailed, actionable marketing campaign specifically tailored to this template. Include:

### 1. Campaign Strategy
Explain how this template applies to the specific contract type and goals.

### 2. Platform-Specific Content
- **Twitter/X Strategy:** Tweet examples, hashtag recommendations, engagement tactics
- **Reddit Strategy:** Community targeting, post formats, discussion starters
- **Discord/Telegram:** Community building, engagement activities
- **Content Marketing:** Blog posts, articles, educational content

### 3. Timeline & Execution
- **Pre-Launch Phase:** Building anticipation and community
- **Launch Phase:** Maximum visibility and engagement
- **Post-Launch Phase:** Sustaining momentum and growth

### 4. Content Examples
Provide 10+ ready-to-use social media posts, complete with:
- Platform-optimized formatting
- Relevant hashtags and mentions
- Call-to-action strategies
- Visual content suggestions

### 5. Free Growth Tactics
- **Organic reach strategies**
- **Community partnership opportunities**
- **Influencer outreach templates**
- **Viral content ideas**

### 6. Metrics & Success Indicators
- **Key performance indicators**
- **Tracking methods using free tools**
- **Optimization strategies**

Make this immediately implementable with specific, actionable tactics and ready-to-use content.
    `;
    
    try {
      const response = await InvokeLLM({ 
        prompt,
        add_context_from_internet: true 
      });
      setGeneratedCampaign(response);
    } catch (error) {
      console.error("Error generating template campaign:", error);
      setGeneratedCampaign("Sorry, an error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 via-purple-300 to-indigo-300 bg-clip-text text-transparent mb-2">
            AI Marketing Assistant
          </h1>
          <p className="text-slate-400 text-lg">
            Generate viral marketing campaigns and grow your Web3 project on social media
          </p>
        </motion.div>

        <Alert className="mb-8 border-pink-500/30 bg-pink-500/10 text-pink-300">
          <Megaphone className="h-4 w-4 text-pink-400" />
          <AlertTitle>Viral Marketing Made Simple</AlertTitle>
          <AlertDescription>
            Our AI creates platform-specific content, viral campaign strategies, and community building tactics to maximize your project's reach on free platforms.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="custom" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-800 border-slate-700">
            <TabsTrigger value="custom" className="data-[state=active]:bg-slate-700">
              <Brain className="w-4 h-4 mr-2" />
              Custom Campaign
            </TabsTrigger>
            <TabsTrigger value="templates" className="data-[state=active]:bg-slate-700">
              <Sparkles className="w-4 h-4 mr-2" />
              Marketing Templates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="custom" className="mt-6">
            <div className="grid lg:grid-cols-3 gap-8 items-start">
              {/* Configuration */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Wand2 className="w-5 h-5 text-pink-400" />
                      Campaign Setup
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        1. Select Your Project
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
                        2. Campaign Objective
                      </label>
                      <Select 
                        value={campaignGoals.objective} 
                        onValueChange={(value) => setCampaignGoals(prev => ({ ...prev, objective: value }))}
                      >
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          <SelectItem value="awareness">Brand Awareness</SelectItem>
                          <SelectItem value="community">Community Building</SelectItem>
                          <SelectItem value="launch">Product Launch</SelectItem>
                          <SelectItem value="engagement">User Engagement</SelectItem>
                          <SelectItem value="viral">Viral Growth</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        3. Target Audience
                      </label>
                      <Input 
                        placeholder="e.g., DeFi users, NFT collectors, crypto beginners"
                        value={campaignGoals.targetAudience}
                        onChange={(e) => setCampaignGoals(prev => ({ ...prev, targetAudience: e.target.value }))}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          4. Budget
                        </label>
                        <Select 
                          value={campaignGoals.budget} 
                          onValueChange={(value) => setCampaignGoals(prev => ({ ...prev, budget: value }))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-600">
                            <SelectItem value="free">Free Only</SelectItem>
                            <SelectItem value="minimal">Under $500</SelectItem>
                            <SelectItem value="moderate">$500-2000</SelectItem>
                            <SelectItem value="substantial">$2000+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          5. Timeline
                        </label>
                        <Select 
                          value={campaignGoals.timeline} 
                          onValueChange={(value) => setCampaignGoals(prev => ({ ...prev, timeline: value }))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-600">
                            <SelectItem value="1-week">1 Week</SelectItem>
                            <SelectItem value="1-month">1 Month</SelectItem>
                            <SelectItem value="3-months">3 Months</SelectItem>
                            <SelectItem value="6-months">6 Months</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        6. Select Platforms
                      </label>
                      <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                        {platforms.map((platform) => (
                          <div key={platform.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={platform.id}
                              checked={campaignGoals.platforms.includes(platform.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setCampaignGoals(prev => ({
                                    ...prev, 
                                    platforms: [...prev.platforms, platform.id]
                                  }));
                                } else {
                                  setCampaignGoals(prev => ({
                                    ...prev, 
                                    platforms: prev.platforms.filter(p => p !== platform.id)
                                  }));
                                }
                              }}
                              className="rounded border-slate-600 bg-slate-800 text-pink-400 focus:ring-pink-400"
                            />
                            <label htmlFor={platform.id} className="text-sm text-slate-300 cursor-pointer">
                              {platform.name}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button 
                      onClick={handleGenerateCampaign} 
                      disabled={isLoading || !selectedContractId}
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                    >
                      {isLoading ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Campaign...</>
                      ) : (
                        <><Wand2 className="w-4 h-4 mr-2" /> Generate Marketing Campaign</>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Platform Guide */}
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 text-sm">Platform Audiences</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {platforms.slice(0, 4).map((platform) => (
                      <div key={platform.id} className="flex items-start gap-2">
                        <div className={`w-6 h-6 rounded bg-gradient-to-r ${platform.color} flex items-center justify-center`}>
                          <platform.icon className="w-3 h-3 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-300 text-sm">{platform.name}</p>
                          <p className="text-xs text-slate-400">{platform.audience}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Result */}
              <div className="lg:col-span-2">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl min-h-[500px]">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-pink-400" />
                        Your Marketing Campaign
                      </CardTitle>
                      {generatedCampaign && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(generatedCampaign)}
                          className="border-slate-600 text-slate-400 hover:text-slate-200"
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy All
                        </Button>
                      )}
                    </div>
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
                          <Loader2 className="w-16 h-16 mb-4 animate-spin text-pink-400" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Creating your viral campaign...</h3>
                          <p>Analyzing trends and generating platform-specific content</p>
                        </motion.div>
                      )}
                      {!isLoading && !generatedCampaign && (
                        <motion.div 
                          key="placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <Megaphone className="w-20 h-20 mb-4 text-slate-600" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Your marketing campaign will appear here</h3>
                          <p>Configure your campaign settings and let AI create viral content strategies</p>
                        </motion.div>
                      )}
                      {!isLoading && generatedCampaign && (
                        <motion.div
                          key="campaign"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="prose prose-invert prose-headings:text-pink-300 prose-a:text-purple-400 prose-strong:text-slate-100 prose-code:text-green-400 max-w-none"
                        >
                          <ReactMarkdown>{generatedCampaign}</ReactMarkdown>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="templates" className="mt-6">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Template Selection */}
              <div className="lg:col-span-1">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      Select Project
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
                  {marketingTemplates.map((template, index) => (
                    <motion.div
                      key={template.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card 
                        className={`bg-slate-900/50 border-slate-700 hover:border-slate-600 transition-all duration-300 cursor-pointer ${
                          selectedTemplate === template.id ? 'border-pink-500 bg-pink-500/10' : ''
                        }`}
                        onClick={() => handleSelectTemplate(template.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${template.color} flex items-center justify-center`}>
                              <template.icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-slate-200 mb-1">{template.title}</h3>
                              <p className="text-sm text-slate-400">{template.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Template Result */}
              <div className="lg:col-span-2">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl min-h-[600px]">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <Wand2 className="w-5 h-5 text-purple-400" />
                        Marketing Template
                      </CardTitle>
                      {generatedCampaign && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(generatedCampaign)}
                          className="border-slate-600 text-slate-400 hover:text-slate-200"
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Campaign
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <AnimatePresence mode="wait">
                      {isLoading && (
                        <motion.div 
                          key="template-loader"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <div className="relative">
                            <Sparkles className="w-16 h-16 mb-4 text-purple-400" />
                            <Loader2 className="w-6 h-6 absolute top-5 left-5 animate-spin text-pink-400" />
                          </div>
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Customizing template...</h3>
                          <p>Creating personalized marketing strategy</p>
                        </motion.div>
                      )}
                      {!isLoading && !generatedCampaign && (
                        <motion.div 
                          key="template-placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center text-slate-400 text-center py-16"
                        >
                          <TrendingUp className="w-20 h-20 mb-4 text-slate-600" />
                          <h3 className="text-xl font-semibold text-slate-300 mb-2">Select a marketing template</h3>
                          <p>Choose from proven campaign strategies and get instant results</p>
                        </motion.div>
                      )}
                      {!isLoading && generatedCampaign && (
                        <motion.div
                          key="template-result"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="prose prose-invert prose-headings:text-purple-300 prose-a:text-pink-400 prose-strong:text-slate-100 prose-code:text-green-400 max-w-none"
                        >
                          <ReactMarkdown>{generatedCampaign}</ReactMarkdown>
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

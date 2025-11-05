
import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, User, Copy, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
        isUser 
          ? "bg-gradient-to-r from-blue-500 to-cyan-500" 
          : message.websiteAnalysis
          ? "bg-gradient-to-r from-cyan-500 to-blue-500"
          : "bg-gradient-to-r from-purple-500 to-pink-500"
      }`}>
        {isUser ? (
          <User className="w-5 h-5 text-white" />
        ) : message.websiteAnalysis ? (
          <Globe className="w-5 h-5 text-white" />
        ) : (
          <Brain className="w-5 h-5 text-white" />
        )}
      </div>
      
      <div className={`flex-1 max-w-4xl ${isUser ? "text-right" : ""}`}>
        <Card className={`p-4 ${
          isUser 
            ? "bg-blue-900/30 border-blue-700/50" 
            : message.websiteAnalysis
            ? "bg-cyan-900/30 border-cyan-700/50"
            : "bg-slate-800/50 border-slate-600"
        }`}>
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <div className={`font-medium mb-2 flex items-center gap-2 ${
                isUser 
                  ? "text-blue-300" 
                  : message.websiteAnalysis 
                  ? "text-cyan-300" 
                  : "text-purple-300"
              }`}>
                {isUser ? "You" : "AI Assistant"}
                {message.websiteAnalysis && (
                  <Badge variant="outline" className="border-cyan-500/20 text-cyan-400 text-xs">
                    Website Analysis
                  </Badge>
                )}
              </div>
              
              {message.analyzedUrl && (
                <div className="mb-3 p-2 bg-slate-800/50 rounded border border-cyan-500/20">
                  <p className="text-xs text-cyan-400 mb-1">Analyzed Website:</p>
                  <a 
                    href={message.analyzedUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-cyan-300 hover:text-cyan-100 underline"
                  >
                    {message.analyzedUrl}
                  </a>
                </div>
              )}
              
              <div className="text-slate-200 whitespace-pre-wrap">
                {/* Format code blocks if they exist */}
                {message.content.includes("```") ? (
                  <div className="space-y-4">
                    {message.content.split("```").map((part, index) => (
                      <div key={index}>
                        {index % 2 === 0 ? (
                          <div className="prose prose-invert prose-headings:text-cyan-300 prose-a:text-cyan-400 max-w-none">
                            <ReactMarkdown>{part}</ReactMarkdown>
                          </div>
                        ) : (
                          <div className="relative">
                            <pre className="bg-slate-900 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700">
                              <code className="text-green-400">{part}</code>
                            </pre>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="absolute top-2 right-2 text-slate-400 hover:text-slate-200"
                              onClick={() => copyToClipboard(part)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="prose prose-invert prose-headings:text-cyan-300 prose-a:text-cyan-400 max-w-none">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
            {!isUser && (
              <Button
                variant="ghost"
                size="sm"
                className="text-slate-400 hover:text-slate-200"
                onClick={() => copyToClipboard(message.content)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            )}
          </div>
          <div className="text-xs text-slate-400 mt-3">
            {format(message.timestamp, "HH:mm")}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

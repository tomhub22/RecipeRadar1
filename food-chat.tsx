import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Coffee, Send, Bot, User, Lightbulb, HelpCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  message: string;
  timestamp: Date;
}

export function FoodChatPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'bot',
      message: "Hello! I'm your AI food assistant. Ask me anything about cooking, nutrition, recipes, or food in general. I can help with meal planning, ingredient substitutions, cooking techniques, and much more!",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [contextId, setContextId] = useState<string | undefined>();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const chatMutation = useMutation({
    mutationFn: async ({ text, contextId }: { text: string; contextId?: string }) => {
      const response = await apiRequest("/api/food/chat", "POST", { text, contextId });
      return response.json();
    },
    onSuccess: (data, variables) => {
      // Add user message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'user',
        message: variables.text,
        timestamp: new Date()
      };

      // Add bot response
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: data.text || data.answer || "I'm sorry, I couldn't process that request.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMessage, botMessage]);
      
      // Update context ID for conversation continuity
      if (data.contextId) {
        setContextId(data.contextId);
      }

      setInputMessage('');
    },
    onError: (error) => {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'user',
        message: inputMessage,
        timestamp: new Date()
      };

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: "I'm sorry, I encountered an error. Please check your API key or try again later.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMessage, errorMessage]);
      setInputMessage('');

      toast({
        title: "Chat Error",
        description: "Unable to send message. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const quickAnswerMutation = useMutation({
    mutationFn: async (question: string) => {
      const response = await apiRequest(`/api/recipes/quick-answer?q=${encodeURIComponent(question)}`, "GET");
      return response.json();
    },
    onSuccess: (data, question) => {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'user',
        message: question,
        timestamp: new Date()
      };

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: data.answer || "I couldn't find a quick answer to that question.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMessage, botMessage]);
    },
  });

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      chatMutation.mutate({ text: inputMessage.trim(), contextId });
    }
  };

  const handleQuickQuestion = (question: string) => {
    quickAnswerMutation.mutate(question);
  };

  const quickQuestions = [
    "How do I substitute eggs in baking?",
    "What's the difference between baking soda and baking powder?",
    "How long should I cook pasta?",
    "What spices go well with chicken?",
    "How do I store fresh herbs?",
    "What's a good protein substitute for meat?",
  ];

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Food Chat Assistant</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Get instant answers about cooking, nutrition, and food from AI
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Coffee className="h-4 w-4" />
          <span>AI-Powered</span>
        </div>
      </div>

      <div className="flex flex-col h-full">
        {/* Chat Messages */}
        <Card className="flex-grow flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Bot className="h-5 w-5" />
              <span>Food Assistant Chat</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col">
            <ScrollArea className="flex-grow pr-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start space-x-3 ${
                      message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.type === 'user' 
                        ? 'bg-blue-100 dark:bg-blue-900/20' 
                        : 'bg-green-100 dark:bg-green-900/20'
                    }`}>
                      {message.type === 'user' ? (
                        <User className="h-4 w-4 text-blue-600" />
                      ) : (
                        <Bot className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                    <div className={`flex-grow ${message.type === 'user' ? 'text-right' : ''}`}>
                      <div className={`inline-block max-w-[80%] p-3 rounded-lg text-sm ${
                        message.type === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                      }`}>
                        {message.message}
                      </div>
                      <div className={`text-xs text-gray-500 mt-1 ${message.type === 'user' ? 'text-right' : ''}`}>
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
                
                {(chatMutation.isPending || quickAnswerMutation.isPending) && (
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                      <Bot className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg rounded-bl-none p-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Quick Questions */}
            {messages.length <= 1 && (
              <div className="py-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2 mb-3">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Quick Questions:</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {quickQuestions.map((question, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      className="justify-start text-left h-auto py-2 px-3 text-xs"
                      onClick={() => handleQuickQuestion(question)}
                      disabled={quickAnswerMutation.isPending}
                    >
                      <HelpCircle className="h-3 w-3 mr-2 flex-shrink-0" />
                      <span className="truncate">{question}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Message Input */}
            <div className="flex space-x-2 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Input
                placeholder="Ask me anything about food, cooking, or nutrition..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                disabled={chatMutation.isPending}
                className="flex-grow"
              />
              <Button
                onClick={handleSendMessage}
                disabled={chatMutation.isPending || !inputMessage.trim()}
                size="sm"
              >
                {chatMutation.isPending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
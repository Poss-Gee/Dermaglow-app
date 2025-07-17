
"use client";

import { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Bot, Loader2, Send, User, Trash2 } from "lucide-react";
import { chatWithExpert, ChatWithExpertInput } from "@/ai/flows/chat-expert";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageHeader } from "@/components/layout/page-header";
import { useChatHistory } from "@/hooks/use-chat-history";
import type { Message } from "@/hooks/use-chat-history";

export default function ChatPage() {
  const { messages, addMessage, clearHistory } = useChatHistory();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
            const viewport = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }, 100);
    }
  }, [messages]);


  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    addMessage(userMessage);
    
    setInput("");
    setLoading(true);

    try {
      const chatInput: ChatWithExpertInput = {
        messages: [...messages, userMessage],
      };
      const response = await chatWithExpert(chatInput);
      const modelMessage: Message = { role: "model", content: response };
      addMessage(modelMessage);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "There was an issue with the AI chat. Please try again.",
      });
      // Optional: remove the user's message on error if desired
    } finally {
      setLoading(false);
    }
  };
  
  const handleClearHistory = () => {
    clearHistory();
    toast({
        title: "Chat history cleared."
    })
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-5rem)]">
      <PageHeader title="AI Expert Chat" />
      <div className="flex-1 p-4 overflow-hidden">
        <Card className="flex-1 flex flex-col shadow-lg h-full">
            <CardContent className="flex-1 flex flex-col gap-4 p-4 overflow-y-auto">
              <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
                <div className="space-y-6">
                  {messages.length === 0 && (
                     <div className="text-center text-muted-foreground pt-12">
                        <Bot className="mx-auto h-12 w-12" />
                        <p className="mt-4">Ask me anything about your skin!</p>
                     </div>
                  )}
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex items-start gap-3 ${
                        message.role === "user" ? "justify-end" : ""
                      }`}
                    >
                      {message.role === "model" && (
                        <Avatar className="h-8 w-8">
                           <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={20}/></AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`rounded-lg px-4 py-2 max-w-[80%] ${
                          message.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                       {message.role === "user" && (
                         <Avatar className="h-8 w-8">
                           <AvatarFallback><User size={20}/></AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                  {loading && (
                     <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={20}/></AvatarFallback>
                        </Avatar>
                        <div className="rounded-lg px-4 py-3 bg-muted">
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                     </div>
                  )}
                </div>
              </ScrollArea>
              <div className="flex items-center gap-2 pt-4 border-t">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask for skincare advice..."
                  disabled={loading}
                  className="flex-1"
                />
                <Button onClick={handleSend} disabled={loading || !input.trim()}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    <span className="sr-only">Send</span>
                </Button>
                {messages.length > 0 && (
                  <Button onClick={handleClearHistory} variant="ghost" size="icon" disabled={loading}>
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                      <span className="sr-only">Clear History</span>
                  </Button>
                )}
              </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Bot, User, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

type ChatSession = {
  id: string;
  farmerName: string;
  timestamp: string;
  messages: ChatMessage[];
};

export default function ChatSupportPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
  const [isViewOpen, setViewOpen] = useState(false);

  useEffect(() => {
    try {
      const storedChats = JSON.parse(localStorage.getItem('agri-chat-history') || '[]');
      setSessions(storedChats.reverse()); // Show most recent first
    } catch (error) {
      console.error("Could not load chat history", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleViewSession = (session: ChatSession) => {
    setSelectedSession(session);
    setViewOpen(true);
  };

  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">AI Chat Support Reports</h1>
      <p className="text-muted-foreground">Review transcripts of farmer interactions with the AI assistant.</p>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5 mt-2" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-8 w-full" />
              </CardFooter>
            </Card>
          ))
        ) : sessions.length > 0 ? (
          sessions.map((session) => (
            <Card key={session.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{session.farmerName}</span>
                  <Badge variant="outline">{session.messages.length} messages</Badge>
                </CardTitle>
                <CardDescription>
                  {new Date(session.timestamp).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground italic line-clamp-3">
                  {session.messages.find(m => m.role === 'user')?.content || 'No user message found.'}
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => handleViewSession(session)}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  View Transcript
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-24 text-muted-foreground">
            <MessageSquare className="mx-auto h-12 w-12" />
            <p className="mt-4">No chat sessions have been recorded yet.</p>
          </div>
        )}
      </div>

      <Dialog open={isViewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chat Transcript with {selectedSession?.farmerName}</DialogTitle>
            <DialogDescription>
              {selectedSession && new Date(selectedSession.timestamp).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-96 pr-4">
            <div className="space-y-4">
              {selectedSession?.messages.map((message, index) => (
                <div key={index} className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  {message.role === 'model' && <Bot className="h-6 w-6 text-primary shrink-0" />}
                  <div className={cn('p-3 rounded-lg max-w-xs', message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === 'user' && <User className="h-6 w-6 text-muted-foreground shrink-0" />}
                </div>
              ))}
            </div>
          </ScrollArea>
           <DialogClose asChild>
            <Button type="button" variant="outline">Close</Button>
           </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

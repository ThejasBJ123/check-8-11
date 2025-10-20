'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Search, MoreHorizontal, UserPlus, Eye, EyeOff, Trash2, Edit, User as UserIcon, Undo } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

type Agent = {
  id: string;
  name:string;
  email: string;
  password?: string;
  status: 'active' | 'removed';
  usageData: { name: string; 'Login Frequency': number; 'Usage Time (hrs)': number }[];
};

const initialAgents: Omit<Agent, 'usageData'>[] = [
  { id: 'agent@gmail.com', name: 'Rajesh', email: 'agent@gmail.com', password: '123456', status: 'active' },
];

const getWeekNumber = (d: Date): number => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};


export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const { toast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const loadAgents = () => {
    try {
      const storedAgents = JSON.parse(localStorage.getItem('agri-agents') || JSON.stringify(initialAgents));
      const loginHistory = JSON.parse(localStorage.getItem('agri-login-history') || '{}');
      const now = new Date();
      const currentWeek = getWeekNumber(now);
      const currentYear = now.getFullYear();
      
      const formattedAgents = storedAgents.map((agent: any) => {
        const agentLoginHistory = loginHistory[agent.email] || [];
        const weeklyLogins = [0, 0, 0, 0];

        agentLoginHistory.forEach((loginTimestamp: string) => {
            const loginDate = new Date(loginTimestamp);
            const loginWeek = getWeekNumber(loginDate);
            const loginYear = loginDate.getFullYear();
            
            if (loginYear === currentYear) {
                const weekDiff = currentWeek - loginWeek;
                if (weekDiff >= 0 && weekDiff < 4) {
                    weeklyLogins[3 - weekDiff]++;
                }
            }
        });
        
        const usageData = [
          { name: 'Week 1', 'Login Frequency': weeklyLogins[0], 'Usage Time (hrs)': Math.floor(Math.random() * 8) + 1 },
          { name: 'Week 2', 'Login Frequency': weeklyLogins[1], 'Usage Time (hrs)': Math.floor(Math.random() * 8) + 1 },
          { name: 'Week 3', 'Login Frequency': weeklyLogins[2], 'Usage Time (hrs)': Math.floor(Math.random() * 8) + 1 },
          { name: 'Week 4', 'Login Frequency': weeklyLogins[3], 'Usage Time (hrs)': Math.floor(Math.random() * 8) + 1 },
        ];

        return { ...agent, id: agent.email, usageData, status: agent.status || 'active' };
      });
      
      setAgents(formattedAgents);
    } catch (error) {
      console.error("Could not load agents from local storage", error);
      setAgents([]); // fallback to empty
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadAgents();
  }, []);

  const handleAddAgent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const password = formData.get('password') as string;
    
    if (password.length < 6) {
        toast({ title: "Creation Error", description: "Password must be at least 6 characters long.", variant: "destructive" });
        return;
    }

    const newAgent: Omit<Agent, 'usageData'> = {
      id: formData.get('email') as string,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      password: password,
      status: 'active',
    };
    
    try {
      const currentAgents = JSON.parse(localStorage.getItem('agri-agents') || '[]');
      const updatedAgents = [...currentAgents, newAgent];
      localStorage.setItem('agri-agents', JSON.stringify(updatedAgents));
      toast({
        title: 'Agent Created',
        description: `Account for ${newAgent.name} has been successfully created.`,
      });
      loadAgents();
      setAddOpen(false);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        toast({
          title: 'Creation Failed',
          description: errorMessage,
          variant: 'destructive',
        });
    }
  };

  const handleUpdateAgent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedAgent) return;

    const formData = new FormData(e.currentTarget);
    const updatedData = {
        name: formData.get('name') as string,
    };

    try {
        let allAgents = JSON.parse(localStorage.getItem('agri-agents') || '[]');
        allAgents = allAgents.map((f: any) =>
            f.email === selectedAgent.email ? { ...f, ...updatedData } : f
        );
        localStorage.setItem('agri-agents', JSON.stringify(allAgents));
        toast({ title: 'Agent Updated', description: `${updatedData.name}'s profile has been updated.` });
        loadAgents();
        setEditOpen(false);
        setSelectedAgent(null);
    } catch (error) {
        toast({ title: 'Update Failed', description: 'Could not update agent details.', variant: 'destructive' });
    }
  };
  
  const handleRestoreAgent = (agentToRestore: Agent) => {
    try {
      let allAgents = JSON.parse(localStorage.getItem('agri-agents') || '[]');
      allAgents = allAgents.map((f: any) =>
        f.email === agentToRestore.email ? { ...f, status: 'active' } : f
      );
      localStorage.setItem('agri-agents', JSON.stringify(allAgents));
      toast({ title: 'Agent Restored', description: `${agentToRestore.name}'s account is now active.` });
      loadAgents();
    } catch (error) {
      toast({ title: 'Restore Failed', description: 'Could not restore the agent.', variant: 'destructive' });
    }
  };

  const handleConfirmDelete = () => {
    if (!selectedAgent) return;

    try {
        let allAgents = JSON.parse(localStorage.getItem('agri-agents') || '[]');
        allAgents = allAgents.map((f: any) => 
            f.email === selectedAgent.email ? { ...f, status: 'removed' } : f
        );
        localStorage.setItem('agri-agents', JSON.stringify(allAgents));

        toast({ title: 'Agent Removed', description: `${selectedAgent.name}'s account has been marked as removed.`, variant: 'destructive' });
        loadAgents();
        setDeleteOpen(false);
        setSelectedAgent(null);
    } catch (error) {
         toast({ title: 'Deletion Failed', description: 'Could not remove the agent.', variant: 'destructive' });
    }
  };

  const openDeleteDialog = (agent: Agent) => {
    setSelectedAgent(agent);
    setDeleteOpen(true);
  };
  
  const openEditDialog = (agent: Agent) => {
    setSelectedAgent(agent);
    setEditOpen(true);
  };

  const { activeAgents, removedAgents } = useMemo(() => {
    const filtered = agents.filter(agent => 
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        agent.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return {
        activeAgents: filtered.filter(f => f.status === 'active'),
        removedAgents: filtered.filter(f => f.status === 'removed'),
    };
  }, [agents, searchTerm]);

  const convertToCSV = (data: Agent[]) => {
    const headers = ['Agent ID', 'Name', 'Email', 'Status'];
    const rows = data.map(agent => 
      [agent.id, `"${agent.name}"`, agent.email, agent.status].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  };

  const handleDownload = () => {
    const csvContent = convertToCSV([...activeAgents, ...removedAgents]);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "agents_data.csv");
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Download Started', description: 'Agent data is being downloaded.' });
    } else {
       toast({ title: 'Download Failed', description: 'Your browser does not support this feature.', variant: 'destructive' });
    }
  };
  
  const togglePasswordVisibility = (agentId: string) => {
    setVisiblePasswords(prev => ({ ...prev, [agentId]: !prev[agentId] }));
  };
  
  const AgentCard = ({ agent }: { agent: Agent }) => (
    <Card className={`flex flex-col ${agent.status === 'removed' ? 'opacity-60 bg-muted/30' : ''}`}>
       <CardHeader>
           <div className="flex justify-between items-start">
               <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                       <AvatarImage src={`https://picsum.photos/seed/${agent.name}/100/100`} />
                       <AvatarFallback>{agent.name.charAt(0)}</AvatarFallback>
                   </Avatar>
                   <div>
                       <CardTitle>{agent.name}</CardTitle>
                       <CardDescription>{agent.email}</CardDescription>
                   </div>
               </div>
                <DropdownMenu>
                   <DropdownMenuTrigger asChild>
                       <Button variant="ghost" size="icon">
                       <MoreHorizontal className="h-4 w-4" />
                       </Button>
                   </DropdownMenuTrigger>
                   <DropdownMenuContent align="end">
                       {agent.status === 'active' && (
                        <>
                          <DropdownMenuItem onClick={() => openEditDialog(agent)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => openDeleteDialog(agent)} className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" /> Remove Account
                          </DropdownMenuItem>
                        </>
                       )}
                       {agent.status === 'removed' && (
                           <DropdownMenuItem onClick={() => handleRestoreAgent(agent)}>
                               <Undo className="mr-2 h-4 w-4" /> Restore Account
                           </DropdownMenuItem>
                       )}
                   </DropdownMenuContent>
               </DropdownMenu>
           </div>
       </CardHeader>
       <CardContent className="flex-grow space-y-4">
           <div>
               <Label>Assigned Farmers</Label>
               <p className="text-sm">0</p>
           </div>
           <div>
               <Label>Password</Label>
                <div className="flex items-center gap-2">
                  <Input
                       type={visiblePasswords[agent.id] ? 'text' : 'password'}
                       value={agent.password}
                       readOnly
                       className="border-none p-0 h-auto bg-transparent"
                   />
                   <Button variant="ghost" size="icon" onClick={() => togglePasswordVisibility(agent.id)}>
                       {visiblePasswords[agent.id] ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                   </Button>
               </div>
           </div>
           <div>
               <Label>Activity (Last 4 Weeks)</Label>
               <div className="h-40 w-full mt-2">
                   <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={agent.usageData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                           <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                           <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                           <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[0, 'dataMax + 2']}/>
                           <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}/>
                           <Legend wrapperStyle={{fontSize: "12px"}}/>
                           <Bar dataKey="Login Frequency" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                           <Bar dataKey="Usage Time (hrs)" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                       </BarChart>
                   </ResponsiveContainer>
               </div>
           </div>
       </CardContent>
    </Card>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Agents Management</h1>
          <p className="text-muted-foreground">Create and manage agent accounts.</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAddOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Add New Agent
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Agent Account</DialogTitle>
                <DialogDescription>Enter the details below to create a new login for an agent.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddAgent}>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required minLength={6} />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit">Create Agent</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download Data
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or ID..." 
            className="pl-8 w-full max-w-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
            Array.from({ length: 1 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-80 w-full" /></CardContent></Card>
            ))
        ) : activeAgents.length > 0 ? (
          activeAgents.map((agent) => <AgentCard key={agent.id} agent={agent} />)
        ) : (
            !loading && agents.length > 0 && <div className="col-span-full text-center h-24 py-10">No active agents match your search.</div>
        )}
      </div>

      {loading && activeAgents.length === 0 && removedAgents.length === 0 && (
         <div className="col-span-full text-center h-24 py-10">No agents found.</div>
      )}

      {removedAgents.length > 0 && (
        <div className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">Removed Accounts</h2>
            <p className="text-muted-foreground">These accounts are inactive and can be restored.</p>
            <Separator className="my-4" />
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {removedAgents.map((agent) => <AgentCard key={agent.id} agent={agent} />)}
            </div>
        </div>
      )}
      
      {/* Edit Agent Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Agent: {selectedAgent?.name}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateAgent}>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">Name</Label>
                            <Input id="edit-name" name="name" defaultValue={selectedAgent?.name} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-email">Email</Label>
                            <Input id="edit-email" name="email" type="email" defaultValue={selectedAgent?.email} disabled />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit">Save Changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteOpen} onOpenChange={setDeleteOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Are you sure?</DialogTitle>
                    <DialogDescription>
                        This action will mark the account for {selectedAgent?.name} as removed. They will not be able to log in but their data will be preserved.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button variant="destructive" onClick={handleConfirmDelete}>Remove Account</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar, FileText, Plus, Users } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Staff, Client } from "@shared/schema";

export function CompleteWorkflowOverview() {
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [newClientInitials, setNewClientInitials] = useState("");
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffInitials, setNewStaffInitials] = useState("");
  const [showStaffDialog, setShowStaffDialog] = useState(false);
  const [showClientDialog, setShowClientDialog] = useState(false);
  const { toast } = useToast();

  // State för alla funktioner
  const [dayStatus, setDayStatus] = useState<{[key: string]: string}>({});
  const [monthStatus, setMonthStatus] = useState<{[key: string]: string}>({});
  const [comments, setComments] = useState<{[key: string]: string}>({});

  // Fetch data
  const { data: staff = [] } = useQuery<Staff[]>({
    queryKey: ["/api/staff"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients/all"],
  });

  // Mutations
  const createStaffMutation = useMutation({
    mutationFn: async (data: { name: string; initials: string }) => {
      const response = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          initials: data.initials,
        }),
      });
      if (!response.ok) throw new Error("Kunde inte skapa personal");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      toast({ title: "Personal skapad", description: "Ny personal har lagts till." });
      setNewStaffName("");
      setNewStaffInitials("");
      setShowStaffDialog(false);
    }
  });

  const createClientMutation = useMutation({
    mutationFn: async (data: { initials: string; staffId: string }) => {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Kunde inte skapa klient");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients/all"] });
      toast({ title: "Klient skapad", description: "Ny klient har lagts till." });
      setNewClientInitials("");
      setShowClientDialog(false);
    }
  });

  // Save data mutations
  const saveWeeklyDocMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/weekly-documentation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Sparat", description: "Veckodokumentation sparad" });
    },
  });

  const saveMonthlyReportMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/monthly-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Sparat", description: "Månadsrapport sparad" });
    },
  });

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case "done": return "bg-green-500";
      case "reminded": return "bg-yellow-500";
      case "not_done": return "bg-red-500";
      default: return "bg-gray-300";
    }
  };

  const toggleDayStatusAndSave = (weekKey: string, day: string) => {
    const key = `${weekKey}-${day}`;
    const currentStatus = dayStatus[key] || "not_done";
    const nextStatus = currentStatus === "not_done" ? "reminded" : 
                      currentStatus === "reminded" ? "done" : "not_done";
    setDayStatus(prev => ({ ...prev, [key]: nextStatus }));
    
    // Save to database
    const [clientId, weekPart] = weekKey.split('-week');
    const weekNumber = parseInt(weekPart);
    
    saveWeeklyDocMutation.mutate({
      clientId,
      staffId: selectedStaff,
      year: 2024,
      week: weekNumber,
      [`${day.toLowerCase()}Documented`]: nextStatus === "done",
      documentation: `${day}: ${nextStatus}`,
      comments: comments[`week-${clientId}-${weekNumber}`] || ""
    });
  };

  const toggleMonthStatusAndSave = (monthKey: string) => {
    const currentStatus = monthStatus[monthKey] || "not_submitted";
    const nextStatus = currentStatus === "not_submitted" ? "late" : 
                      currentStatus === "late" ? "submitted" : "not_submitted";
    setMonthStatus(prev => ({ ...prev, [monthKey]: nextStatus }));

    const monthNumber = parseInt(monthKey.replace('month-', ''));
    saveMonthlyReportMutation.mutate({
      staffId: selectedStaff,
      year: 2024,
      month: monthNumber,
      status: nextStatus,
      comment: comments[monthKey] || ""
    });
  };

  const updateComment = (key: string, comment: string) => {
    setComments(prev => ({ ...prev, [key]: comment }));
  };

  // Data arrays
  const weeks = Array.from({ length: 20 }, (_, i) => i + 33);
  const months = [
    { value: 8, label: "Augusti" },
    { value: 9, label: "September" },
    { value: 10, label: "Oktober" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];
  const dayButtons = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'];

  // Filtrera klienter baserat på vald personal
  const filteredClients = selectedStaff 
    ? clients.filter(client => client.staffId === selectedStaff)
    : clients;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ungdoms-800">Komplett Vårdflöde</h3>
        
        {/* Personal Selection */}
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Välj Personal:</label>
            <Select value={selectedStaff} onValueChange={setSelectedStaff}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Välj personal..." />
              </SelectTrigger>
              <SelectContent>
                {staff.map((staffMember) => (
                  <SelectItem key={staffMember.id} value={staffMember.id}>
                    {staffMember.name} ({staffMember.initials})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {!selectedStaff && (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">Välj först en personal för att se deras klienter och vårdflöde.</p>
        </div>
      )}

      {selectedStaff && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-medium text-ungdoms-700">
              Klienter för {staff.find(s => s.id === selectedStaff)?.name} ({filteredClients.length} st)
            </h4>
            <div className="flex gap-2">
              <Dialog open={showStaffDialog} onOpenChange={setShowStaffDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Users className="h-4 w-4 mr-2" />
                    Personal
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Hantera Personal</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-medium">Lägg till ny personal</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Namn..."
                          value={newStaffName}
                          onChange={(e) => setNewStaffName(e.target.value)}
                        />
                        <Input
                          placeholder="Initialer..."
                          value={newStaffInitials}
                          onChange={(e) => setNewStaffInitials(e.target.value)}
                        />
                      </div>
                      <Button 
                        onClick={() => createStaffMutation.mutate({ name: newStaffName, initials: newStaffInitials })}
                        disabled={!newStaffName || !newStaffInitials || createStaffMutation.isPending}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Skapa Personal
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showClientDialog} onOpenChange={setShowClientDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-ungdoms-600 hover:bg-ungdoms-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Klient
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Lägg till Klient</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="Klientinitialer..."
                      value={newClientInitials}
                      onChange={(e) => setNewClientInitials(e.target.value)}
                    />
                    <Button 
                      onClick={() => createClientMutation.mutate({ 
                        initials: newClientInitials, 
                        staffId: selectedStaff 
                      })}
                      disabled={!newClientInitials || createClientMutation.isPending}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Skapa Klient
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Client Selection */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Välj Klient:</label>
            <Select value={selectedClient} onValueChange={setSelectedClient}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Välj klient..." />
              </SelectTrigger>
              <SelectContent>
                {filteredClients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.initials}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedClient && (
            <Tabs defaultValue="weekly" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="weekly">Veckodokumentation</TabsTrigger>
                <TabsTrigger value="monthly">Månadsrapporter</TabsTrigger>
                <TabsTrigger value="careplan">Vårdplan</TabsTrigger>
                <TabsTrigger value="implementation">Genomförandeplan</TabsTrigger>
                <TabsTrigger value="vimsa">Vimsa Tid</TabsTrigger>
              </TabsList>

              {/* Veckodokumentation */}
              <TabsContent value="weekly">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Veckodokumentation (Vecka 33-52)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {weeks.map((week) => (
                        <Card key={week} className="border-ungdoms-200">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-base">Vecka {week}</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              <div className="grid grid-cols-7 gap-2">
                                {dayButtons.map((day) => {
                                  const dayKey = `${selectedClient}-week${week}-${day}`;
                                  const status = dayStatus[dayKey] || "not_done";
                                  return (
                                    <div key={day} className="text-center">
                                      <div className="text-xs font-medium mb-1">{day}</div>
                                      <Button
                                        size="sm"
                                        className={`w-full h-8 ${getStatusColor(status)} hover:opacity-80`}
                                        onClick={() => toggleDayStatusAndSave(`${selectedClient}-week${week}`, day)}
                                      >
                                        <div className="w-2 h-2 rounded-full bg-white"></div>
                                      </Button>
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="flex items-center gap-1">
                                  <div className="w-3 h-3 rounded bg-green-500"></div>
                                  Gjord
                                </span>
                                <span className="flex items-center gap-1">
                                  <div className="w-3 h-3 rounded bg-yellow-500"></div>
                                  Påmind
                                </span>
                                <span className="flex items-center gap-1">
                                  <div className="w-3 h-3 rounded bg-red-500"></div>
                                  Ej gjord
                                </span>
                              </div>
                              <Textarea
                                placeholder="Kommentarer för vecka..."
                                rows={2}
                                className="text-sm"
                                value={comments[`week-${selectedClient}-${week}`] || ""}
                                onChange={(e) => updateComment(`week-${selectedClient}-${week}`, e.target.value)}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Månadsrapporter */}
              <TabsContent value="monthly">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Månadsrapporter (Augusti-December)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {months.map((month) => (
                        <Card key={month.value} className="border-ungdoms-200">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-base">{month.label} 2024</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => toggleMonthStatusAndSave(`month-${month.value}`)}
                                  className={
                                    monthStatus[`month-${month.value}`] === "submitted" ? "bg-green-600 hover:bg-green-700" :
                                    monthStatus[`month-${month.value}`] === "late" ? "bg-yellow-600 hover:bg-yellow-700" :
                                    "bg-red-600 hover:bg-red-700"
                                  }
                                >
                                  {monthStatus[`month-${month.value}`] === "submitted" ? "Inlämnad" :
                                   monthStatus[`month-${month.value}`] === "late" ? "Sent" : "Ej inlämnad"}
                                </Button>
                              </div>
                              <Textarea
                                placeholder="Kommentarer för månadsrapport..."
                                rows={2}
                                className="text-sm"
                                value={comments[`month-${month.value}`] || ""}
                                onChange={(e) => updateComment(`month-${month.value}`, e.target.value)}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Vårdplan Tab Content */}
              <TabsContent value="careplan">
                <Card>
                  <CardHeader>
                    <CardTitle>Vårdplan Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">Vårdplan funktionalitet kommer snart...</p>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Genomförandeplan Tab Content */}
              <TabsContent value="implementation">
                <Card>
                  <CardHeader>
                    <CardTitle>Genomförandeplan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">Genomförandeplan funktionalitet kommer snart...</p>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Vimsa Tid Tab Content */}
              <TabsContent value="vimsa">
                <Card>
                  <CardHeader>
                    <CardTitle>Vimsa Tid</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">Vimsa Tid funktionalitet kommer snart...</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      )}
    </div>
  );
}

export default CompleteWorkflowOverview;
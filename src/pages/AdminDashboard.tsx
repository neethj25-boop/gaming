import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { 
  Gamepad2, Monitor, Wrench, Calendar, LogOut, Plus, Pencil, Trash2, 
  Check, X, Clock, Users, Settings, Home, RefreshCw
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface GamingPC {
  id: string;
  pc_number: number;
  name: string;
  specs: string | null;
  status: string;
}

interface Booking {
  id: string;
  customer_name: string;
  phone: string;
  pc_id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  gaming_pcs?: { pc_number: number; name: string };
}

interface BuildRequest {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  budget: string;
  cpu_preference: string | null;
  gpu_preference: string | null;
  ram_storage: string | null;
  notes: string | null;
  status: string;
  created_at: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [pcs, setPCs] = useState<GamingPC[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [buildRequests, setBuildRequests] = useState<BuildRequest[]>([]);
  const [editingPC, setEditingPC] = useState<GamingPC | null>(null);
  const [newPC, setNewPC] = useState({ pc_number: "", name: "", specs: "", status: "available" });
  const [showAddPC, setShowAddPC] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/admin");
      return;
    }

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      await supabase.auth.signOut();
      navigate("/admin");
    }
  };

  const fetchData = async () => {
    setLoading(true);
    
    const [pcsRes, bookingsRes, requestsRes] = await Promise.all([
      supabase.from("gaming_pcs").select("*").order("pc_number"),
      supabase.from("bookings").select("*, gaming_pcs(pc_number, name)").order("booking_date", { ascending: false }),
      supabase.from("pc_build_requests").select("*").order("created_at", { ascending: false }),
    ]);

    if (pcsRes.data) setPCs(pcsRes.data);
    if (bookingsRes.data) setBookings(bookingsRes.data);
    if (requestsRes.data) setBuildRequests(requestsRes.data);
    
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  const handleAddPC = async () => {
    const { error } = await supabase.from("gaming_pcs").insert({
      pc_number: parseInt(newPC.pc_number),
      name: newPC.name,
      specs: newPC.specs || null,
      status: newPC.status,
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "PC Added", description: `PC #${newPC.pc_number} has been added.` });
      setNewPC({ pc_number: "", name: "", specs: "", status: "available" });
      setShowAddPC(false);
      fetchData();
    }
  };

  const handleUpdatePC = async () => {
    if (!editingPC) return;

    const { error } = await supabase
      .from("gaming_pcs")
      .update({
        pc_number: editingPC.pc_number,
        name: editingPC.name,
        specs: editingPC.specs,
        status: editingPC.status,
      })
      .eq("id", editingPC.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "PC Updated", description: `PC #${editingPC.pc_number} has been updated.` });
      setEditingPC(null);
      fetchData();
    }
  };

  const handleDeletePC = async (id: string) => {
    const { error } = await supabase.from("gaming_pcs").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "PC Deleted", description: "The PC has been removed." });
      fetchData();
    }
  };

  const updateBookingStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Booking Updated", description: `Status changed to ${status}.` });
      fetchData();
    }
  };

  const updateBuildRequestStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("pc_build_requests").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Request Updated", description: `Status changed to ${status}.` });
      fetchData();
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      approved: "default",
      cancelled: "destructive",
      completed: "outline",
      in_progress: "default",
      available: "default",
      occupied: "destructive",
      maintenance: "secondary",
    };
    return variants[status] || "secondary";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">CyberZone Management</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <Home className="w-4 h-4" />
                  View Site
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={fetchData} className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
              <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Monitor, label: "Total PCs", value: pcs.length, color: "primary" },
            { icon: Users, label: "Bookings", value: bookings.filter(b => b.status === "pending").length, color: "accent" },
            { icon: Wrench, label: "Build Requests", value: buildRequests.filter(r => r.status === "pending").length, color: "primary" },
            { icon: Check, label: "Available PCs", value: pcs.filter(p => p.status === "available").length, color: "success" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    stat.color === "primary" ? "bg-primary/10 border border-primary/20" :
                    stat.color === "accent" ? "bg-accent/10 border border-accent/20" :
                    "bg-[hsl(142,76%,46%)]/10 border border-[hsl(142,76%,46%)]/20"
                  }`}>
                    <stat.icon className={`w-6 h-6 ${
                      stat.color === "primary" ? "text-primary" :
                      stat.color === "accent" ? "text-accent" :
                      "text-[hsl(142,76%,46%)]"
                    }`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pcs" className="space-y-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="pcs" className="gap-2">
              <Monitor className="w-4 h-4" />
              Gaming PCs
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-2">
              <Calendar className="w-4 h-4" />
              Bookings
            </TabsTrigger>
            <TabsTrigger value="builds" className="gap-2">
              <Wrench className="w-4 h-4" />
              Build Requests
            </TabsTrigger>
          </TabsList>

          {/* Gaming PCs Tab */}
          <TabsContent value="pcs">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Gaming PCs</CardTitle>
                <Dialog open={showAddPC} onOpenChange={setShowAddPC}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Add PC
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border">
                    <DialogHeader>
                      <DialogTitle>Add New PC</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>PC Number</Label>
                          <Input
                            type="number"
                            value={newPC.pc_number}
                            onChange={(e) => setNewPC({ ...newPC, pc_number: e.target.value })}
                            className="bg-secondary border-border"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input
                            value={newPC.name}
                            onChange={(e) => setNewPC({ ...newPC, name: e.target.value })}
                            className="bg-secondary border-border"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Specs</Label>
                        <Input
                          value={newPC.specs}
                          onChange={(e) => setNewPC({ ...newPC, specs: e.target.value })}
                          placeholder="RTX 4080 | i9-13900K | 32GB DDR5"
                          className="bg-secondary border-border"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={newPC.status} onValueChange={(v) => setNewPC({ ...newPC, status: v })}>
                          <SelectTrigger className="bg-secondary border-border">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-popover border-border">
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="occupied">Occupied</SelectItem>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleAddPC} className="w-full">Add PC</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>PC #</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Specs</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pcs.map((pc) => (
                      <TableRow key={pc.id}>
                        <TableCell className="font-medium">{pc.pc_number}</TableCell>
                        <TableCell>{pc.name}</TableCell>
                        <TableCell className="max-w-xs truncate text-muted-foreground">{pc.specs}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(pc.status)}>{pc.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => setEditingPC(pc)}>
                                  <Pencil className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-card border-border">
                                <DialogHeader>
                                  <DialogTitle>Edit PC #{pc.pc_number}</DialogTitle>
                                </DialogHeader>
                                {editingPC && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                        <Label>PC Number</Label>
                                        <Input
                                          type="number"
                                          value={editingPC.pc_number}
                                          onChange={(e) => setEditingPC({ ...editingPC, pc_number: parseInt(e.target.value) })}
                                          className="bg-secondary border-border"
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>Name</Label>
                                        <Input
                                          value={editingPC.name}
                                          onChange={(e) => setEditingPC({ ...editingPC, name: e.target.value })}
                                          className="bg-secondary border-border"
                                        />
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Label>Specs</Label>
                                      <Input
                                        value={editingPC.specs || ""}
                                        onChange={(e) => setEditingPC({ ...editingPC, specs: e.target.value })}
                                        className="bg-secondary border-border"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>Status</Label>
                                      <Select value={editingPC.status} onValueChange={(v) => setEditingPC({ ...editingPC, status: v })}>
                                        <SelectTrigger className="bg-secondary border-border">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-popover border-border">
                                          <SelectItem value="available">Available</SelectItem>
                                          <SelectItem value="occupied">Occupied</SelectItem>
                                          <SelectItem value="maintenance">Maintenance</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <Button onClick={handleUpdatePC} className="w-full">Save Changes</Button>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Button variant="ghost" size="icon" onClick={() => handleDeletePC(pc.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>PC Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>PC</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">{booking.customer_name}</TableCell>
                        <TableCell>{booking.phone}</TableCell>
                        <TableCell>
                          {booking.gaming_pcs ? `PC #${booking.gaming_pcs.pc_number}` : "-"}
                        </TableCell>
                        <TableCell>{new Date(booking.booking_date).toLocaleDateString()}</TableCell>
                        <TableCell>{booking.booking_time}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(booking.status)}>{booking.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={booking.status}
                            onValueChange={(v) => updateBookingStatus(booking.id, v)}
                          >
                            <SelectTrigger className="w-32 bg-secondary border-border">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                    {bookings.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                          No bookings yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Build Requests Tab */}
          <TabsContent value="builds">
            <Card>
              <CardHeader>
                <CardTitle>Custom PC Build Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Preferences</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {buildRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.customer_name}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{req.phone}</p>
                            {req.email && <p className="text-muted-foreground">{req.email}</p>}
                          </div>
                        </TableCell>
                        <TableCell>{req.budget}</TableCell>
                        <TableCell className="max-w-xs">
                          <div className="flex flex-wrap gap-1">
                            {req.cpu_preference && (
                              <Badge variant="outline" className="text-xs">CPU: {req.cpu_preference}</Badge>
                            )}
                            {req.gpu_preference && (
                              <Badge variant="outline" className="text-xs">GPU: {req.gpu_preference}</Badge>
                            )}
                            {req.ram_storage && (
                              <Badge variant="outline" className="text-xs">{req.ram_storage}</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(req.status)}>{req.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={req.status}
                            onValueChange={(v) => updateBuildRequestStatus(req.id, v)}
                          >
                            <SelectTrigger className="w-32 bg-secondary border-border">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                    {buildRequests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No build requests yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;

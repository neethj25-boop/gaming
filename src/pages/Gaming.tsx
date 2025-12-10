import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Monitor, Cpu, HardDrive, Zap, Calendar, User, Phone, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface GamingPC {
  id: string;
  pc_number: number;
  name: string;
  specs: string | null;
  status: string;
}

const Gaming = () => {
  const [pcs, setPCs] = useState<GamingPC[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    pc_id: "",
    booking_date: "",
    booking_time: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchPCs();
  }, []);

  const fetchPCs = async () => {
    const { data, error } = await supabase
      .from("gaming_pcs")
      .select("*")
      .order("pc_number");

    if (error) {
      console.error("Error fetching PCs:", error);
    } else {
      setPCs(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const { error } = await supabase.from("bookings").insert({
      customer_name: formData.name,
      phone: formData.phone,
      pc_id: formData.pc_id,
      booking_date: formData.booking_date,
      booking_time: formData.booking_time,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to submit booking. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Booking Submitted!",
        description: "We'll confirm your booking shortly. Check your phone for updates.",
      });
      setFormData({
        name: "",
        phone: "",
        pc_id: "",
        booking_date: "",
        booking_time: "",
      });
    }
    setSubmitting(false);
  };

  const availablePCs = pcs.filter((pc) => pc.status === "available");

  const getStatusBadge = (status: string) => {
    const styles = {
      available: "status-available",
      occupied: "status-occupied",
      maintenance: "status-maintenance",
    };
    return styles[status as keyof typeof styles] || styles.available;
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="py-20 hero-gradient cyber-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-display text-4xl md:text-6xl font-bold text-foreground mb-4">
              Gaming <span className="text-primary text-glow">Stations</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose from our lineup of high-performance gaming PCs and book your session.
            </p>
          </motion.div>
        </div>
      </section>

      {/* PC Listings */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-foreground mb-8">
            Available PCs
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-card animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pcs.map((pc, index) => (
                <motion.div
                  key={pc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Card className={`h-full transition-all duration-300 ${
                    pc.status === "available" 
                      ? "hover:border-primary/50 hover:shadow-[0_0_20px_hsl(var(--primary)/0.2)]" 
                      : "opacity-60"
                  }`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <Monitor className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">PC #{pc.pc_number}</CardTitle>
                            <p className="text-sm text-muted-foreground">{pc.name}</p>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {pc.specs && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {pc.specs.split(" | ").map((spec, i) => (
                            <span
                              key={i}
                              className="text-xs px-2 py-1 rounded-md bg-secondary text-muted-foreground"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      )}
                      <span className={`inline-flex items-center gap-1.5 text-sm px-3 py-1 rounded-full border ${getStatusBadge(pc.status)}`}>
                        <span className={`w-2 h-2 rounded-full ${
                          pc.status === "available" ? "bg-[hsl(142,76%,46%)]" :
                          pc.status === "occupied" ? "bg-destructive" : "bg-[hsl(38,92%,50%)]"
                        }`} />
                        {pc.status.charAt(0).toUpperCase() + pc.status.slice(1)}
                      </span>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Booking Form */}
      <section className="py-16 bg-card border-y border-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-10">
              <h2 className="font-display text-3xl font-bold text-foreground mb-3">
                Book Your <span className="text-primary">Session</span>
              </h2>
              <p className="text-muted-foreground">
                Reserve your gaming PC in advance to guarantee availability.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    Your Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="bg-secondary border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    className="bg-secondary border-border"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pc" className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-primary" />
                  Select PC
                </Label>
                <Select
                  value={formData.pc_id}
                  onValueChange={(value) => setFormData({ ...formData, pc_id: value })}
                  required
                >
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue placeholder="Choose a gaming PC" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {availablePCs.map((pc) => (
                      <SelectItem key={pc.id} value={pc.id}>
                        PC #{pc.pc_number} - {pc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="date" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.booking_date}
                    onChange={(e) => setFormData({ ...formData, booking_date: e.target.value })}
                    required
                    min={new Date().toISOString().split("T")[0]}
                    className="bg-secondary border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time" className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    Time
                  </Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.booking_time}
                    onChange={(e) => setFormData({ ...formData, booking_time: e.target.value })}
                    required
                    className="bg-secondary border-border"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full gap-2"
                disabled={submitting || availablePCs.length === 0}
              >
                {submitting ? (
                  "Submitting..."
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Confirm Booking
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default Gaming;

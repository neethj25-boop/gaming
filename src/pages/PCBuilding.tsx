import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Wrench, Cpu, HardDrive, Zap, User, Phone, Mail, DollarSign, Send, Monitor, MemoryStick } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const sampleBuilds = [
  {
    name: "Starter Build",
    price: "$799",
    specs: ["AMD Ryzen 5 5600", "RTX 3060 12GB", "16GB DDR4", "512GB NVMe SSD"],
    description: "Perfect for 1080p gaming and everyday tasks.",
    tier: "entry",
  },
  {
    name: "Pro Gamer",
    price: "$1,499",
    specs: ["Intel i7-13700K", "RTX 4070 Ti", "32GB DDR5", "1TB NVMe SSD"],
    description: "Dominate at 1440p with high refresh rates.",
    tier: "mid",
  },
  {
    name: "Ultimate",
    price: "$2,999",
    specs: ["Intel i9-14900K", "RTX 4090", "64GB DDR5", "2TB NVMe SSD"],
    description: "No compromises. 4K gaming at max settings.",
    tier: "high",
  },
];

const PCBuilding = () => {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    budget: "",
    cpu_preference: "",
    gpu_preference: "",
    ram_storage: "",
    notes: "",
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const { error } = await supabase.from("pc_build_requests").insert({
      customer_name: formData.name,
      phone: formData.phone,
      email: formData.email || null,
      budget: formData.budget,
      cpu_preference: formData.cpu_preference || null,
      gpu_preference: formData.gpu_preference || null,
      ram_storage: formData.ram_storage || null,
      notes: formData.notes || null,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to submit request. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Request Submitted!",
        description: "Our team will contact you within 24 hours with a custom quote.",
      });
      setFormData({
        name: "",
        phone: "",
        email: "",
        budget: "",
        cpu_preference: "",
        gpu_preference: "",
        ram_storage: "",
        notes: "",
      });
    }
    setSubmitting(false);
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
              Custom <span className="text-primary text-glow">PC Building</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Let our experts build your dream machine with premium components and professional assembly.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sample Builds */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-foreground mb-3">
              Sample <span className="text-primary">Builds</span>
            </h2>
            <p className="text-muted-foreground">
              Get inspired by our popular configurations or request a fully custom build.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {sampleBuilds.map((build, index) => (
              <motion.div
                key={build.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className={`h-full relative overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)] ${
                  build.tier === "high" ? "gradient-border" : ""
                }`}>
                  {build.tier === "high" && (
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-accent/20 text-accent border border-accent/30">
                        Popular
                      </span>
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        build.tier === "entry" ? "bg-muted" :
                        build.tier === "mid" ? "bg-primary/10 border border-primary/20" :
                        "bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30"
                      }`}>
                        <Monitor className={`w-6 h-6 ${
                          build.tier === "entry" ? "text-muted-foreground" :
                          build.tier === "mid" ? "text-primary" : "text-primary"
                        }`} />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{build.name}</CardTitle>
                        <p className="text-2xl font-bold text-primary">{build.price}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{build.description}</p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {build.specs.map((spec, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          <span className="text-foreground">{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Request Form */}
      <section className="py-16 bg-card border-y border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-10">
              <h2 className="font-display text-3xl font-bold text-foreground mb-3">
                Request a <span className="text-primary">Custom Build</span>
              </h2>
              <p className="text-muted-foreground">
                Tell us about your dream PC and we'll create a personalized quote.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    Your Name *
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
                    Phone Number *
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    Email (Optional)
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-secondary border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget" className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-primary" />
                    Budget Range *
                  </Label>
                  <Select
                    value={formData.budget}
                    onValueChange={(value) => setFormData({ ...formData, budget: value })}
                    required
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Select your budget" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="under-800">Under $800</SelectItem>
                      <SelectItem value="800-1200">$800 - $1,200</SelectItem>
                      <SelectItem value="1200-2000">$1,200 - $2,000</SelectItem>
                      <SelectItem value="2000-3000">$2,000 - $3,000</SelectItem>
                      <SelectItem value="3000-plus">$3,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="cpu" className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-primary" />
                    CPU Preference
                  </Label>
                  <Select
                    value={formData.cpu_preference}
                    onValueChange={(value) => setFormData({ ...formData, cpu_preference: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="intel">Intel</SelectItem>
                      <SelectItem value="amd">AMD</SelectItem>
                      <SelectItem value="no-preference">No Preference</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gpu" className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    GPU Preference
                  </Label>
                  <Select
                    value={formData.gpu_preference}
                    onValueChange={(value) => setFormData({ ...formData, gpu_preference: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="nvidia">NVIDIA</SelectItem>
                      <SelectItem value="amd">AMD</SelectItem>
                      <SelectItem value="no-preference">No Preference</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ram" className="flex items-center gap-2">
                    <MemoryStick className="w-4 h-4 text-primary" />
                    RAM/Storage
                  </Label>
                  <Select
                    value={formData.ram_storage}
                    onValueChange={(value) => setFormData({ ...formData, ram_storage: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="16gb-512gb">16GB / 512GB</SelectItem>
                      <SelectItem value="32gb-1tb">32GB / 1TB</SelectItem>
                      <SelectItem value="64gb-2tb">64GB / 2TB</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-primary" />
                  Additional Notes
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Any specific requirements, use cases, or preferences..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={4}
                  className="bg-secondary border-border resize-none"
                />
              </div>

              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full gap-2"
                disabled={submitting}
              >
                {submitting ? (
                  "Submitting..."
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Build Request
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Wrench, title: "Expert Assembly", desc: "Professional cable management and thermal optimization." },
              { icon: Zap, title: "Premium Parts", desc: "Only top-tier components from trusted brands." },
              { icon: Monitor, title: "Full Warranty", desc: "Complete system coverage with dedicated support." },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PCBuilding;

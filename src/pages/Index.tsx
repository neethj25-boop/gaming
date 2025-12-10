import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Gamepad2, 
  Monitor, 
  Wrench, 
  Wifi, 
  Coffee, 
  Printer,
  Clock,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  Zap
} from "lucide-react";

const services = [
  {
    icon: Gamepad2,
    title: "Premium Gaming",
    description: "High-end gaming PCs with latest RTX graphics and high-refresh monitors.",
  },
  {
    icon: Monitor,
    title: "Browsing Stations",
    description: "Fast internet access for work, study, or casual browsing needs.",
  },
  {
    icon: Wrench,
    title: "Custom PC Builds",
    description: "We build your dream PC with premium components and expert assembly.",
  },
  {
    icon: Wifi,
    title: "High-Speed WiFi",
    description: "Gigabit fiber connection for lightning-fast downloads and streaming.",
  },
  {
    icon: Coffee,
    title: "Snacks & Drinks",
    description: "Stay fueled with energy drinks, snacks, and fresh coffee.",
  },
  {
    icon: Printer,
    title: "Print Services",
    description: "High-quality printing, scanning, and document services available.",
  },
];

const Index = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center hero-gradient cyber-grid overflow-hidden">
        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "-3s" }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-8">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary font-medium">Premium Gaming Experience</span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6">
              Your Ultimate
              <br />
              <span className="text-primary text-glow">Gaming Destination</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-10">
              Experience top-tier gaming rigs, blazing-fast internet, and professional PC building services all under one roof.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/gaming">
                <Button variant="hero" size="xl" className="gap-2">
                  <Gamepad2 className="w-5 h-5" />
                  Book a Gaming PC
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/pc-building">
                <Button variant="heroOutline" size="xl" className="gap-2">
                  <Wrench className="w-5 h-5" />
                  Build Your PC
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Our <span className="text-primary">Services</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need for gaming, productivity, and tech services in one place.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.15)]"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-[0_0_20px_hsl(var(--primary)/0.4)] transition-all duration-300">
                  <service.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                  {service.title}
                </h3>
                <p className="text-muted-foreground">
                  {service.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="py-24 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
            {/* Operating Hours */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground">Operating Hours</h3>
              </div>
              <div className="space-y-4 p-6 rounded-2xl bg-secondary/50 border border-border">
                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <span className="text-foreground font-medium">Monday - Friday</span>
                  <span className="text-primary font-semibold">10:00 AM - 12:00 AM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground font-medium">Saturday - Sunday</span>
                  <span className="text-primary font-semibold">9:00 AM - 2:00 AM</span>
                </div>
              </div>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground">Contact & Location</h3>
              </div>
              <div className="space-y-4 p-6 rounded-2xl bg-secondary/50 border border-border">
                <div className="flex items-center gap-4">
                  <MapPin className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-foreground">123 Gaming Street, Tech City, TC 12345</span>
                </div>
                <div className="flex items-center gap-4">
                  <Phone className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-foreground">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center gap-4">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-foreground">info@cyberzone.cafe</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-12 rounded-3xl gradient-border"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to Level Up?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Book your gaming session or start building your dream PC today. 
              Experience the difference at CyberZone.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/gaming">
                <Button variant="glow" size="lg" className="gap-2">
                  <Gamepad2 className="w-5 h-5" />
                  Start Gaming
                </Button>
              </Link>
              <Link to="/pc-building">
                <Button variant="outline" size="lg" className="gap-2">
                  <Wrench className="w-5 h-5" />
                  Custom Build Quote
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;

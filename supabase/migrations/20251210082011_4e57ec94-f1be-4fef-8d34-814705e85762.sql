-- Create gaming PCs table
CREATE TABLE public.gaming_pcs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pc_number INTEGER NOT NULL UNIQUE,
  name TEXT NOT NULL,
  specs TEXT,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  pc_id UUID NOT NULL REFERENCES public.gaming_pcs(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create custom PC build requests table
CREATE TABLE public.pc_build_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  budget TEXT NOT NULL,
  cpu_preference TEXT,
  gpu_preference TEXT,
  ram_storage TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create site settings table for admin to edit
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table for admin access
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Enable RLS
ALTER TABLE public.gaming_pcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pc_build_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Gaming PCs: Public read, admin write
CREATE POLICY "Anyone can view gaming PCs" ON public.gaming_pcs FOR SELECT USING (true);
CREATE POLICY "Admins can manage gaming PCs" ON public.gaming_pcs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Bookings: Public insert, admin manage
CREATE POLICY "Anyone can create bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view their bookings" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Admins can manage bookings" ON public.bookings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- PC Build Requests: Public insert, admin manage
CREATE POLICY "Anyone can submit build requests" ON public.pc_build_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage build requests" ON public.pc_build_requests FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Site Settings: Public read, admin write
CREATE POLICY "Anyone can view site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage site settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- User roles: Only admins can manage
CREATE POLICY "Admins can view user roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR user_id = auth.uid());

-- Insert default site settings
INSERT INTO public.site_settings (key, value) VALUES
  ('cafe_name', 'CyberZone Internet Café'),
  ('tagline', 'Your Ultimate Gaming & Tech Destination'),
  ('phone', '+1 (555) 123-4567'),
  ('email', 'info@cyberzone.cafe'),
  ('address', '123 Gaming Street, Tech City, TC 12345'),
  ('hours_weekday', '10:00 AM - 12:00 AM'),
  ('hours_weekend', '9:00 AM - 2:00 AM');

-- Insert sample gaming PCs
INSERT INTO public.gaming_pcs (pc_number, name, specs, status) VALUES
  (1, 'Titan X1', 'RTX 4080 | i9-13900K | 32GB DDR5 | 1TB NVMe', 'available'),
  (2, 'Titan X2', 'RTX 4080 | i9-13900K | 32GB DDR5 | 1TB NVMe', 'available'),
  (3, 'Storm Pro', 'RTX 4070 Ti | i7-13700K | 32GB DDR5 | 512GB NVMe', 'available'),
  (4, 'Storm Pro', 'RTX 4070 Ti | i7-13700K | 32GB DDR5 | 512GB NVMe', 'occupied'),
  (5, 'Blaze GT', 'RTX 4060 Ti | i5-13600K | 16GB DDR5 | 512GB NVMe', 'available'),
  (6, 'Blaze GT', 'RTX 4060 Ti | i5-13600K | 16GB DDR5 | 512GB NVMe', 'available'),
  (7, 'Spark', 'RTX 3060 | i5-12400F | 16GB DDR4 | 256GB SSD', 'maintenance'),
  (8, 'Spark', 'RTX 3060 | i5-12400F | 16GB DDR4 | 256GB SSD', 'available');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER update_gaming_pcs_updated_at BEFORE UPDATE ON public.gaming_pcs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_pc_build_requests_updated_at BEFORE UPDATE ON public.pc_build_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
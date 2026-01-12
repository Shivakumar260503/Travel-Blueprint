-- Create Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'user' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Guides table
CREATE TYPE guide_category AS ENUM ('Hidden', 'Famous', 'Budget', 'Weekend');

CREATE TABLE guides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    destination TEXT NOT NULL,
    category guide_category NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    is_free BOOLEAN GENERATED ALWAYS AS (price = 0) STORED,
    pdf_url TEXT,
    cover_image TEXT,
    is_published BOOLEAN DEFAULT false,
    short_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Purchases table
CREATE TABLE purchases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) NOT NULL,
    guide_id UUID REFERENCES guides(id) NOT NULL,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, guide_id) -- Prevent duplicate purchases
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on guides update
CREATE TRIGGER set_timestamp
BEFORE UPDATE ON guides
FOR EACH ROW
EXECUTE PROCEDURE trigger_set_timestamp();

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Users
CREATE POLICY "Users can view their own data" ON users
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for Guides
CREATE POLICY "Anyone can view published guides" ON guides
FOR SELECT USING (is_published = true);

CREATE POLICY "Admin can create guides" ON guides
FOR INSERT WITH CHECK (
  (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Admin can update guides" ON guides
FOR UPDATE USING (
  (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Admin can delete guides" ON guides
FOR DELETE USING (
  (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
);

-- RLS Policies for Purchases
CREATE POLICY "Users can view their own purchases" ON purchases
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own purchases" ON purchases
FOR INSERT WITH CHECK (auth.uid() = user_id);


-- Function to handle new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create a user profile on new signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Set the admin user
-- The admin email should be set as an environment variable in the Next.js app
-- This is a one-time update to be run manually or in a seeding script
-- UPDATE users SET role = 'admin' WHERE email = 'YOUR_ADMIN_EMAIL';

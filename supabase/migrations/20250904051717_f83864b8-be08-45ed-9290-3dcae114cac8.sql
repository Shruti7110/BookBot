-- Enable RLS on user_database table
ALTER TABLE public.user_database ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their own data
CREATE POLICY "Users can view own profile" ON public.user_database
FOR SELECT
USING (user_id = auth.uid());

-- Create policy for users to insert their own data  
CREATE POLICY "Users can insert own profile" ON public.user_database
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Create policy for users to update their own data
CREATE POLICY "Users can update own profile" ON public.user_database
FOR UPDATE
USING (user_id = auth.uid());

-- Enable RLS on available_books table
ALTER TABLE public.available_books ENABLE ROW LEVEL SECURITY;

-- Create policy for everyone to view books (public data)
CREATE POLICY "Everyone can view books" ON public.available_books
FOR SELECT
USING (true);

-- Add price column to available_books if it doesn't exist with proper constraint
ALTER TABLE public.available_books 
ALTER COLUMN price SET DEFAULT 0,
ALTER COLUMN price SET NOT NULL;
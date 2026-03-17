import { createClient } from "@supabase/supabase-js";

// Load from environment variables with fallback for development
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://qsvuddnbvuuzpnwofnzy.supabase.co";

const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzdnVkZG5idnV1enBud29mbnp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4MDE2NzQsImV4cCI6MjA2NjM3NzY3NH0.pBJ-8EOHjiPnnYJHSsYXxu-QH3MEldM0egieWRGnM_o";

// Validate configuration
if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Supabase configuration missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env file."
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

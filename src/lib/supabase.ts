import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ikyobonkoydmhakfvsmn.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlreW9ib25rb3lkbWhha2Z2c21uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDA1MjU1MzgsImV4cCI6MjA1NjEwMTUzOH0.hKE1u5Pe5Zcykvxd3rcjKIrEmT4XAohit0db2Sm1E5E";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

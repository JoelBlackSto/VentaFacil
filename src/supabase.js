import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://snwprfvxobyyewyqbahq.supabase.co"; // Cambia esto
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNud3ByZnZ4b2J5eWV3eXFiYWhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcyMDkzNDAsImV4cCI6MjA3Mjc4NTM0MH0.RH-NtvpSuesyVnLfcE0osSu9Z3KeDH2WhwmOiiYT29o"; // Cambia esto

export const supabase = createClient(supabaseUrl, supabaseKey);

import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://qoqgiivrsbqtsawrgogj.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_clFIZFiBanvDQ0Xw9t_64w_X6OPl--d";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

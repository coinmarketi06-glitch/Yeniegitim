import { createClient } from "@/utils/supabase/client";

// Create a singleton instance for utilities and non-SSR client components
export const supabase = createClient();

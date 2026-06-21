// Backwards-compatible exports. New code should import the browser/server client directly.
export { createClient as createBrowserClient } from "@/lib/supabase/browser";
export { isDemoMode } from "@/lib/config";

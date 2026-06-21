import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  if (isDemoMode) {
    return { id: "demo-user", email: "demo@pathora.local", user_metadata: { full_name: "Pathora Demo" } };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "You need to sign in to do that." }, { status: 401 });
}

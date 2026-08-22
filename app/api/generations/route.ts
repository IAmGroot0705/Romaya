import { createClient } from "@/lib/supabase/server";
import { apiError, apiSuccess } from "@/lib/api-response";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError("Please sign in to view your history.", 401);
  }

  const { data, error } = await supabase
    .from("generations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    console.error("Failed to fetch generations:", error.message);
    return apiError("Could not load your history right now.", 500);
  }

  return apiSuccess({ generations: data });
}

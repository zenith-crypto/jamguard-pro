import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const tickSchema = z.object({
  id: z.string().uuid(),
  avg_speed: z.number().min(0).max(200),
  congestion_reduction: z.number().min(-100).max(100),
  co2_saved_today: z.number().min(0).max(1_000_000),
});

export const updateLiveMetrics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => tickSchema.parse(input))
  .handler(async ({ data, context }) => {
    // Verify the caller has the `admin` role using the RLS-bound client.
    const { data: roleRow, error: roleErr } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (roleErr) throw new Response("Role lookup failed", { status: 500 });
    if (!roleRow) throw new Response("Forbidden: admin role required", { status: 403 });

    const { error } = await supabaseAdmin
      .from("live_metrics")
      .update({
        avg_speed: data.avg_speed,
        congestion_reduction: data.congestion_reduction,
        co2_saved_today: data.co2_saved_today,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id);

    if (error) throw new Response(error.message, { status: 500 });
    return { ok: true };
  });

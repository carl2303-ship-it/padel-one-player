import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  isPlayerEligibleForCategory,
  type TournamentCategoryEligibility,
} from "../_shared/categoryEligibility.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (!token) throw new Error("Missing auth token");

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: authData } = await admin.auth.getUser(token);
    const userId = authData.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const { inviteId } = await req.json();
    if (!inviteId) throw new Error("Missing inviteId");

    const { data: invite, error: inviteError } = await admin
      .from("partner_match_invites")
      .select(`
        *,
        request:partner_match_requests(*),
        tournament:tournaments(id, name),
        category:tournament_categories(id, name, accepted_levels, min_level, max_level)
      `)
      .eq("id", inviteId)
      .maybeSingle();
    if (inviteError || !invite) throw new Error("Invite not found");

    const { data: inviteePa } = await admin
      .from("player_accounts")
      .select("user_id, name")
      .eq("id", invite.invitee_player_account_id)
      .maybeSingle();
    const inviteeOwnerId = inviteePa?.user_id as string | undefined;
    if (inviteeOwnerId !== userId && invite.invitee_user_id !== userId) {
      throw new Error("Forbidden");
    }
    if (invite.status !== "pending") throw new Error("Invite is not pending");
    if (new Date(invite.expires_at).getTime() < Date.now()) throw new Error("Invite expired");

    const requesterId = invite.requester_player_account_id;
    const inviteeId = invite.invitee_player_account_id;
    const tournamentId = invite.tournament_id;
    const categoryId = invite.category_id;

    const { data: existingPlayers } = await admin
      .from("players")
      .select("id, player_account_id")
      .eq("tournament_id", tournamentId)
      .in("player_account_id", [requesterId, inviteeId]);
    if ((existingPlayers || []).length > 0) throw new Error("One of players is already registered");

    const { data: requesterAccount } = await admin
      .from("player_accounts")
      .select("id, name, player_category, level")
      .eq("id", requesterId)
      .maybeSingle();
    const { data: inviteeAccount } = await admin
      .from("player_accounts")
      .select("id, name, player_category, level")
      .eq("id", inviteeId)
      .maybeSingle();
    if (!requesterAccount || !inviteeAccount) throw new Error("Player account not found");

    const catFromInvite = invite.category as
      | (TournamentCategoryEligibility & { id: string })
      | null;
    if (categoryId && catFromInvite?.name) {
      const eligibility: TournamentCategoryEligibility = {
        name: catFromInvite.name,
        accepted_levels: catFromInvite.accepted_levels ?? null,
        min_level: catFromInvite.min_level ?? null,
        max_level: catFromInvite.max_level ?? null,
      };
      if (
        !isPlayerEligibleForCategory(eligibility, {
          player_category: requesterAccount.player_category,
          level: requesterAccount.level,
        })
      ) {
        throw new Error("A categoria do torneio não corresponde ao perfil do parceiro que convidou");
      }
      if (
        !isPlayerEligibleForCategory(eligibility, {
          player_category: inviteeAccount.player_category,
          level: inviteeAccount.level,
        })
      ) {
        throw new Error("Não és elegível para esta categoria do torneio");
      }
    }

    const nowIso = new Date().toISOString();

    await admin
      .from("partner_match_invites")
      .update({ status: "accepted", accepted_at: nowIso, updated_at: nowIso })
      .eq("id", inviteId);

    await admin
      .from("partner_match_invites")
      .update({ status: "expired", updated_at: nowIso })
      .eq("request_id", invite.request_id)
      .eq("status", "pending")
      .neq("id", inviteId);

    await admin
      .from("partner_match_requests")
      .update({ status: "awaiting_confirmation", updated_at: nowIso })
      .eq("id", invite.request_id);

    const tournamentName = invite.tournament?.name || "torneio";
    const inviteeName = inviteeAccount.name || "Um jogador";

    // Push ao requester — appSource player (não "tour", senão não encontra subscriptions)
    const payload = {
      title: "Parceiro aceitou o convite",
      body: `${inviteeName} aceitou jogar contigo em ${tournamentName}. Confirma a inscrição na app.`,
      url: `/?screen=compete&tournament=${tournamentId}&partner_confirm=${inviteId}`,
      tag: `partner-awaiting-${invite.request_id}`,
    };

    for (const body of [
      { userId: invite.requester_user_id as string | null, payload, appSource: "player" },
      { playerAccountId: requesterId, payload, appSource: "player" },
    ]) {
      await fetch(`${supabaseUrl}/functions/v1/send-push-notification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceKey}`,
          apikey: anonKey || serviceKey,
        },
        body: JSON.stringify(body),
      }).catch(() => undefined);
    }

    return new Response(
      JSON.stringify({
        success: true,
        awaitingConfirmation: true,
        inviteeName: inviteeAccount.name,
        requesterName: requesterAccount.name,
        tournamentName,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: (error as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

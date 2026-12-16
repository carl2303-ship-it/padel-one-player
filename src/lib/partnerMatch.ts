import { supabase } from "./supabase";
import { isPlayerEligibleForCategory } from "./categoryEligibility";
import { getTranslations } from './translations'

const SUPABASE_URL = "https://rqiwnxcexsccguruiteq.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxaXdueGNleHNjY2d1cnVpdGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3Njc5MzcsImV4cCI6MjA3NTM0MzkzN30.Dl05zPQDtPVpmvn_Y-JokT3wDq0Oh9uF3op5xcHZpkY";

export type PartnerInvite = {
  id: string;
  tournament_id: string;
  category_id: string | null;
  created_at: string;
  expires_at: string;
  requester_player_account_id: string;
  requester_name?: string;
  requester_avatar_url?: string | null;
  requester_user_id?: string | null;
  tournament_name?: string;
  category_name?: string;
};

/** Resumo dos convites que o utilizador enviou (pedido em aberto neste torneio). */
export type PartnerMatchRequesterSummary = {
  requestId: string;
  status: string;
  invitationsTotal: number;
  pending: number;
  accepted: number;
  declined: number;
  expired: number;
  cancelled: number;
  /** Quando status = awaiting_confirmation */
  acceptedInviteId?: string | null;
  acceptedInviteeName?: string | null;
};

/** Pedidos que eu enviei (ainda abertos / à espera de confirmação). */
export type OutgoingPartnerItem = {
  requestId: string;
  status: string;
  tournament_id: string;
  tournament_name?: string;
  category_name?: string | null;
  created_at: string;
  invitationsTotal: number;
  pending: number;
  accepted: number;
  acceptedInviteId?: string | null;
  acceptedInviteeName?: string | null;
  acceptedInviteeUserId?: string | null;
  acceptedInviteeAvatarUrl?: string | null;
};

export type PartnerMatchInbox = {
  incoming: PartnerInvite[];
  outgoing: OutgoingPartnerItem[];
};

async function callFn<T = any>(name: string, payload: any): Promise<T> {
  async function getAccessToken(): Promise<string | null> {
    const { data: sessionData } = await supabase.auth.getSession();
    const current = sessionData.session?.access_token ?? null;
    if (current) return current;

    const { data: refreshed } = await supabase.auth.refreshSession();
    return refreshed.session?.access_token ?? null;
  }

  async function doFetch(token: string) {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify(payload),
    });
    const json = await resp.json().catch(() => ({}));
    return { resp, json };
  }

  const firstToken = await getAccessToken();
  if (!firstToken) throw new Error(getTranslations().libMsgs.invalidSession);

  let { resp, json } = await doFetch(firstToken);
  if (resp.status === 401 || resp.status === 403) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    const retryToken = refreshed.session?.access_token ?? null;
    if (!retryToken) throw new Error(getTranslations().libMsgs.invalidSession);
    ({ resp, json } = await doFetch(retryToken));
  }

  if (!resp.ok || json?.success === false) {
    throw new Error(json?.error || "Falha no pedido");
  }
  return json as T;
}

export async function requestPartnerMatch(params: {
  tournamentId: string;
  categoryId?: string | null;
  sidePreference: "right" | "left" | "both";
  targetMode: "any" | "following" | "direct";
  minLevel?: number;
  maxLevel?: number;
  inviteePhone?: string;
}) {
  return callFn("request-partner-match", params);
}

/**
 * Só abrir checkout Stripe alojado. Bloqueia Boost, store e qualquer URL que
 * não seja checkout.stripe.com — pay-at-club nunca devolve URL útil.
 */
export function sanitizePartnerCheckoutUrl(
  checkoutUrl: string | null | undefined,
  payAtClub?: boolean,
): string | null {
  if (payAtClub || !checkoutUrl) return null;
  try {
    const host = new URL(checkoutUrl).hostname.replace(/^www\./i, "").toLowerCase();
    if (host.includes("boostpadel") || host.includes("boospadel")) return null;
    if (host === "store.padel1.app" || host === "store.padel.app") return null;
    if (host === "checkout.stripe.com" || host.endsWith(".stripe.com")) return checkoutUrl;
    return null;
  } catch {
    return null;
  }
}

export async function acceptPartnerInvite(inviteId: string): Promise<{
  awaitingConfirmation?: boolean;
  inviteeName?: string;
  requesterName?: string;
  tournamentName?: string;
}> {
  // Aceitar nunca cria checkout — só marca awaiting_confirmation
  return callFn("accept-partner-invite", { inviteId });
}

export async function confirmPartnerMatch(inviteId: string): Promise<{
  checkoutUrl?: string | null;
  teamId?: string;
  payAtClub?: boolean;
}> {
  return callFn("confirm-partner-match", { inviteId });
}

export async function declinePartnerInvite(inviteId: string): Promise<void> {
  await callFn("decline-partner-invite", { inviteId });
}

export async function cancelPartnerRequest(requestId: string): Promise<void> {
  const { error: reqErr } = await supabase
    .from("partner_match_requests")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", requestId)
    .in("status", ["open", "awaiting_confirmation"]);

  if (reqErr) throw new Error(reqErr.message);

  await supabase
    .from("partner_match_invites")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("request_id", requestId)
    .in("status", ["pending", "accepted"]);
}

export async function fetchPendingPartnerInvites(playerAccountId: string): Promise<PartnerInvite[]> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id;
  if (!playerAccountId) return [];

  // Várias linhas em player_accounts podem ter o mesmo auth user_id (ou login por telefone vs convite a outro id).
  // Incluir todos os ids de conta deste utilizador para não "perder" convites.
  let inviteeAccountIds = [playerAccountId];
  if (userId) {
    const { data: accRows } = await supabase.from("player_accounts").select("id").eq("user_id", userId);
    const ids = (accRows ?? []).map((r: { id: string }) => r.id).filter(Boolean);
    inviteeAccountIds = [...new Set([...ids, playerAccountId])];
  }

  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("partner_match_invites")
    .select(`
      id,
      tournament_id,
      category_id,
      created_at,
      expires_at,
      requester_player_account_id,
      invitee_player_account_id,
      requester:player_accounts!partner_match_invites_requester_player_account_id_fkey(name, avatar_url, user_id),
      tournament:tournaments(name),
      category:tournament_categories(name, accepted_levels, min_level, max_level)
    `)
    .in("invitee_player_account_id", inviteeAccountIds)
    .eq("status", "pending")
    .gt("expires_at", nowIso)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  const inviteeIds = [...new Set((data as any[]).map((r) => r.invitee_player_account_id).filter(Boolean))];
  const { data: inviteeProfiles } = inviteeIds.length
    ? await supabase.from("player_accounts").select("id, player_category, level").in("id", inviteeIds)
    : { data: [] as { id: string; player_category: string | null; level: number | null }[] };
  const profileByAccountId = new Map((inviteeProfiles ?? []).map((p) => [p.id, p]));

  // Filter out invites for tournaments where invitee is already enrolled
  const tournamentIds = [...new Set((data as any[]).map((r) => r.tournament_id).filter(Boolean))];
  let enrolledTournamentIds = new Set<string>();
  if (tournamentIds.length > 0) {
    const { data: enrolledPlayers } = await supabase
      .from("players")
      .select("tournament_id")
      .in("player_account_id", inviteeAccountIds)
      .in("tournament_id", tournamentIds);
    const { data: enrolledTeams } = await supabase
      .from("teams")
      .select("tournament_id, player1_id, player2_id")
      .in("tournament_id", tournamentIds);

    if (enrolledPlayers) {
      for (const p of enrolledPlayers) enrolledTournamentIds.add(p.tournament_id);
    }
    if (enrolledTeams) {
      const { data: playerLinks } = await supabase
        .from("players")
        .select("id, player_account_id")
        .in("player_account_id", inviteeAccountIds);
      const myPlayerIds = new Set((playerLinks ?? []).map((p: any) => p.id));
      for (const tm of enrolledTeams as any[]) {
        if (myPlayerIds.has(tm.player1_id) || myPlayerIds.has(tm.player2_id)) {
          enrolledTournamentIds.add(tm.tournament_id);
        }
      }
    }
  }

  const eligibleRows = (data as any[]).filter((row) => {
    if (enrolledTournamentIds.has(row.tournament_id)) return false;
    const cat = row.category;
    if (!cat?.name) return true;
    const profile = profileByAccountId.get(row.invitee_player_account_id);
    return isPlayerEligibleForCategory(
      {
        name: cat.name,
        accepted_levels: cat.accepted_levels ?? null,
        min_level: cat.min_level ?? null,
        max_level: cat.max_level ?? null,
      },
      {
        player_category: profile?.player_category ?? null,
        level: profile?.level ?? null,
      },
    );
  });

  return eligibleRows.map((row: any) => ({
    id: row.id,
    tournament_id: row.tournament_id,
    category_id: row.category_id,
    created_at: row.created_at,
    expires_at: row.expires_at,
    requester_player_account_id: row.requester_player_account_id,
    requester_name: row.requester?.name,
    requester_avatar_url: row.requester?.avatar_url || null,
    requester_user_id: row.requester?.user_id || null,
    tournament_name: row.tournament?.name,
    category_name: row.category?.name,
  }));
}

/** Contas (player_accounts.id) ligadas ao auth actual + conta activa. */
async function resolveMyAccountIds(playerAccountId: string): Promise<{ userId: string | null; accountIds: string[] }> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id ?? null;
  let accountIds = playerAccountId ? [playerAccountId] : [];
  if (userId) {
    const { data: accRows } = await supabase.from("player_accounts").select("id").eq("user_id", userId);
    const ids = (accRows ?? []).map((r: { id: string }) => r.id).filter(Boolean);
    accountIds = [...new Set([...ids, ...accountIds])];
  }
  return { userId, accountIds };
}

/**
 * Pedidos de parceiro que eu enviei e ainda precisam de atenção
 * (open com convites, ou awaiting_confirmation para confirmar inscrição).
 */
export async function fetchOutgoingPartnerRequests(playerAccountId: string): Promise<OutgoingPartnerItem[]> {
  const { userId, accountIds } = await resolveMyAccountIds(playerAccountId);
  if (!userId && accountIds.length === 0) return [];

  let reqQuery = supabase
    .from("partner_match_requests")
    .select("id, status, tournament_id, category_id, created_at, requester_player_account_id")
    .in("status", ["open", "awaiting_confirmation"])
    .order("created_at", { ascending: false });

  if (userId) {
    reqQuery = reqQuery.eq("requester_user_id", userId);
  } else {
    reqQuery = reqQuery.in("requester_player_account_id", accountIds);
  }

  const { data: requests, error: reqErr } = await reqQuery;
  if (reqErr || !requests?.length) return [];

  const requestIds = requests.map((r: { id: string }) => r.id);
  const tournamentIds = [...new Set(requests.map((r: { tournament_id: string }) => r.tournament_id).filter(Boolean))];
  const categoryIds = [...new Set(requests.map((r: { category_id: string | null }) => r.category_id).filter(Boolean))] as string[];

  const [{ data: inviteRows }, { data: tournaments }, { data: categories }] = await Promise.all([
    supabase
      .from("partner_match_invites")
      .select("id, request_id, status, invitee_player_account_id")
      .in("request_id", requestIds),
    tournamentIds.length
      ? supabase.from("tournaments").select("id, name").in("id", tournamentIds)
      : Promise.resolve({ data: [] as { id: string; name: string }[] }),
    categoryIds.length
      ? supabase.from("tournament_categories").select("id, name").in("id", categoryIds)
      : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);

  const tourNameById = new Map((tournaments ?? []).map((t: { id: string; name: string }) => [t.id, t.name]));
  const catNameById = new Map((categories ?? []).map((c: { id: string; name: string }) => [c.id, c.name]));

  const invitesByRequest = new Map<string, { id: string; status: string; invitee_player_account_id: string }[]>();
  for (const row of inviteRows ?? []) {
    const r = row as { id: string; request_id: string; status: string; invitee_player_account_id: string };
    if (!invitesByRequest.has(r.request_id)) invitesByRequest.set(r.request_id, []);
    invitesByRequest.get(r.request_id)!.push(r);
  }

  const acceptedInviteeIds = new Set<string>();
  for (const rows of invitesByRequest.values()) {
    for (const inv of rows) {
      if (inv.status === "accepted") acceptedInviteeIds.add(inv.invitee_player_account_id);
    }
  }

  const { data: inviteeProfiles } = acceptedInviteeIds.size
    ? await supabase
        .from("player_accounts")
        .select("id, name, avatar_url, user_id")
        .in("id", [...acceptedInviteeIds])
    : { data: [] as { id: string; name: string | null; avatar_url: string | null; user_id: string | null }[] };
  const profileById = new Map((inviteeProfiles ?? []).map((p) => [p.id, p]));

  // Já inscrito neste torneio → não mostrar no inbox (já concluiu)
  let enrolledTournamentIds = new Set<string>();
  if (tournamentIds.length > 0 && accountIds.length > 0) {
    const { data: enrolledPlayers } = await supabase
      .from("players")
      .select("tournament_id")
      .in("player_account_id", accountIds)
      .in("tournament_id", tournamentIds);
    for (const p of enrolledPlayers ?? []) enrolledTournamentIds.add((p as { tournament_id: string }).tournament_id);
  }

  const out: OutgoingPartnerItem[] = [];
  for (const req of requests as {
    id: string;
    status: string;
    tournament_id: string;
    category_id: string | null;
    created_at: string;
  }[]) {
    if (enrolledTournamentIds.has(req.tournament_id)) continue;
    const rows = invitesByRequest.get(req.id) ?? [];
    let pending = 0;
    let accepted = 0;
    let acceptedInviteId: string | null = null;
    let acceptedInviteeAccountId: string | null = null;
    for (const inv of rows) {
      if (inv.status === "pending") pending++;
      if (inv.status === "accepted") {
        accepted++;
        acceptedInviteId = inv.id;
        acceptedInviteeAccountId = inv.invitee_player_account_id;
      }
    }
    // Pedido open sem ninguém a responder e sem convites — ainda útil mostrar
    if (req.status === "open" && pending === 0 && accepted === 0 && rows.length === 0) {
      // manter: utilizador pode querer cancelar / reenviar
    }
    const profile = acceptedInviteeAccountId ? profileById.get(acceptedInviteeAccountId) : null;
    out.push({
      requestId: req.id,
      status: req.status,
      tournament_id: req.tournament_id,
      tournament_name: tourNameById.get(req.tournament_id),
      category_name: req.category_id ? catNameById.get(req.category_id) ?? null : null,
      created_at: req.created_at,
      invitationsTotal: rows.length,
      pending,
      accepted,
      acceptedInviteId,
      acceptedInviteeName: profile?.name ?? null,
      acceptedInviteeUserId: profile?.user_id ?? null,
      acceptedInviteeAvatarUrl: profile?.avatar_url ?? null,
    });
  }

  // Aceites primeiro (acção necessária), depois abertos
  out.sort((a, b) => {
    const score = (x: OutgoingPartnerItem) =>
      x.status === "awaiting_confirmation" || x.accepted > 0 ? 0 : 1;
    const s = score(a) - score(b);
    if (s !== 0) return s;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return out;
}

/** Inbox completo: pedidos que me fizeram + pedidos que eu fiz. */
export async function fetchPartnerMatchInbox(playerAccountId: string): Promise<PartnerMatchInbox> {
  const [incoming, outgoing] = await Promise.all([
    fetchPendingPartnerInvites(playerAccountId),
    fetchOutgoingPartnerRequests(playerAccountId),
  ]);
  return { incoming, outgoing };
}

export async function fetchPartnerMatchRequesterSummary(tournamentId: string): Promise<PartnerMatchRequesterSummary | null> {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return null;

  const { data: req, error: reqErr } = await supabase
    .from("partner_match_requests")
    .select("id, status")
    .eq("tournament_id", tournamentId)
    .eq("requester_user_id", userId)
    .in("status", ["open", "awaiting_confirmation"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (reqErr || !req) return null;

  const { data: rows, error: invErr } = await supabase
    .from("partner_match_invites")
    .select("id, status, invitee_player_account_id")
    .eq("request_id", req.id);

  if (invErr || !rows?.length) {
    return {
      requestId: req.id,
      status: req.status,
      invitationsTotal: 0,
      pending: 0,
      accepted: 0,
      declined: 0,
      expired: 0,
      cancelled: 0,
    };
  }

  let pending = 0,
    accepted = 0,
    declined = 0,
    expired = 0,
    cancelled = 0;
  let acceptedInviteId: string | null = null;
  let acceptedInviteeAccountId: string | null = null;
  for (const row of rows) {
    const r = row as { id: string; status: string; invitee_player_account_id: string };
    switch (r.status) {
      case "pending":
        pending++;
        break;
      case "accepted":
        accepted++;
        acceptedInviteId = r.id;
        acceptedInviteeAccountId = r.invitee_player_account_id;
        break;
      case "declined":
        declined++;
        break;
      case "expired":
        expired++;
        break;
      case "cancelled":
        cancelled++;
        break;
      default:
        break;
    }
  }

  let acceptedInviteeName: string | null = null;
  if (acceptedInviteeAccountId) {
    const { data: pa } = await supabase
      .from("player_accounts")
      .select("name")
      .eq("id", acceptedInviteeAccountId)
      .maybeSingle();
    acceptedInviteeName = pa?.name ?? null;
  }

  return {
    requestId: req.id,
    status: req.status,
    invitationsTotal: rows.length,
    pending,
    accepted,
    declined,
    expired,
    cancelled,
    acceptedInviteId,
    acceptedInviteeName,
  };
}


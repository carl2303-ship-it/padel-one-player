import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';

export type ModuleCode = 'tournaments' | 'manager' | 'bar' | 'ai_full' | 'ai_light';
export type PlayerAppMode = 'lite' | 'full';
export type EntityType = 'club' | 'organizer';

export interface ClientModulesResult {
  modules: ModuleCode[];
  playerMode: PlayerAppMode;
  hasManager: boolean;
  hasTournaments: boolean;
  hasBar: boolean;
  hasAiFull: boolean;
  hasAiLight: boolean;
}

export interface PlayerFeatureFlags {
  isLiteMode: boolean;
  canBook: boolean;
  canFindGame: boolean;
  canLearn: boolean;
  canRewards: boolean;
}

/** Gestão completa do clube (manager): reservas e academia.
 * Jogos abertos (encontrar/criar) estão sempre disponíveis — não exigem package de reservas. */
export function derivePlayerFeatures(mods: ClientModulesResult): PlayerFeatureFlags {
  const isLiteMode = mods.playerMode === 'lite';
  const hasManager = mods.hasManager;
  return {
    isLiteMode,
    canBook: hasManager,
    canFindGame: true,
    canLearn: hasManager,
    canRewards: mods.hasBar || hasManager,
  };
}

export const EMPTY_MODULES: ClientModulesResult = {
  modules: [],
  playerMode: 'lite',
  hasManager: false,
  hasTournaments: false,
  hasBar: false,
  hasAiFull: false,
  hasAiLight: false,
};

function parseModules(data: unknown): ClientModulesResult {
  if (!data || typeof data !== 'object') return EMPTY_MODULES;
  const obj = data as Record<string, unknown>;
  const modules = Array.isArray(obj.modules) ? (obj.modules as ModuleCode[]) : [];
  return {
    modules,
    playerMode: (obj.player_mode as PlayerAppMode) || 'full',
    hasManager: !!obj.has_manager,
    hasTournaments: !!obj.has_tournaments,
    hasBar: !!obj.has_bar,
    hasAiFull: !!obj.has_ai_full,
    hasAiLight: !!obj.has_ai_light,
  };
}

export function useClientModules(entityType: EntityType | null, entityId: string | null) {
  const [result, setResult] = useState<ClientModulesResult>(EMPTY_MODULES);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!entityType || !entityId) {
      setResult(EMPTY_MODULES);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc('get_client_modules', {
      p_entity_type: entityType,
      p_entity_id: entityId,
    });
    if (!error && data) {
      setResult(parseModules(data));
    } else {
      setResult(EMPTY_MODULES);
    }
    setLoading(false);
  }, [entityType, entityId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const hasModule = useCallback(
    (code: ModuleCode) => result.modules.includes(code),
    [result.modules]
  );

  return { ...result, loading, refresh, hasModule };
}

export async function fetchClientModules(
  entityType: EntityType,
  entityId: string
): Promise<ClientModulesResult> {
  const { data, error } = await supabase.rpc('get_client_modules', {
    p_entity_type: entityType,
    p_entity_id: entityId,
  });
  if (error || !data) return EMPTY_MODULES;
  return parseModules(data);
}

/**
 * True se ≥1 clube activo tiver o módulo `manager` (pack manager / pack total).
 * Não depende do clube favorito — usado para a bolinha «Reservar» na home.
 */
export async function fetchAnyClubHasManager(): Promise<boolean> {
  const { data: clubs, error } = await supabase
    .from('clubs')
    .select('id')
    .eq('is_active', true)
    .not('owner_id', 'is', null)
    .order('name');

  if (error || !clubs?.length) return false;

  const BATCH = 8;
  for (let i = 0; i < clubs.length; i += BATCH) {
    const slice = clubs.slice(i, i + BATCH);
    const flags = await Promise.all(
      slice.map(async (c) => (await fetchClientModules('club', c.id)).hasManager)
    );
    if (flags.some(Boolean)) return true;
  }
  return false;
}

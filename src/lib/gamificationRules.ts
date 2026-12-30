import type { Language } from './translations'

export type RuleExplainKind = 'badge' | 'earn'

export interface RuleExplainContent {
  kind: RuleExplainKind
  id: string
  icon: string
  title: string
  subtitle?: string
  pointsLabel?: string
  howTo: string[]
  notes?: string[]
}

type LangMap = Record<'pt' | 'en' | 'es' | 'fr', Omit<RuleExplainContent, 'kind' | 'id'>>

const BADGE_RULES: Record<string, LangMap> = {
  full_month: {
    pt: {
      icon: '📅',
      title: '4/4 do Mês',
      subtitle: '100% dos torneios da categoria',
      pointsLabel: '+50 créditos',
      howTo: [
        'No fim do mês civil, se jogaste todos os torneios completed da tua categoria nesse mês, ganhas este badge.',
        'Recebes +50 créditos (válidos 12 meses).',
        'Ficas com prioridade de inscrição no mês seguinte (priority_registration_next_month).',
      ],
      notes: ['Processado automaticamente no dia 1 do mês seguinte.'],
    },
    en: {
      icon: '📅',
      title: 'Full Month',
      subtitle: '100% of category tournaments',
      pointsLabel: '+50 credits',
      howTo: [
        'At the end of the calendar month, if you played every completed tournament in your category that month, you earn this badge.',
        'You get +50 credits (valid 12 months).',
        'You get priority registration for the next month.',
      ],
      notes: ['Processed automatically on the 1st of the following month.'],
    },
    es: {
      icon: '📅',
      title: '4/4 del Mes',
      subtitle: '100% de los torneos de la categoría',
      pointsLabel: '+50 créditos',
      howTo: [
        'Al final del mes civil, si jugaste todos los torneos completed de tu categoría, ganas este badge.',
        'Recibes +50 créditos y prioridad de inscripción el mes siguiente.',
      ],
    },
    fr: {
      icon: '📅',
      title: '4/4 du Mois',
      subtitle: '100% des tournois de la catégorie',
      pointsLabel: '+50 crédits',
      howTo: [
        'En fin de mois civil, si tu as joué tous les tournois completed de ta catégorie, tu gagnes ce badge.',
        'Tu reçois +50 crédits et une priorité d’inscription le mois suivant.',
      ],
    },
  },
  unbeaten_streak: {
    pt: {
      icon: '🔥',
      title: 'Imbatível',
      subtitle: 'Série de vitórias em jogos abertos',
      pointsLabel: '+15 créditos (aos 3)',
      howTo: [
        'Ganha jogos abertos consecutivos (sem derrota no meio).',
        'Ao chegares a 3 vitórias seguidas, ganhas o badge Imbatível e +15 créditos.',
        'Os marcos são configuráveis (por defeito: 3).',
        'Se perdere, a série volta a 0 e o badge activo expira.',
      ],
      notes: [
        'Quem te derrotar com série de 3+ ganha +15 créditos extra (Quebrar série).',
        'Empates não aumentam nem quebram a série.',
      ],
    },
    en: {
      icon: '🔥',
      title: 'Unbeaten',
      subtitle: 'Open-game win streak',
      pointsLabel: '+15 credits (at 3)',
      howTo: [
        'Win consecutive open games (no loss in between).',
        'At 3 wins in a row you get the Unbeaten badge and +15 credits.',
        'Milestones are configurable (default: 3).',
        'A loss resets the streak and expires the active badge.',
      ],
      notes: [
        'Whoever breaks a 3+ streak gets +15 extra credits.',
        'Draws neither grow nor break the streak.',
      ],
    },
    es: {
      icon: '🔥',
      title: 'Imbatible',
      subtitle: 'Racha de victorias en partidos abiertos',
      pointsLabel: '+15 créditos (a los 3)',
      howTo: [
        'Gana partidos abiertos consecutivos.',
        'A las 3 victorias seguidas: badge Imbatible y +15 créditos.',
        'Una derrota reinicia la racha.',
      ],
    },
    fr: {
      icon: '🔥',
      title: 'Invaincu',
      subtitle: 'Série de victoires en matchs ouverts',
      pointsLabel: '+15 crédits (à 3)',
      howTo: [
        'Gagne des matchs ouverts consécutifs.',
        'À 3 victoires d’affilée : badge Invaincu et +15 crédits.',
        'Une défaite remet la série à zéro.',
      ],
    },
  },
}

const EARN_RULES: Record<string, LangMap> = {
  honor_bet_win: {
    pt: {
      icon: '⚖️',
      title: 'Aposta de honra',
      pointsLabel: '15 créditos (variável)',
      howTo: [
        'Num jogo aberto, antes da hora de início, cada jogador decide sozinho se aposta 15 créditos.',
        'Quem não apostou não perde créditos, mesmo que o parceiro tenha apostado.',
        'Os créditos de quem apostou ficam bloqueados até ao resultado confirmado.',
        'Se ganhaste e apostaste, e pelo menos um adversário também apostou, recebes a tua aposta e uma parte das apostas dos adversários que perderam e tinham apostado.',
        'Em empate, ou se nenhum adversário apostou, quem apostou recebe os créditos de volta.',
      ],
      notes: ['Só disponível enquanto o jogo ainda não começou.', 'Precisas de 15 créditos ainda válidos no clube do jogo.'],
    },
    en: {
      icon: '⚖️',
      title: 'Honor bet',
      pointsLabel: '15 credits (variable)',
      howTo: [
        'In an open game, before kickoff, each player decides alone whether to bet 15 credits.',
        'If you did not bet, you do not lose credits, even if your partner bet.',
        'Credits of players who bet stay locked until the result is confirmed.',
        'If you won and bet, and at least one opponent also bet, you get your stake back plus a share of the bets of opponents who lost and had bet.',
        'On a draw, or if no opponent bet, players who bet get the credits back.',
      ],
      notes: ['Only before the game starts.', 'You need 15 credits that are still valid at the game club.'],
    },
    es: {
      icon: '⚖️',
      title: 'Apuesta de honor',
      pointsLabel: '15 créditos (variable)',
      howTo: [
        'En un partido abierto, antes del inicio, cada jugador decide solo si apuesta 15 créditos.',
        'Si no apostaste, no pierdes créditos, aunque tu pareja haya apostado.',
        'Los créditos de quien apostó quedan bloqueados hasta el resultado confirmado.',
        'Si ganaste y apostaste, y al menos un rival también apostó, recuperas tu apuesta y una parte de las apuestas de los rivales que perdieron y habían apostado.',
        'Si hay empate, o si ningún rival apostó, quien apostó recupera los créditos.',
      ],
      notes: ['Solo antes de que empiece el partido.', 'Necesitas 15 créditos aún válidos en el club del partido.'],
    },
    fr: {
      icon: '⚖️',
      title: 'Pari d’honneur',
      pointsLabel: '15 crédits (variable)',
      howTo: [
        'Sur un match ouvert, avant le début, chaque joueur décide seul s’il parie 15 crédits.',
        'Si tu n’as pas parié, tu ne perds pas de crédits, même si ton partenaire a parié.',
        'Les crédits de ceux qui ont parié restent bloqués jusqu’au résultat confirmé.',
        'Si tu as gagné et parié, et qu’au moins un adversaire a aussi parié, tu récupères ta mise et une part des mises des adversaires qui ont perdu et avaient parié.',
        'En cas de match nul, ou si aucun adversaire n’a parié, ceux qui ont parié récupèrent les crédits.',
      ],
      notes: ['Uniquement avant le début du match.', 'Il faut 15 crédits encore valables au club du match.'],
    },
  },
  welcome_pack: {
    pt: {
      icon: '🎁',
      title: 'Welcome Pack',
      pointsLabel: '+100 pts',
      howTo: [
        'Verifica um email real (não temporário/fictício) na tua conta.',
        'Activa as notificações push na app.',
        'Quando as duas condições estiverem cumpridas, recebes +100 créditos automaticamente (1 vez).',
      ],
      notes: [
        'Emails @temp.player.com e similares não contam.',
        'Créditos válidos 12 meses desde a atribuição.',
        'O banner na Home mostra o checklist até reclamares.',
      ],
    },
    en: {
      icon: '🎁',
      title: 'Welcome Pack',
      pointsLabel: '+100 pts',
      howTo: [
        'Verify a real email (not temporary/fake) on your account.',
        'Enable push notifications in the app.',
        'When both are done, you get +100 credits automatically (once).',
      ],
      notes: ['Temp emails do not count.', 'Credits expire 12 months after award.'],
    },
    es: {
      icon: '🎁',
      title: 'Welcome Pack',
      pointsLabel: '+100 pts',
      howTo: [
        'Verifica un email real (no temporal/ficticio).',
        'Activa las notificaciones push.',
        'Al cumplir ambas, recibes +100 créditos (1 vez).',
      ],
    },
    fr: {
      icon: '🎁',
      title: 'Welcome Pack',
      pointsLabel: '+100 pts',
      howTo: [
        'Vérifie un email réel (pas temporaire/fictif).',
        'Active les notifications push.',
        'Les deux conditions remplies → +100 crédits (1 fois).',
      ],
    },
  },
  referral_bonus: {
    pt: {
      icon: '🤝',
      title: 'Convidar amigo',
      pointsLabel: '+75 pts',
      howTo: [
        'Partilha o teu link de convite (WhatsApp) com ?ref= o teu código.',
        'O amigo cria conta nova (anti auto-convite / mesmo telefone).',
        'Quando o amigo verifica email real + push E joga o 1.º jogo validado (aberto ou torneio), recebes +75.',
        'Podes convidar vários amigos — +75 por cada um que complete (1x por amigo).',
      ],
      notes: [
        'O bónus é creditado a ti (referrer), não ao amigo.',
        'Créditos válidos 12 meses.',
        'Vê o estado em Rewards → Convites.',
      ],
    },
    en: {
      icon: '🤝',
      title: 'Invite a friend',
      pointsLabel: '+75 pts',
      howTo: [
        'Share your invite link (WhatsApp) with ?ref= your code.',
        'Your friend creates a new account (no self-invite / same phone).',
        'When they verify real email + push AND play a first validated match (open or tournament), you get +75.',
        '+75 per friend who completes (once each).',
      ],
      notes: ['Credits go to you (referrer).', 'Credits expire 12 months after award.'],
    },
    es: {
      icon: '🤝',
      title: 'Invitar amigo',
      pointsLabel: '+75 pts',
      howTo: [
        'Comparte tu enlace con ?ref= tu código.',
        'El amigo crea cuenta, verifica email+push y juega su 1.er partido validado → +75 para ti.',
      ],
    },
    fr: {
      icon: '🤝',
      title: 'Inviter un ami',
      pointsLabel: '+75 pts',
      howTo: [
        'Partage ton lien avec ?ref= ton code.',
        'L’ami crée un compte, vérifie email+push et joue son 1er match validé → +75 pour toi.',
      ],
    },
  },
  full_month: {
    pt: {
      icon: '📅',
      title: '4/4 do Mês',
      pointsLabel: '+50 pts',
      howTo: [
        'Participa em todos os torneios da tua categoria no mês civil.',
        'No fecho do mês recebes o badge 4/4, +50 créditos e prioridade de inscrição no mês seguinte.',
      ],
      notes: ['Créditos válidos 12 meses.'],
    },
    en: {
      icon: '📅',
      title: 'Full Month',
      pointsLabel: '+50 pts',
      howTo: [
        'Play every tournament in your category during the calendar month.',
        'At month end you get the Full Month badge, +50 credits and next-month priority registration.',
      ],
      notes: ['Credits valid for 12 months.'],
    },
    es: {
      icon: '📅',
      title: '4/4 del Mes',
      pointsLabel: '+50 pts',
      howTo: [
        'Juega todos los torneos de tu categoría en el mes civil.',
        'Al cerrar el mes: badge 4/4, +50 créditos y prioridad el mes siguiente.',
      ],
    },
    fr: {
      icon: '📅',
      title: '4/4 du Mois',
      pointsLabel: '+50 pts',
      howTo: [
        'Joue tous les tournois de ta catégorie durant le mois civil.',
        'En fin de mois : badge 4/4, +50 crédits et priorité le mois suivant.',
      ],
    },
  },
  win_streak: {
    pt: {
      icon: '🔥',
      title: 'Série de vitórias',
      pointsLabel: '+15 pts',
      howTo: [
        'Ganha jogos abertos consecutivos.',
        'Ao atingir o marco (por defeito 3), recebes o badge Imbatível e +15 créditos.',
      ],
      notes: ['Marcos configuráveis no Manager / gamification_config.'],
    },
    en: {
      icon: '🔥',
      title: 'Win streak',
      pointsLabel: '+15 pts',
      howTo: [
        'Win consecutive open games.',
        'At the milestone (default 3) you get the Unbeaten badge and +15 credits.',
      ],
      notes: ['Milestones configurable in Manager / gamification_config.'],
    },
    es: {
      icon: '🔥',
      title: 'Racha de victorias',
      pointsLabel: '+15 pts',
      howTo: ['Gana partidos abiertos consecutivos.', 'Al llegar a 3: badge Imbatible y +15 créditos.'],
    },
    fr: {
      icon: '🔥',
      title: 'Série de victoires',
      pointsLabel: '+15 pts',
      howTo: ['Gagne des matchs ouverts consécutifs.', 'À 3 : badge Invaincu et +15 crédits.'],
    },
  },
  streak_break: {
    pt: {
      icon: '💥',
      title: 'Quebrar série',
      pointsLabel: '+15 pts',
      howTo: [
        'Derrota um adversário que tenha série activa de 3 ou mais vitórias em jogos abertos.',
        'Recebes +15 créditos extra por quebrar a série.',
      ],
    },
    en: {
      icon: '💥',
      title: 'Break a streak',
      pointsLabel: '+15 pts',
      howTo: [
        'Beat an opponent with an active open-game streak of 3 or more.',
        'You get +15 extra credits for breaking the streak.',
      ],
    },
    es: {
      icon: '💥',
      title: 'Romper racha',
      pointsLabel: '+15 pts',
      howTo: ['Derrota a un rival con racha de 3+ victorias en partidos abiertos.', 'Ganas +15 créditos extra.'],
    },
    fr: {
      icon: '💥',
      title: 'Briser une série',
      pointsLabel: '+15 pts',
      howTo: ['Bats un adversaire avec une série de 3+ victoires en matchs ouverts.', 'Tu gagnes +15 crédits en plus.'],
    },
  },
  create_game: {
    pt: {
      icon: '🎾',
      title: 'Criar um jogo aberto',
      howTo: ['Cria um jogo aberto no clube e convida outros jogadores.', 'Recebes pontos quando a regra create_game está activa.'],
    },
    en: {
      icon: '🎾',
      title: 'Create an open game',
      howTo: ['Create an open game at the club and invite players.', 'You earn points when the create_game rule is active.'],
    },
    es: {
      icon: '🎾',
      title: 'Crear un partido abierto',
      howTo: ['Crea un partido abierto e invita a jugadores.', 'Ganas puntos si la regla create_game está activa.'],
    },
    fr: {
      icon: '🎾',
      title: 'Créer un match ouvert',
      howTo: ['Crée un match ouvert et invite des joueurs.', 'Tu gagnes des points si la règle create_game est active.'],
    },
  },
  join_game: {
    pt: {
      icon: '🤝',
      title: 'Entrar num jogo',
      howTo: ['Junta-te a um jogo aberto criado por outro jogador.', 'Recebes pontos com a regra join_game activa.'],
    },
    en: {
      icon: '🤝',
      title: 'Join a game',
      howTo: ['Join an open game created by someone else.', 'You earn points when join_game is active.'],
    },
    es: {
      icon: '🤝',
      title: 'Entrar en un partido',
      howTo: ['Únete a un partido abierto creado por otro.', 'Ganas puntos con join_game activo.'],
    },
    fr: {
      icon: '🤝',
      title: 'Rejoindre un match',
      howTo: ['Rejoins un match ouvert créé par un autre.', 'Tu gagnes des points si join_game est actif.'],
    },
  },
  submit_result: {
    pt: {
      icon: '📝',
      title: 'Submeter resultado',
      howTo: ['Após o jogo, regista o resultado (sets).', 'Pontos com a regra submit_result activa.'],
    },
    en: {
      icon: '📝',
      title: 'Submit result',
      howTo: ['After the game, enter the score (sets).', 'Points when submit_result is active.'],
    },
    es: {
      icon: '📝',
      title: 'Enviar resultado',
      howTo: ['Tras el partido, registra el marcador.', 'Puntos con submit_result activo.'],
    },
    fr: {
      icon: '📝',
      title: 'Soumettre le résultat',
      howTo: ['Après le match, saisis le score.', 'Points si submit_result est actif.'],
    },
  },
  confirm_result: {
    pt: {
      icon: '✅',
      title: 'Confirmar resultado',
      howTo: ['Confirma o resultado submetido pela outra equipa.', 'Pontos com confirm_result activa.'],
    },
    en: {
      icon: '✅',
      title: 'Confirm result',
      howTo: ['Confirm the result submitted by the other team.', 'Points when confirm_result is active.'],
    },
    es: {
      icon: '✅',
      title: 'Confirmar resultado',
      howTo: ['Confirma el resultado enviado por el otro equipo.', 'Puntos con confirm_result activo.'],
    },
    fr: {
      icon: '✅',
      title: 'Confirmer le résultat',
      howTo: ['Confirme le résultat soumis par l’autre équipe.', 'Points si confirm_result est actif.'],
    },
  },
  tournament_played: {
    pt: {
      icon: '🏆',
      title: 'Participar num torneio',
      howTo: ['Inscreve-te e joga um torneio.', 'Pontos com tournament_played activa.'],
    },
    en: {
      icon: '🏆',
      title: 'Play a tournament',
      howTo: ['Register and play a tournament.', 'Points when tournament_played is active.'],
    },
    es: {
      icon: '🏆',
      title: 'Jugar un torneo',
      howTo: ['Inscríbete y juega un torneo.', 'Puntos con tournament_played activo.'],
    },
    fr: {
      icon: '🏆',
      title: 'Jouer un tournoi',
      howTo: ['Inscris-toi et joue un tournoi.', 'Points si tournament_played est actif.'],
    },
  },
  bar_spend: {
    pt: {
      icon: '🍺',
      title: 'Consumo no bar',
      howTo: ['Gasta no bar do clube.', 'Pontos por cada limiar configurado (ex. 10€).'],
    },
    en: {
      icon: '🍺',
      title: 'Bar spend',
      howTo: ['Spend at the club bar.', 'Points per configured threshold (e.g. €10).'],
    },
    es: {
      icon: '🍺',
      title: 'Consumo en el bar',
      howTo: ['Gasta en el bar del club.', 'Puntos por cada umbral configurado.'],
    },
    fr: {
      icon: '🍺',
      title: 'Conso au bar',
      howTo: ['Dépense au bar du club.', 'Points par seuil configuré.'],
    },
  },
  first_game: {
    pt: {
      icon: '⭐',
      title: 'Primeiro jogo',
      howTo: ['Bónus único pelo teu primeiro jogo na plataforma.'],
    },
    en: {
      icon: '⭐',
      title: 'First game',
      howTo: ['One-time bonus for your first game on the platform.'],
    },
    es: {
      icon: '⭐',
      title: 'Primer partido',
      howTo: ['Bonus único por tu primer partido en la plataforma.'],
    },
    fr: {
      icon: '⭐',
      title: 'Premier match',
      howTo: ['Bonus unique pour ton premier match sur la plateforme.'],
    },
  },
  streak_3: {
    pt: {
      icon: '🔥',
      title: '3 jogos seguidos',
      howTo: ['Joga 3 jogos consecutivos (regra streak_3 do Manager).', 'Alinhado com o badge Imbatível nas vitórias abertas.'],
    },
    en: {
      icon: '🔥',
      title: '3 games in a row',
      howTo: ['Play 3 consecutive games (Manager streak_3 rule).', 'Aligned with the Unbeaten badge on open-game wins.'],
    },
    es: {
      icon: '🔥',
      title: '3 partidos seguidos',
      howTo: ['Juega 3 partidos consecutivos (regla streak_3).'],
    },
    fr: {
      icon: '🔥',
      title: '3 matchs d’affilée',
      howTo: ['Joue 3 matchs consécutifs (règle streak_3).'],
    },
  },
  streak_7: {
    pt: {
      icon: '💪',
      title: '7 jogos seguidos',
      howTo: ['Joga 7 jogos consecutivos com a regra streak_7 activa.'],
    },
    en: {
      icon: '💪',
      title: '7 games in a row',
      howTo: ['Play 7 consecutive games with streak_7 active.'],
    },
    es: {
      icon: '💪',
      title: '7 partidos seguidos',
      howTo: ['Juega 7 partidos consecutivos con streak_7 activo.'],
    },
    fr: {
      icon: '💪',
      title: '7 matchs d’affilée',
      howTo: ['Joue 7 matchs consécutifs avec streak_7 actif.'],
    },
  },
  custom: {
    pt: {
      icon: '🎁',
      title: 'Personalizado',
      howTo: ['Regra definida pelo clube ou organizador no Manager.'],
    },
    en: {
      icon: '🎁',
      title: 'Custom',
      howTo: ['Rule defined by the club or organizer in Manager.'],
    },
    es: {
      icon: '🎁',
      title: 'Personalizado',
      howTo: ['Regla definida por el club u organizador en Manager.'],
    },
    fr: {
      icon: '🎁',
      title: 'Personnalisé',
      howTo: ['Règle définie par le club ou l’organisateur dans Manager.'],
    },
  },
}

function pickLang(lang: Language): 'pt' | 'en' | 'es' | 'fr' {
  if (lang === 'en' || lang === 'es' || lang === 'fr') return lang
  return 'pt'
}

export function getBadgeRuleExplain(
  badgeId: string,
  language: Language,
  extras?: { pointsLabel?: string; descriptionOverride?: string | null },
): RuleExplainContent | null {
  const map = BADGE_RULES[badgeId]
  const lang = pickLang(language)
  if (!map) {
    return {
      kind: 'badge',
      id: badgeId,
      icon: '🏅',
      title: badgeId,
      howTo: [
        extras?.descriptionOverride ||
          {
            pt: 'Toca para ver detalhes quando este badge estiver configurado.',
            en: 'Tap for details when this badge is configured.',
            es: 'Toca para ver los detalles cuando esta insignia esté configurada.',
            fr: 'Touche pour voir les détails quand ce badge sera configuré.',
          }[lang],
      ],
    }
  }
  const base = map[lang] || map.pt
  return {
    kind: 'badge',
    id: badgeId,
    ...base,
    pointsLabel: extras?.pointsLabel || base.pointsLabel,
    howTo: extras?.descriptionOverride
      ? [extras.descriptionOverride, ...base.howTo]
      : base.howTo,
  }
}

export function getEarnRuleExplain(
  actionType: string,
  language: Language,
  extras?: {
    pointsLabel?: string
    descriptionOverride?: string | null
    spendThreshold?: number | null
  },
): RuleExplainContent {
  const map = EARN_RULES[actionType]
  const lang = pickLang(language)
  const base = map?.[lang] || map?.pt
  if (!base) {
    return {
      kind: 'earn',
      id: actionType,
      icon: '🎁',
      title: actionType,
      pointsLabel: extras?.pointsLabel,
      howTo: [
        extras?.descriptionOverride ||
          {
            pt: 'Regra de recompensa activa do clube/organizador.',
            en: 'Active club/organizer reward rule.',
            es: 'Regla de recompensa activa del club/organizador.',
            fr: 'Règle de récompense active du club/organisateur.',
          }[lang],
      ],
    }
  }
  const howTo = [...base.howTo]
  if (actionType === 'bar_spend' && extras?.spendThreshold) {
    howTo.unshift(
      {
        pt: `Limiar: por cada ${extras.spendThreshold}€ no bar.`,
        en: `Threshold: every €${extras.spendThreshold} at the bar.`,
        es: `Umbral: por cada ${extras.spendThreshold}€ en el bar.`,
        fr: `Seuil : pour chaque ${extras.spendThreshold}€ au bar.`,
      }[lang],
    )
  }
  if (extras?.descriptionOverride) {
    howTo.unshift(extras.descriptionOverride)
  }
  return {
    kind: 'earn',
    id: actionType,
    ...base,
    pointsLabel: extras?.pointsLabel || base.pointsLabel,
    howTo,
  }
}

export const RULE_MODAL_COPY: Record<
  'pt' | 'en' | 'es' | 'fr',
  { howTitle: string; notesTitle: string; close: string; creditsNote: string }
> = {
  pt: {
    howTitle: 'Como ganhar',
    notesTitle: 'Notas',
    close: 'Fechar',
    creditsNote: 'Os créditos/pontos expiram 12 meses após a atribuição.',
  },
  en: {
    howTitle: 'How to earn',
    notesTitle: 'Notes',
    close: 'Close',
    creditsNote: 'Credits/points expire 12 months after they are awarded.',
  },
  es: {
    howTitle: 'Cómo ganar',
    notesTitle: 'Notas',
    close: 'Cerrar',
    creditsNote: 'Los créditos/puntos caducan 12 meses después de asignarse.',
  },
  fr: {
    howTitle: 'Comment gagner',
    notesTitle: 'Notes',
    close: 'Fermer',
    creditsNote: 'Les crédits/points expirent 12 mois après attribution.',
  },
}

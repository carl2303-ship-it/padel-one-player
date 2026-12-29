import type { Language } from './translations'

export type PublicTournamentsCopy = {
  metaTitleList: string
  metaDescriptionList: string
  metaTitleNotFound: string
  navTournaments: string
  navClubs: string
  navOrganizers: string
  navStore: string
  navAria: string
  backHome: string
  listEyebrow: string
  listTitle: string
  listLead: string
  listEmpty: string
  priceOnRequest: string
  venueTbd: string
  see: string
  enrolledListHint: string
  detailBack: string
  detailEyebrow: string
  detailUnavailableTitle: string
  detailUnavailableBody: string
  detailUnavailableCta: string
  enrolledCount: string
  fullBadge: string
  enrolledListNeedAccount: string
  rulesTitle: string
  rulesEmpty: string
  includesLabel: string
  categoriesTitle: string
  categoriesLead: string
  categoriesEmpty: string
  levelRange: string
  tournamentPrice: string
  categoryFull: string
  registerEyebrow: string
  registerFullTitle: string
  registerOpenTitle: string
  registerLead: string
  registerCta: string
  registerCreateAccount: string
  clubTournamentTitle: string
  clubTournamentLead: string
  clubTournamentMax: string
  clubTournamentTeams: string
  clubTournamentLoginHint: string
  clubsCount: string
  viewClub: string
}

const pt: PublicTournamentsCopy = {
  metaTitleList: 'Torneios públicos — Padel1',
  metaDescriptionList:
    'Próximos torneios de padel em Padel1: datas, localização, categorias, preços e vagas. Consulta sem login — registo só para te inscreveres.',
  metaTitleNotFound: 'Torneio não encontrado — Padel1',
  navTournaments: 'Torneios',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navStore: 'Loja',
  navAria: 'Principal',
  backHome: 'Voltar',
  listEyebrow: 'Torneios públicos',
  listTitle: 'Próximos torneios',
  listLead:
    'Vê datas, local, categorias, preços e vagas sem conta. Só precisas de registar-te para te inscreveres. A lista nominal de inscritos só está disponível com conta na app.',
  listEmpty: 'Neste momento não há torneios públicos abertos. Volta em breve.',
  priceOnRequest: 'Preço sob consulta',
  venueTbd: 'Local a confirmar',
  see: 'Ver',
  enrolledListHint: 'Lista de inscritos só com conta na app',
  detailBack: 'Todos os torneios',
  detailEyebrow: 'Torneio público',
  detailUnavailableTitle: 'Torneio indisponível',
  detailUnavailableBody:
    'Este torneio não é público ou já não está aberto a inscrição. Explora os próximos eventos.',
  detailUnavailableCta: 'Ver torneios públicos',
  enrolledCount: 'inscritos',
  fullBadge: 'Lotado',
  enrolledListNeedAccount: 'Para ver a lista de inscritos precisas de conta na app.',
  rulesTitle: 'Regulamento & info',
  rulesEmpty: 'Sem regulamento publicado ainda.',
  includesLabel: 'Inclui:',
  categoriesTitle: 'Categorias & vagas',
  categoriesLead: 'Contagens públicas. A lista com nomes dos inscritos só aparece na app com conta.',
  categoriesEmpty: 'Categorias a anunciar.',
  levelRange: 'Nível',
  tournamentPrice: 'Preço do torneio',
  categoryFull: 'Cheio',
  registerEyebrow: 'Inscrição',
  registerFullTitle: 'Torneio lotado',
  registerOpenTitle: 'Queres jogar?',
  registerLead: 'Consulta é livre. Para te inscreveres, cria conta grátis (ou entra) e completa o registo.',
  registerCta: 'Inscrever-me',
  registerCreateAccount: 'Criar conta grátis',
  clubTournamentTitle: 'Torneio Clubes',
  clubTournamentLead: 'Inscrição pública sem PIN. No formulário escolhes a equipa. Qualquer nível. O capitão guarda o rascunho e submete as duplas de cada jornada. Pode alterá-las até à hora desse jogo e, depois de um jogo, alterar a jornada seguinte. A app ordena pela soma de nível.',
  clubTournamentMax: 'Máximo {n} jogadores por equipa',
  clubTournamentTeams: 'Equipas',
  clubTournamentLoginHint: 'Inscrever-me abre o Tour. Nessa página não precisas de entrar: escreves o telemóvel e escolhes a equipa.',
  clubsCount: 'clubes',
  viewClub: 'Ver ficha do clube',
}

const en: PublicTournamentsCopy = {
  metaTitleList: 'Public tournaments — Padel1',
  metaDescriptionList:
    'Upcoming padel tournaments on Padel1: dates, venue, categories, prices and spots. Browse without login — signup only to enter.',
  metaTitleNotFound: 'Tournament not found — Padel1',
  navTournaments: 'Tournaments',
  navClubs: 'Clubs',
  navOrganizers: 'Organizers',
  navStore: 'Store',
  navAria: 'Primary',
  backHome: 'Back',
  listEyebrow: 'Public tournaments',
  listTitle: 'Upcoming tournaments',
  listLead:
    'See dates, venue, categories, prices and spots without an account. You only need to sign up to enter. The named entrants list is only available with an app account.',
  listEmpty: 'There are no public tournaments open right now. Check back soon.',
  priceOnRequest: 'Price on request',
  venueTbd: 'Venue to confirm',
  see: 'View',
  enrolledListHint: 'Entrants list only with an app account',
  detailBack: 'All tournaments',
  detailEyebrow: 'Public tournament',
  detailUnavailableTitle: 'Tournament unavailable',
  detailUnavailableBody:
    'This tournament is not public or is no longer open for entry. Browse upcoming events.',
  detailUnavailableCta: 'See public tournaments',
  enrolledCount: 'entered',
  fullBadge: 'Full',
  enrolledListNeedAccount: 'You need an app account to see the entrants list.',
  rulesTitle: 'Rules & info',
  rulesEmpty: 'No rules published yet.',
  includesLabel: 'Includes:',
  categoriesTitle: 'Categories & spots',
  categoriesLead: 'Public counts. Named entrants only appear in the app with an account.',
  categoriesEmpty: 'Categories to be announced.',
  levelRange: 'Level',
  tournamentPrice: 'Tournament price',
  categoryFull: 'Full',
  registerEyebrow: 'Entry',
  registerFullTitle: 'Tournament full',
  registerOpenTitle: 'Want to play?',
  registerLead: 'Browsing is free. To enter, create a free account (or sign in) and complete registration.',
  registerCta: 'Enter now',
  registerCreateAccount: 'Create free account',
  clubTournamentTitle: 'Club Tournament',
  clubTournamentLead: 'Public registration without a PIN. You choose the team on the form. Any level. The captain saves a draft and submits the pairs for each matchday. The captain can change them until that game starts and, after a game, change the next matchday. The app orders them by level sum.',
  clubTournamentMax: 'Maximum {n} players per team',
  clubTournamentTeams: 'Teams',
  clubTournamentLoginHint: 'Enter now opens the Tour. That page does not ask you to sign in: you type your phone and choose the team.',
  clubsCount: 'clubs',
  viewClub: 'View club page',
}

const es: PublicTournamentsCopy = {
  metaTitleList: 'Torneos públicos — Padel1',
  metaDescriptionList:
    'Próximos torneos de pádel en Padel1: fechas, sede, categorías, precios y plazas. Consulta sin login — registro solo para inscribirte.',
  metaTitleNotFound: 'Torneo no encontrado — Padel1',
  navTournaments: 'Torneos',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navStore: 'Tienda',
  navAria: 'Principal',
  backHome: 'Volver',
  listEyebrow: 'Torneos públicos',
  listTitle: 'Próximos torneos',
  listLead:
    'Consulta fechas, sede, categorías, precios y plazas sin cuenta. Solo necesitas registrarte para inscribirte. La lista nominal de inscritos solo está disponible con cuenta en la app.',
  listEmpty: 'Ahora mismo no hay torneos públicos abiertos. Vuelve pronto.',
  priceOnRequest: 'Precio bajo consulta',
  venueTbd: 'Sede por confirmar',
  see: 'Ver',
  enrolledListHint: 'Lista de inscritos solo con cuenta en la app',
  detailBack: 'Todos los torneos',
  detailEyebrow: 'Torneo público',
  detailUnavailableTitle: 'Torneo no disponible',
  detailUnavailableBody:
    'Este torneo no es público o ya no está abierto a inscripción. Explora los próximos eventos.',
  detailUnavailableCta: 'Ver torneos públicos',
  enrolledCount: 'inscritos',
  fullBadge: 'Completo',
  enrolledListNeedAccount: 'Para ver la lista de inscritos necesitas cuenta en la app.',
  rulesTitle: 'Reglamento e info',
  rulesEmpty: 'Aún no hay reglamento publicado.',
  includesLabel: 'Incluye:',
  categoriesTitle: 'Categorías y plazas',
  categoriesLead: 'Contadores públicos. La lista con nombres solo aparece en la app con cuenta.',
  categoriesEmpty: 'Categorías por anunciar.',
  levelRange: 'Nivel',
  tournamentPrice: 'Precio del torneo',
  categoryFull: 'Lleno',
  registerEyebrow: 'Inscripción',
  registerFullTitle: 'Torneo completo',
  registerOpenTitle: '¿Quieres jugar?',
  registerLead: 'La consulta es libre. Para inscribirte, crea cuenta gratis (o entra) y completa el registro.',
  registerCta: 'Inscribirme',
  registerCreateAccount: 'Crear cuenta gratis',
  clubTournamentTitle: 'Torneo Clubes',
  clubTournamentLead: 'Inscripción pública sin PIN. En el formulario eliges el equipo. Cualquier nivel. El capitán guarda el borrador y envía las parejas de cada jornada. Puede cambiarlas hasta la hora de ese partido y, después de un partido, cambiar la jornada siguiente. La app las ordena por la suma de nivel.',
  clubTournamentMax: 'Máximo {n} jugadores por equipo',
  clubTournamentTeams: 'Equipos',
  clubTournamentLoginHint: 'Inscribirme abre el Tour. En esa página no necesitas entrar: escribes el teléfono y eliges el equipo.',
  clubsCount: 'clubes',
  viewClub: 'Ver ficha del club',
}

const fr: PublicTournamentsCopy = {
  metaTitleList: 'Tournois publics — Padel1',
  metaDescriptionList:
    'Prochains tournois de padel sur Padel1 : dates, lieu, catégories, prix et places. Consultation sans login — inscription seulement pour s’inscrire.',
  metaTitleNotFound: 'Tournoi introuvable — Padel1',
  navTournaments: 'Tournois',
  navClubs: 'Clubs',
  navOrganizers: 'Organisateurs',
  navStore: 'Boutique',
  navAria: 'Principal',
  backHome: 'Retour',
  listEyebrow: 'Tournois publics',
  listTitle: 'Prochains tournois',
  listLead:
    'Consultez dates, lieu, catégories, prix et places sans compte. Il suffit de s’inscrire pour entrer. La liste nominative des inscrits n’est disponible qu’avec un compte app.',
  listEmpty: 'Aucun tournoi public ouvert pour le moment. Revenez bientôt.',
  priceOnRequest: 'Prix sur demande',
  venueTbd: 'Lieu à confirmer',
  see: 'Voir',
  enrolledListHint: 'Liste des inscrits uniquement avec un compte app',
  detailBack: 'Tous les tournois',
  detailEyebrow: 'Tournoi public',
  detailUnavailableTitle: 'Tournoi indisponible',
  detailUnavailableBody:
    'Ce tournoi n’est pas public ou n’est plus ouvert aux inscriptions. Explorez les prochains événements.',
  detailUnavailableCta: 'Voir les tournois publics',
  enrolledCount: 'inscrits',
  fullBadge: 'Complet',
  enrolledListNeedAccount: 'Pour voir la liste des inscrits, il faut un compte app.',
  rulesTitle: 'Règlement & infos',
  rulesEmpty: 'Aucun règlement publié pour le moment.',
  includesLabel: 'Inclus :',
  categoriesTitle: 'Catégories & places',
  categoriesLead: 'Compteurs publics. La liste avec les noms n’apparaît dans l’app qu’avec un compte.',
  categoriesEmpty: 'Catégories à annoncer.',
  levelRange: 'Niveau',
  tournamentPrice: 'Prix du tournoi',
  categoryFull: 'Complet',
  registerEyebrow: 'Inscription',
  registerFullTitle: 'Tournoi complet',
  registerOpenTitle: 'Envie de jouer ?',
  registerLead:
    'La consultation est libre. Pour vous inscrire, créez un compte gratuit (ou connectez-vous) et terminez l’inscription.',
  registerCta: 'M’inscrire',
  registerCreateAccount: 'Créer un compte gratuit',
  clubTournamentTitle: 'Tournoi Clubs',
  clubTournamentLead: 'Inscription publique sans PIN. Tu choisis l’équipe dans le formulaire. Tout niveau. Le capitaine enregistre le brouillon et envoie les paires de chaque journée. Il peut les modifier jusqu’à l’heure de ce match et, après un match, modifier la journée suivante. L’app les classe par la somme des niveaux.',
  clubTournamentMax: 'Maximum {n} joueurs par équipe',
  clubTournamentTeams: 'Équipes',
  clubTournamentLoginHint: 'M’inscrire ouvre le Tour. Cette page ne demande pas de connexion : tu écris le téléphone et tu choisis l’équipe.',
  clubsCount: 'clubs',
  viewClub: 'Voir la fiche du club',
}

const BY_LANG: Record<Language, PublicTournamentsCopy> = { pt, en, es, fr }

export function getPublicTournamentsCopy(lang: Language): PublicTournamentsCopy {
  return BY_LANG[lang] || pt
}

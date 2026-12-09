import type { Language } from './translations'

export type PlayerFeatureCopy = { title: string; body: string }
export type PlayerStepCopy = { n: string; title: string; body: string }
export type PlayerTestimonialCopy = { quote: string; name: string }
export type PlayerStoreEssentialCopy = { name: string; detail: string }

export type PlayerLandingCopy = {
  metaTitle: string
  metaDescription: string
  navTournaments: string
  navFeatures: string
  navClubs: string
  navOrganizers: string
  navBlog: string
  navStore: string
  navAria: string
  menuAria: string
  heroBadge: string
  heroTitle: string
  heroTitleAccent: string
  heroLead: string
  ctaRegister: string
  ctaTournaments: string
  heroMockAlt: string
  heroMockCaption: string
  socialEyebrow: string
  socialTitle: string
  statPlayers: string
  statTournaments: string
  statClubs: string
  tournamentsEyebrow: string
  tournamentsTitle: string
  tournamentsLead: string
  tournamentsAll: string
  tournamentsEmpty: string
  venueTbd: string
  priceOnRequest: string
  enrolledCount: string
  enrolledListHint: string
  featuresEyebrow: string
  featuresTitle: string
  features: PlayerFeatureCopy[]
  openInApp: string
  levelEyebrow: string
  levelTitle: string
  levelLead: string
  levelBullets: string[]
  levelMockAlt: string
  levelMockCaption: string
  howEyebrow: string
  howTitle: string
  howSteps: PlayerStepCopy[]
  communityEyebrow: string
  communityTitle: string
  testimonials: PlayerTestimonialCopy[]
  businessEyebrow: string
  businessTitle: string
  businessClubsTitle: string
  businessClubsBody: string
  businessClubsCta: string
  businessOrgTitle: string
  businessOrgBody: string
  businessOrgCta: string
  storeEyebrow: string
  storeTitle: string
  storeLead: string
  storeMockAlt: string
  storeMockCaption: string
  storeCtaTitle: string
  storeCtaButton: string
  storeEssentials: PlayerStoreEssentialCopy[]
  finalCtaTitle: string
  finalCtaLead: string
  finalCtaExplore: string
  footerTagline: string
  footerLegal: string
  footerHelpPrivacy: string
  footerTournaments: string
}

const pt: PlayerLandingCopy = {
  metaTitle: 'Padel1 — Padel sem WhatsApp',
  metaDescription:
    'Padel1: Elo real, torneios públicos sem login, matchmaking e Store. Registo gratuito — inscrição só quando fores jogar.',
  navTournaments: 'Torneios',
  navFeatures: 'Funções',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navBlog: 'Blog',
  navStore: 'Loja',
  navAria: 'Principal',
  menuAria: 'Menu',
  heroBadge: 'Padel1 · Registo gratuito',
  heroTitle: 'Padel sem WhatsApp.',
  heroTitleAccent: 'Nível real. Torneios claros.',
  heroLead:
    'Elo dinâmico, jogos certos e torneios públicos que podes consultar sem login — regista-te só quando fores jogar.',
  ctaRegister: 'Criar conta grátis',
  ctaTournaments: 'Ver torneios',
  heroMockAlt: 'Ecrã Home da app Padel1 com nível em destaque',
  heroMockCaption: 'App Padel1 · Home · Nível visível',
  socialEyebrow: 'Prova social',
  socialTitle: 'Números reais da rede Padel1',
  statPlayers: 'Jogadores registados',
  statTournaments: 'Torneios',
  statClubs: 'Clubes parceiros',
  tournamentsEyebrow: 'Próximos torneios',
  tournamentsTitle: 'Próximos torneios — sem login',
  tournamentsLead:
    'Datas, localização, categorias, preços e vagas. Conta só quando te quiseres inscrever. A lista nominal de inscritos só está disponível com conta na app.',
  tournamentsAll: 'Ver todos',
  tournamentsEmpty: 'Sem torneios públicos abertos neste momento. Cria conta para seres notificado.',
  venueTbd: 'Local a confirmar',
  priceOnRequest: 'Sob consulta',
  enrolledCount: 'inscritos',
  enrolledListHint: 'Lista de inscritos só com conta na app',
  featuresEyebrow: 'Funções',
  featuresTitle: 'Tudo o que precisas — no telemóvel',
  features: [
    {
      title: 'Matchmaking sem WhatsApp',
      body: 'Cria ou junta-te a jogos do teu nível. Alertas push quando falta um jogador na zona.',
    },
    {
      title: 'Torneios e resultados ao vivo',
      body: 'Inscrições, quadros, horários e classificações — tudo na mesma app.',
    },
    {
      title: 'Rankings e comunidade',
      body: 'Segue jogadores, vê rankings e competes com o teu círculo real de padel.',
    },
    {
      title: 'Marketplace de material',
      body: 'Compra e vende raquetes e gear entre a comunidade — ou vai à Store oficial.',
    },
  ],
  openInApp: 'Abrir na app',
  levelEyebrow: 'Descobre o teu nível',
  levelTitle: 'Elo dinâmico. Nível visível.',
  levelLead:
    'O teu nível actualiza a cada jogo validado. Perfil, fiabilidade e histórico ficam claros para parceiros e adversários — para jogares com quem faz sentido.',
  levelBullets: [
    'Nível numérico com fiabilidade',
    'Matchmaking alinhado ao teu Elo',
    'Categorias de torneio com intervalos reais',
  ],
  levelMockAlt: 'Perfil com nível Elo',
  levelMockCaption: 'Perfil · Elo',
  howEyebrow: 'Como funciona',
  howTitle: 'Três passos para jogar melhor',
  howSteps: [
    {
      n: '01',
      title: 'Cria conta grátis',
      body: 'Registo em minutos com o teu telemóvel. Email só para contacto.',
    },
    {
      n: '02',
      title: 'Descobre o teu nível',
      body: 'Elo dinâmico a partir dos jogos. Perfil e fiabilidade sempre visíveis.',
    },
    {
      n: '03',
      title: 'Joga e compete',
      body: 'Jogos abertos, torneios públicos e resultados — sem drama de WhatsApp.',
    },
  ],
  communityEyebrow: 'Comunidade de padel',
  communityTitle: 'Feito para quem joga a sério',
  testimonials: [
    {
      quote: 'Finalmente deixo de gerir jogos no WhatsApp. Abro a app, vejo o nível e entro.',
      name: 'Jogador · Algarve',
    },
    {
      quote: 'Os torneios ficam claros: data, preço, categorias e vagas antes de me inscrever.',
      name: 'Comunidade Padel1',
    },
    {
      quote: 'O Elo ajuda a encontrar parceiros certos — menos jogos desequilibrados.',
      name: 'Jogadora activa',
    },
  ],
  businessEyebrow: 'Padel1 for Business',
  businessTitle: 'Clubes e organizadores no mesmo ecossistema',
  businessClubsTitle: 'Clubes & resorts',
  businessClubsBody:
    'Light vs Full / Manager — torneios, bar, reservas e app jogador. Digitaliza a operação sem caos.',
  businessClubsCta: 'Ver página Clubes',
  businessOrgTitle: 'Organizadores',
  businessOrgBody: 'Tour SaaS Platinum–Bronze: quadros, inscritos, métricas e marca nos teus eventos.',
  businessOrgCta: 'Ir para Organizadores',
  storeEyebrow: 'Padel1 Store',
  storeTitle: 'Gear oficial para torneio',
  storeLead: 'Seleção de essenciais — protectores, grips e hidratação. Entrega e pickup no Algarve.',
  storeMockAlt: 'Marketplace na app Padel1',
  storeMockCaption: 'Marketplace na app',
  storeCtaTitle: 'Abrir a Padel1 Store',
  storeCtaButton: 'Loja',
  storeEssentials: [
    { name: '3K Carbon Protectors', detail: 'Protecção de raquete para torneio' },
    { name: 'Overgrips 4on', detail: 'Grip premium · packs x3' },
    { name: 'Electrólitos NDURANZ', detail: 'Hidratação em campo' },
  ],
  finalCtaTitle: 'Cria conta grátis. Joga já.',
  finalCtaLead: 'Consulta torneios sem login. Quando quiseres jogar — registo gratuito e estás dentro.',
  finalCtaExplore: 'Explorar torneios',
  footerTagline: 'Padel sem WhatsApp — Elo real, torneios públicos e Store oficial.',
  footerLegal: 'Legal & Business',
  footerHelpPrivacy: 'Ajuda / Privacidade',
  footerTournaments: 'Torneios',
}

const en: PlayerLandingCopy = {
  metaTitle: 'Padel1 — Padel without WhatsApp',
  metaDescription:
    'Padel1: real Elo, public tournaments without login, matchmaking and Store. Free signup — enter only when you play.',
  navTournaments: 'Tournaments',
  navFeatures: 'Features',
  navClubs: 'Clubs',
  navOrganizers: 'Organizers',
  navBlog: 'Blog',
  navStore: 'Store',
  navAria: 'Primary',
  menuAria: 'Menu',
  heroBadge: 'Padel1 · Free signup',
  heroTitle: 'Padel without WhatsApp.',
  heroTitleAccent: 'Real level. Clear tournaments.',
  heroLead:
    'Dynamic Elo, the right games and public tournaments you can browse without login — sign up only when you play.',
  ctaRegister: 'Create free account',
  ctaTournaments: 'See tournaments',
  heroMockAlt: 'Padel1 app Home screen with level highlighted',
  heroMockCaption: 'Padel1 app · Home · Visible level',
  socialEyebrow: 'Social proof',
  socialTitle: 'Real numbers from the Padel1 network',
  statPlayers: 'Registered players',
  statTournaments: 'Tournaments',
  statClubs: 'Partner clubs',
  tournamentsEyebrow: 'Upcoming tournaments',
  tournamentsTitle: 'Upcoming tournaments — no login',
  tournamentsLead:
    'Dates, venue, categories, prices and spots. Account only when you want to enter. The named entrants list is only available with an app account.',
  tournamentsAll: 'See all',
  tournamentsEmpty: 'No public tournaments open right now. Create an account to get notified.',
  venueTbd: 'Venue to confirm',
  priceOnRequest: 'On request',
  enrolledCount: 'entered',
  enrolledListHint: 'Entrants list only with an app account',
  featuresEyebrow: 'Features',
  featuresTitle: 'Everything you need — on your phone',
  features: [
    {
      title: 'Matchmaking without WhatsApp',
      body: 'Create or join games at your level. Push alerts when a player is missing nearby.',
    },
    {
      title: 'Live tournaments and results',
      body: 'Entries, draws, schedules and standings — all in the same app.',
    },
    {
      title: 'Rankings and community',
      body: 'Follow players, check rankings and compete with your real padel circle.',
    },
    {
      title: 'Gear marketplace',
      body: 'Buy and sell rackets and gear in the community — or go to the official Store.',
    },
  ],
  openInApp: 'Open in the app',
  levelEyebrow: 'Discover your level',
  levelTitle: 'Dynamic Elo. Visible level.',
  levelLead:
    'Your level updates after every validated match. Profile, reliability and history stay clear for partners and opponents — so you play with the right people.',
  levelBullets: [
    'Numeric level with reliability',
    'Matchmaking aligned to your Elo',
    'Tournament categories with real ranges',
  ],
  levelMockAlt: 'Profile with Elo level',
  levelMockCaption: 'Profile · Elo',
  howEyebrow: 'How it works',
  howTitle: 'Three steps to play better',
  howSteps: [
    {
      n: '01',
      title: 'Create a free account',
      body: 'Sign up in minutes with your phone. Email is contact only.',
    },
    {
      n: '02',
      title: 'Discover your level',
      body: 'Dynamic Elo from your matches. Profile and reliability always visible.',
    },
    {
      n: '03',
      title: 'Play and compete',
      body: 'Open games, public tournaments and results — without WhatsApp drama.',
    },
  ],
  communityEyebrow: 'Padel community',
  communityTitle: 'Built for people who play seriously',
  testimonials: [
    {
      quote: 'I finally stopped managing games on WhatsApp. I open the app, see the level and join.',
      name: 'Player · Algarve',
    },
    {
      quote: 'Tournaments are clear: date, price, categories and spots before I enter.',
      name: 'Padel1 community',
    },
    {
      quote: 'Elo helps find the right partners — fewer unbalanced games.',
      name: 'Active player',
    },
  ],
  businessEyebrow: 'Padel1 for Business',
  businessTitle: 'Clubs and organizers in the same ecosystem',
  businessClubsTitle: 'Clubs & resorts',
  businessClubsBody:
    'Light vs Full / Manager — tournaments, bar, bookings and player app. Digitise ops without the chaos.',
  businessClubsCta: 'See Clubs page',
  businessOrgTitle: 'Organizers',
  businessOrgBody: 'Tour SaaS Platinum–Bronze: draws, entries, metrics and brand on your events.',
  businessOrgCta: 'Go to Organizers',
  storeEyebrow: 'Padel1 Store',
  storeTitle: 'Official tournament gear',
  storeLead: 'Essentials selection — protectors, grips and hydration. Delivery and pickup in the Algarve.',
  storeMockAlt: 'Marketplace in the Padel1 app',
  storeMockCaption: 'In-app marketplace',
  storeCtaTitle: 'Open the Padel1 Store',
  storeCtaButton: 'Store',
  storeEssentials: [
    { name: '3K Carbon Protectors', detail: 'Racket protection for tournaments' },
    { name: 'Overgrips 4on', detail: 'Premium grip · packs x3' },
    { name: 'NDURANZ electrolytes', detail: 'Hydration on court' },
  ],
  finalCtaTitle: 'Create a free account. Play now.',
  finalCtaLead: 'Browse tournaments without login. When you want to play — free signup and you are in.',
  finalCtaExplore: 'Explore tournaments',
  footerTagline: 'Padel without WhatsApp — real Elo, public tournaments and official Store.',
  footerLegal: 'Legal & Business',
  footerHelpPrivacy: 'Help / Privacy',
  footerTournaments: 'Tournaments',
}

const es: PlayerLandingCopy = {
  metaTitle: 'Padel1 — Pádel sin WhatsApp',
  metaDescription:
    'Padel1: Elo real, torneos públicos sin login, matchmaking y Store. Registro gratis — inscríbete solo cuando vayas a jugar.',
  navTournaments: 'Torneos',
  navFeatures: 'Funciones',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navBlog: 'Blog',
  navStore: 'Tienda',
  navAria: 'Principal',
  menuAria: 'Menú',
  heroBadge: 'Padel1 · Registro gratis',
  heroTitle: 'Pádel sin WhatsApp.',
  heroTitleAccent: 'Nivel real. Torneos claros.',
  heroLead:
    'Elo dinámico, partidos adecuados y torneos públicos que puedes consultar sin login — regístrate solo cuando vayas a jugar.',
  ctaRegister: 'Crear cuenta gratis',
  ctaTournaments: 'Ver torneos',
  heroMockAlt: 'Pantalla Home de la app Padel1 con el nivel destacado',
  heroMockCaption: 'App Padel1 · Home · Nivel visible',
  socialEyebrow: 'Prueba social',
  socialTitle: 'Números reales de la red Padel1',
  statPlayers: 'Jugadores registrados',
  statTournaments: 'Torneos',
  statClubs: 'Clubes partners',
  tournamentsEyebrow: 'Próximos torneos',
  tournamentsTitle: 'Próximos torneos — sin login',
  tournamentsLead:
    'Fechas, sede, categorías, precios y plazas. Cuenta solo cuando quieras inscribirte. La lista nominal de inscritos solo está disponible con cuenta en la app.',
  tournamentsAll: 'Ver todos',
  tournamentsEmpty: 'No hay torneos públicos abiertos ahora. Crea una cuenta para que te avisen.',
  venueTbd: 'Sede por confirmar',
  priceOnRequest: 'Bajo consulta',
  enrolledCount: 'inscritos',
  enrolledListHint: 'Lista de inscritos solo con cuenta en la app',
  featuresEyebrow: 'Funciones',
  featuresTitle: 'Todo lo que necesitas — en el móvil',
  features: [
    {
      title: 'Matchmaking sin WhatsApp',
      body: 'Crea o únete a partidos de tu nivel. Alertas push cuando falta un jugador cerca.',
    },
    {
      title: 'Torneos y resultados en vivo',
      body: 'Inscripciones, cuadros, horarios y clasificaciones — todo en la misma app.',
    },
    {
      title: 'Rankings y comunidad',
      body: 'Sigue jugadores, mira rankings y compite con tu círculo real de pádel.',
    },
    {
      title: 'Marketplace de material',
      body: 'Compra y vende palas y material en la comunidad — o ve a la Store oficial.',
    },
  ],
  openInApp: 'Abrir en la app',
  levelEyebrow: 'Descubre tu nivel',
  levelTitle: 'Elo dinámico. Nivel visible.',
  levelLead:
    'Tu nivel se actualiza con cada partido validado. Perfil, fiabilidad e historial quedan claros para compañeros y rivales — para jugar con quien tiene sentido.',
  levelBullets: [
    'Nivel numérico con fiabilidad',
    'Matchmaking alineado a tu Elo',
    'Categorías de torneo con rangos reales',
  ],
  levelMockAlt: 'Perfil con nivel Elo',
  levelMockCaption: 'Perfil · Elo',
  howEyebrow: 'Cómo funciona',
  howTitle: 'Tres pasos para jugar mejor',
  howSteps: [
    {
      n: '01',
      title: 'Crea cuenta gratis',
      body: 'Registro en minutos con tu móvil. El email es solo contacto.',
    },
    {
      n: '02',
      title: 'Descubre tu nivel',
      body: 'Elo dinámico a partir de tus partidos. Perfil y fiabilidad siempre visibles.',
    },
    {
      n: '03',
      title: 'Juega y compite',
      body: 'Partidos abiertos, torneos públicos y resultados — sin drama de WhatsApp.',
    },
  ],
  communityEyebrow: 'Comunidad de pádel',
  communityTitle: 'Hecho para quien juega en serio',
  testimonials: [
    {
      quote: 'Por fin dejé de gestionar partidos en WhatsApp. Abro la app, veo el nivel y entro.',
      name: 'Jugador · Algarve',
    },
    {
      quote: 'Los torneos quedan claros: fecha, precio, categorías y plazas antes de inscribirme.',
      name: 'Comunidad Padel1',
    },
    {
      quote: 'El Elo ayuda a encontrar compañeros adecuados — menos partidos desequilibrados.',
      name: 'Jugadora activa',
    },
  ],
  businessEyebrow: 'Padel1 for Business',
  businessTitle: 'Clubes y organizadores en el mismo ecosistema',
  businessClubsTitle: 'Clubes & resorts',
  businessClubsBody:
    'Light vs Full / Manager — torneos, bar, reservas y app de jugadores. Digitaliza la operación sin caos.',
  businessClubsCta: 'Ver página Clubes',
  businessOrgTitle: 'Organizadores',
  businessOrgBody: 'Tour SaaS Platinum–Bronze: cuadros, inscritos, métricas y marca en tus eventos.',
  businessOrgCta: 'Ir a Organizadores',
  storeEyebrow: 'Padel1 Store',
  storeTitle: 'Material oficial para torneo',
  storeLead: 'Selección de esenciales — protectores, grips e hidratación. Entrega y pickup en el Algarve.',
  storeMockAlt: 'Marketplace en la app Padel1',
  storeMockCaption: 'Marketplace en la app',
  storeCtaTitle: 'Abrir la Padel1 Store',
  storeCtaButton: 'Tienda',
  storeEssentials: [
    { name: '3K Carbon Protectors', detail: 'Protección de pala para torneo' },
    { name: 'Overgrips 4on', detail: 'Grip premium · packs x3' },
    { name: 'Electrólitos NDURANZ', detail: 'Hidratación en pista' },
  ],
  finalCtaTitle: 'Crea cuenta gratis. Juega ya.',
  finalCtaLead: 'Consulta torneos sin login. Cuando quieras jugar — registro gratis y estás dentro.',
  finalCtaExplore: 'Explorar torneos',
  footerTagline: 'Pádel sin WhatsApp — Elo real, torneos públicos y Store oficial.',
  footerLegal: 'Legal & Business',
  footerHelpPrivacy: 'Ayuda / Privacidad',
  footerTournaments: 'Torneos',
}

const fr: PlayerLandingCopy = {
  metaTitle: 'Padel1 — Le padel sans WhatsApp',
  metaDescription:
    'Padel1 : Elo réel, tournois publics sans login, matchmaking et Store. Inscription gratuite — uniquement quand vous jouez.',
  navTournaments: 'Tournois',
  navFeatures: 'Fonctions',
  navClubs: 'Clubs',
  navOrganizers: 'Organisateurs',
  navBlog: 'Blog',
  navStore: 'Boutique',
  navAria: 'Principal',
  menuAria: 'Menu',
  heroBadge: 'Padel1 · Inscription gratuite',
  heroTitle: 'Le padel sans WhatsApp.',
  heroTitleAccent: 'Niveau réel. Tournois clairs.',
  heroLead:
    'Elo dynamique, bons matchs et tournois publics consultables sans login — inscrivez-vous seulement pour jouer.',
  ctaRegister: 'Créer un compte gratuit',
  ctaTournaments: 'Voir les tournois',
  heroMockAlt: 'Écran Home de l’app Padel1 avec le niveau mis en avant',
  heroMockCaption: 'App Padel1 · Home · Niveau visible',
  socialEyebrow: 'Preuve sociale',
  socialTitle: 'Chiffres réels du réseau Padel1',
  statPlayers: 'Joueurs inscrits',
  statTournaments: 'Tournois',
  statClubs: 'Clubs partenaires',
  tournamentsEyebrow: 'Prochains tournois',
  tournamentsTitle: 'Prochains tournois — sans login',
  tournamentsLead:
    'Dates, lieu, catégories, prix et places. Compte seulement pour s’inscrire. La liste nominative des inscrits n’est disponible qu’avec un compte app.',
  tournamentsAll: 'Voir tout',
  tournamentsEmpty: 'Aucun tournoi public ouvert pour le moment. Créez un compte pour être notifié.',
  venueTbd: 'Lieu à confirmer',
  priceOnRequest: 'Sur demande',
  enrolledCount: 'inscrits',
  enrolledListHint: 'Liste des inscrits uniquement avec un compte app',
  featuresEyebrow: 'Fonctions',
  featuresTitle: 'Tout ce qu’il faut — sur le téléphone',
  features: [
    {
      title: 'Matchmaking sans WhatsApp',
      body: 'Créez ou rejoignez des matchs à votre niveau. Alertes push quand un joueur manque près de vous.',
    },
    {
      title: 'Tournois et résultats en direct',
      body: 'Inscriptions, tableaux, horaires et classements — tout dans la même app.',
    },
    {
      title: 'Classements et communauté',
      body: 'Suivez des joueurs, consultez les classements et rivalisez dans votre cercle de padel.',
    },
    {
      title: 'Marketplace de matériel',
      body: 'Achetez et vendez raquettes et gear dans la communauté — ou allez sur le Store officiel.',
    },
  ],
  openInApp: 'Ouvrir dans l’app',
  levelEyebrow: 'Découvrez votre niveau',
  levelTitle: 'Elo dynamique. Niveau visible.',
  levelLead:
    'Votre niveau se met à jour à chaque match validé. Profil, fiabilité et historique restent clairs pour partenaires et adversaires — pour jouer avec les bonnes personnes.',
  levelBullets: [
    'Niveau numérique avec fiabilité',
    'Matchmaking aligné sur votre Elo',
    'Catégories de tournoi avec fourchettes réelles',
  ],
  levelMockAlt: 'Profil avec niveau Elo',
  levelMockCaption: 'Profil · Elo',
  howEyebrow: 'Comment ça marche',
  howTitle: 'Trois étapes pour mieux jouer',
  howSteps: [
    {
      n: '01',
      title: 'Créez un compte gratuit',
      body: 'Inscription en quelques minutes avec votre téléphone. L’email est uniquement un contact.',
    },
    {
      n: '02',
      title: 'Découvrez votre niveau',
      body: 'Elo dynamique à partir de vos matchs. Profil et fiabilité toujours visibles.',
    },
    {
      n: '03',
      title: 'Jouez et rivalisez',
      body: 'Matchs ouverts, tournois publics et résultats — sans le chaos WhatsApp.',
    },
  ],
  communityEyebrow: 'Communauté padel',
  communityTitle: 'Conçu pour ceux qui jouent sérieusement',
  testimonials: [
    {
      quote: 'J’ai enfin arrêté de gérer les matchs sur WhatsApp. J’ouvre l’app, je vois le niveau et je m’inscris.',
      name: 'Joueur · Algarve',
    },
    {
      quote: 'Les tournois sont clairs : date, prix, catégories et places avant de m’inscrire.',
      name: 'Communauté Padel1',
    },
    {
      quote: 'L’Elo aide à trouver les bons partenaires — moins de matchs déséquilibrés.',
      name: 'Joueuse active',
    },
  ],
  businessEyebrow: 'Padel1 for Business',
  businessTitle: 'Clubs et organisateurs dans le même écosystème',
  businessClubsTitle: 'Clubs & resorts',
  businessClubsBody:
    'Light vs Full / Manager — tournois, bar, réservations et app joueur. Digitalisez l’opération sans chaos.',
  businessClubsCta: 'Voir la page Clubs',
  businessOrgTitle: 'Organisateurs',
  businessOrgBody: 'Tour SaaS Platinum–Bronze : tableaux, inscrits, métriques et marque sur vos événements.',
  businessOrgCta: 'Aller aux Organisateurs',
  storeEyebrow: 'Padel1 Store',
  storeTitle: 'Équipement officiel de tournoi',
  storeLead: 'Sélection d’essentiels — protecteurs, grips et hydratation. Livraison et pickup en Algarve.',
  storeMockAlt: 'Marketplace dans l’app Padel1',
  storeMockCaption: 'Marketplace dans l’app',
  storeCtaTitle: 'Ouvrir le Padel1 Store',
  storeCtaButton: 'Boutique',
  storeEssentials: [
    { name: '3K Carbon Protectors', detail: 'Protection de raquette pour tournoi' },
    { name: 'Overgrips 4on', detail: 'Grip premium · packs x3' },
    { name: 'Électrolytes NDURANZ', detail: 'Hydratation sur le terrain' },
  ],
  finalCtaTitle: 'Créez un compte gratuit. Jouez maintenant.',
  finalCtaLead: 'Consultez les tournois sans login. Quand vous voulez jouer — inscription gratuite et c’est parti.',
  finalCtaExplore: 'Explorer les tournois',
  footerTagline: 'Le padel sans WhatsApp — Elo réel, tournois publics et Store officiel.',
  footerLegal: 'Legal & Business',
  footerHelpPrivacy: 'Aide / Confidentialité',
  footerTournaments: 'Tournois',
}

const BY_LANG: Record<Language, PlayerLandingCopy> = { pt, en, es, fr }

export function getPlayerLandingCopy(lang: Language): PlayerLandingCopy {
  return BY_LANG[lang] || pt
}

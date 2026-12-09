import type { Language } from './translations'

export type ClubsFeatureRow = {
  title: string
  benefit: string
}

export type ClubsFaqItem = {
  q: string
  a: string
}

export type ClubsModuleCopy = {
  title: string
  text: string
}

export type ClubsLandingCopy = {
  metaTitle: string
  metaDescription: string
  navHome: string
  navClubs: string
  navOrganizers: string
  navLogin: string
  navFeatures: string
  navModules: string
  navPlans: string
  navFaq: string
  navDemo: string
  heroEyebrow: string
  heroTitle: string
  heroLead: string
  ctaDemo: string
  ctaFeatures: string
  mockupCaption: string
  mockupAlt: string
  featuresEyebrow: string
  featuresTitle: string
  featuresLead: string
  featuresColFeature: string
  featuresColBenefit: string
  features: ClubsFeatureRow[]
  caseEyebrow: string
  caseTitle: string
  caseLead: string
  casePartner: string
  casePartnerUrl: string
  caseQuote: string
  caseQuoteAuthor: string
  caseQuoteRole: string
  caseStats: { label: string; value: string; note?: string }[]
  casePhotoAlt1: string
  casePhotoAlt2: string
  casePlaceholderNote: string
  formEyebrow: string
  formTitle: string
  formLead: string
  formName: string
  formEmail: string
  formClub: string
  formCountry: string
  formCourts: string
  formPhone: string
  formPhoneOptional: string
  formSubmit: string
  formSending: string
  formSuccess: string
  formError: string
  formPrivacy: string
  plansEyebrow: string
  plansTitle: string
  plansLead: string
  plansMonthly: string
  plansAnnual: string
  plansVat: string
  plansCtaLight: string
  plansCtaFull: string
  plansRecommended: string
  hubModulesEyebrow: string
  hubModulesTitle: string
  hubModulesLead: string
  hubModulesNote: string
  modulesEyebrow: string
  modulesTitle: string
  modulesLead: string
  modules: ClubsModuleCopy[]
  smartEyebrow: string
  smartTitle: string
  smartLead: string
  smartBullets: string[]
  smartCta: string
  smartLiveLabel: string
  smartTeamA: string
  smartTeamB: string
  smartSetLabel: string
  installEyebrow: string
  installTitle: string
  installLead: string
  installSteps: { title: string; text: string }[]
  supportEyebrow: string
  supportTitle: string
  supportLead: string
  supportItems: { title: string; text: string }[]
  faqEyebrow: string
  faqTitle: string
  faqLead: string
  faq: ClubsFaqItem[]
  footerTagline: string
  footerLinks: string
  footerContact: string
  footerPlayers: string
  footerHelp: string
  footerStore: string
  footerRights: string
}

const MODULES_PT: ClubsModuleCopy[] = [
  {
    title: 'Reservas online',
    text:
      'Grelha de horários por campo (90/120 min, peak/off-peak), reservas feitas pelo jogador na app ou pela receção no Manager. Bloqueios para manutenção, torneios e aulas. Fim do mapa em papel e do WhatsApp «há campo livre?». Confirmações e lembretes reduzem no-shows.',
  },
  {
    title: 'Gestão de campos',
    text:
      'Campos indoor/outdoor com preços, iluminação, slots e disponibilidade. Vês ocupação em tempo real e redistribuires jogos de torneio ou aulas sem conflitos. Ideal para clubs com 2–12+ campos e horários longos.',
  },
  {
    title: 'Pagamentos & sócios',
    text:
      'Preços membro vs não-membro, pagamento no clube ou online, planos de sócio (mensal/semestral/anual) e histórico de transacções. Menos contas abertas e menos discussão na receção sobre «quanto é» e «já paguei».',
  },
  {
    title: 'Torneios & Tour',
    text:
      'Pack Torneios activa Tour + Manager Lite: americanos, grupos, eliminatórias, ligas e club league. Inscrições online, quadros, live e resultados ligados à app dos jogadores. O clube organiza no mesmo ecossistema onde a comunidade já joga.',
  },
  {
    title: 'Base de jogadores (CRM)',
    text:
      'Contactos, níveis, histórico de jogos/torneios, clubes favoritos e comunicação. Importação quando faz sentido. A receção deixa de depender de listas Excel e grupos de WhatsApp perdidos.',
  },
  {
    title: 'ELO, níveis & rankings',
    text:
      'Nível numérico com histórico, matchmaking mais justo em jogos abertos e rankings por clube (ex. APC) + global. Os jogadores vêem evolução; o clube usa o nível para categorias de torneio e aulas.',
  },
  {
    title: 'Rewards & fidelização',
    text:
      'Regras de pontos, catálogo de prémios e resgates. Liga actividade (jogos, torneios, bar) a benefícios concretos — jogadores voltam e gastam no snack-bar. Configurável por clube.',
  },
  {
    title: 'Aulas & academia',
    text:
      'Tipos de aula, packs de créditos, coaches, inscrição e presença. Sem folhas soltas: o aluno vê horários na app; o clube controla ocupação dos campos de treino e packs activos.',
  },
  {
    title: 'Bar QR (add-on)',
    text:
      'Menu público com QR, pedidos, contas e relatórios de bar. Add-on sobre Light ou Full — não substitui o Manager; acrescenta receita de restauração ligada à mesma base de jogadores/rewards.',
  },
  {
    title: 'App jogador padel1.app',
    text:
      'PWA: reservas (quando o pack inclui), torneios, ELO, comunidade, marketplace e Store. Light = experiência lite; Full = app completa. Menos fricção na receção porque o jogador resolve no telemóvel.',
  },
  {
    title: 'Staff & permissões',
    text:
      'Acessos por papel (receção, coach, admin). Separação clara entre operação do dia e configuração sensível (preços, packs, staff). Formação incluída no onboarding.',
  },
  {
    title: 'Relatórios & métricas',
    text:
      'Ocupação por campo/hora, volume de reservas, actividade de torneios, bar e membros. Decisões com números — não «feeling» da sexta-feira. Exportação e visão Hub para o owner.',
  },
]

const MODULES_EN: ClubsModuleCopy[] = [
  {
    title: 'Online bookings',
    text:
      'Per-court timetable (90/120 min, peak/off-peak), bookings by the player in the app or by reception in Manager. Holds for maintenance, tournaments and classes. End of paper grids and «any court free?» WhatsApp. Confirmations and reminders cut no-shows.',
  },
  {
    title: 'Court management',
    text:
      'Indoor/outdoor courts with pricing, lights, slots and availability. Live occupancy and conflict-free tournament/class scheduling. Built for clubs with 2–12+ courts and long opening hours.',
  },
  {
    title: 'Payments & memberships',
    text:
      'Member vs guest pricing, pay-at-club or online, membership plans (monthly/semi-annual/annual) and transaction history. Fewer open tabs and fewer front-desk arguments about «how much» and «I already paid».',
  },
  {
    title: 'Tournaments & Tour',
    text:
      'Tournaments pack unlocks Tour + Manager Lite: Americanos, groups, knockouts, leagues and club league. Online entries, draws, live and results synced to the player app — same ecosystem the community already uses.',
  },
  {
    title: 'Players database (CRM)',
    text:
      'Contacts, levels, match/tournament history, favourite clubs and outreach. Import when useful. Reception stops living in spreadsheets and lost WhatsApp groups.',
  },
  {
    title: 'ELO, levels & rankings',
    text:
      'Numeric level with history, fairer matchmaking for open games, and club rankings (e.g. APC) + global. Players see progress; the club uses level for tournament categories and coaching.',
  },
  {
    title: 'Rewards & loyalty',
    text:
      'Point rules, prize catalog and redemptions. Tie activity (matches, tournaments, bar) to concrete benefits — players return and spend at the snack bar. Configurable per club.',
  },
  {
    title: 'Coaching & academy',
    text:
      'Class types, credit packs, coaches, enrolment and attendance. No loose sheets: students see schedules in the app; the club controls training-court occupancy and active packs.',
  },
  {
    title: 'Bar QR (add-on)',
    text:
      'Public QR menu, orders, tabs and bar reports. Add-on on Light or Full — does not replace Manager; adds F&B revenue linked to the same players/rewards base.',
  },
  {
    title: 'Player app padel1.app',
    text:
      'PWA: bookings (when pack includes), tournaments, ELO, community, marketplace and Store. Light = lite experience; Full = complete app. Less front-desk friction because players self-serve on their phone.',
  },
  {
    title: 'Staff & permissions',
    text:
      'Role-based access (reception, coach, admin). Clear split between day-to-day ops and sensitive config (pricing, packs, staff). Training included in onboarding.',
  },
  {
    title: 'Reports & metrics',
    text:
      'Occupancy by court/hour, booking volume, tournament activity, bar and memberships. Decisions from numbers — not Friday «feeling». Export and Hub view for the owner.',
  },
]

const FAQ_PT: ClubsFaqItem[] = [
  {
    q: 'Substituem o nosso software de reservas actual?',
    a: 'Depende do pack. Com Padel1 Full / Manager, sim: reservas de campos, academia, staff, membros e métricas ficam no Manager — o objectivo é digitalizar a operação num só sítio e retirar o software concorrente de reservas. Com Padel1 Light, NÃO precisas de substituir o sistema de reservas: manténs o que já usas na receção e acrescentas Tour + Manager Lite (torneios, jogadores, métricas, sponsors) + app Player Light + Bar QR opcional. Na demo mapeamos o teu fluxo actual (WhatsApp, Excel, Playtomic, etc.) e dizemos claramente Light vs Full — sem pressão para «rip and replace» se não fizer sentido.',
  },
  {
    q: 'Qual a diferença entre Light, Full / Manager e módulos avulso?',
    a: 'Light (~69,90€/mês indicativo) = Tour + Manager Lite + app jogador lite; ideal se já tens reservas noutro sítio. Full / Manager (~129€/mês) = Manager completo (campos, reservas, academia, staff) + app jogador completa + Tour. Módulos avulso do Hub: Torneios (⇒ sempre Manager Lite, ~39,90€), Manager Full (~69,90€) e Bar QR add-on (~39,90€). Regra de produto: Torneios activa sempre Manager Lite; Bar é add-on sobre Lite/Full; Manager Full só no pack completo. Preços do catálogo Hub sem IVA; confirmação na demo.',
  },
  {
    q: 'Quanto tempo até o clube estar a funcionar?',
    a: 'Clubes típicos (3–8 campos) ficam operacionais em dias a poucas semanas após a demo e o contrato — não é um projecto de 6 meses. O prazo depende de: número de campos e grelhas de preços; se importamos jogadores/sócios; se activamos academia e bar; e disponibilidade da tua equipa para formação (receção + 1 admin). Onboarding inclui discovery, configuração (campos, staff, packs, branding), go-live assistido e suporte nos primeiros dias. Smart Courts (hardware) é timeline à parte, sob consulta.',
  },
  {
    q: 'Os jogadores precisam da app Padel1?',
    a: 'Para tirar partido do ecossistema, sim — padel1.app é uma PWA (instala no telemóvel sem App Store). Com Full, o jogador reserva, vê torneios, nível ELO, comunidade e rewards. Com Light, a experiência lite cobre torneios/resultados e comunidade ligada ao Tour. A receção continua a poder reservar no Manager para quem chega sem telemóvel. Jogadores novos podem criar conta no fluxo de inscrição/torneio; níveis base podem ser pedidos antes de concluir certos fluxos competitivos.',
  },
  {
    q: 'Como funcionam pagamentos, sócios e facturação?',
    a: 'No Manager configuras preços por duração/peak, descontos de sócio e métodos (pagamento no clube e/ou online conforme o setup). Planos de sócio (mensal, semestral, anual, família, etc.) ficam no CRM do clube. A facturação SaaS da Padel1 (subscrição Light/Full/módulos) é separada — preços indicativos na landing, contrato e IVA na demo/proposta. Não misturamos a quota SaaS com o dinheiro das reservas dos jogadores no teu clube.',
  },
  {
    q: 'Há fidelização ou contrato mínimo?',
    a: 'Os preços na landing são indicativos (mensal ou anual, sem IVA). Os termos concretos (período, renovação, cancelamento, hardware Smart Courts) fecham-se na proposta após a demo — não escondemos «lock-in» na página. Preferimos onboarding sério e clube em produção (como o APC) a contratos agressivos. Se mudares de Light para Full (ou vice-versa), tratamos upgrade/downgrade na conversa comercial com a equipa Padel1.',
  },
  {
    q: 'O que inclui a instalação e o suporte?',
    a: 'Instalação: kick-off, checklist, configuração de campos/preços/staff, importação quando útil, formação da receção e coaches, go-live. Suporte contínuo: WhatsApp +351 969 365 059 e info@padel1.app em horário útil; centro de ajuda em padel1.app/help; actualizações da app e do Manager sem reinstalação. Clubes em produção (ex. Albufeira Padel Clube) têm acompanhamento operacional — não ficam sozinhos após o login inicial.',
  },
  {
    q: 'Smart Courts — o que é e quando faz sentido?',
    a: 'Smart Courts é a camada de experiência em campo: placares digitais por campo, ecrãs de informação no clube e botões de pontuação, ligados a torneios/resultados Padel1. É sob consulta (hardware + integração), normalmente depois de Light ou Full estarem estáveis. Faz sentido em clubs/resorts que querem elevar a experiência do atleta e o visual do espaço — não é obrigatório para reservas ou torneios softwares-only.',
  },
  {
    q: 'Organizadores independentes vs clube físico — qual a página certa?',
    a: 'Esta landing (/clubes|/clubs) é para clubes e resorts com campos físicos: Manager, reservas, academia, bar, comunidade do clube. Organizadores sem clube (ou só Tour) usam a página Organizadores / Tour SaaS (compra directa Stripe Platinum→Bronze). Um clube pode ter ambos: Full/Light para a casa + Tour para eventos. Na dúvida, agenda a demo e dizemos qual o pack — APC é o case público de clube em produção.',
  },
  {
    q: 'Podemos ver um case real antes de decidir?',
    a: 'Sim. O Albufeira Padel Clube (albufeirapadelclube.pt) é parceiro público em produção com Padel1 Manager + Tour + app jogadores. Na landing mostramos fotos do espaço e números da operação na plataforma (campos, jogadores ligados, reservas registadas, torneios). Na demo podemos aprofundar fluxos de receção, torneios semanais e o que mudou vs WhatsApp/mapas em papel. Testemunho completo sob pedido.',
  },
]

const FAQ_EN: ClubsFaqItem[] = [
  {
    q: 'Do you replace our current booking software?',
    a: 'It depends on the pack. With Padel1 Full / Manager, yes: court bookings, academy, staff, members and metrics live in Manager — the goal is one stack and retiring competing booking software. With Padel1 Light, you do NOT need to replace bookings: keep what reception already uses and add Tour + Manager Lite (tournaments, players, metrics, sponsors) + Player Light app + optional Bar QR. In the demo we map your current flow (WhatsApp, Excel, Playtomic, etc.) and recommend Light vs Full clearly — no forced rip-and-replace.',
  },
  {
    q: 'What is the difference between Light, Full / Manager and à-la-carte modules?',
    a: 'Light (~€69.90/mo indicative) = Tour + Manager Lite + player lite app — ideal if you already have bookings elsewhere. Full / Manager (~€129/mo) = full Manager (courts, bookings, academy, staff) + complete player app + Tour. Hub à-la-carte modules: Tournaments (always unlocks Manager Lite, ~€39.90), Manager Full (~€69.90) and Bar QR add-on (~€39.90). Product rule: Tournaments ⇒ Manager Lite; Bar is an add-on on Lite/Full; Manager Full only in the complete pack. Hub catalogue prices ex-VAT; confirmed in the demo.',
  },
  {
    q: 'How long until the club is live?',
    a: 'Typical clubs (3–8 courts) go live in days to a few weeks after demo and contract — not a six-month project. Timeline depends on: court count and price grids; whether we import players/members; academy and bar activation; and your team’s availability for training (reception + one admin). Onboarding includes discovery, configuration (courts, staff, packs, branding), assisted go-live and support in the first days. Smart Courts (hardware) is a separate timeline, on request.',
  },
  {
    q: 'Do players need the Padel1 app?',
    a: 'To get the full ecosystem value, yes — padel1.app is a PWA (install on the phone without an App Store). With Full, players book, see tournaments, ELO, community and rewards. With Light, the lite experience covers tournaments/results and community tied to Tour. Reception can still book in Manager for walk-ins without a phone. New players can create an account in entry/tournament flows; base level questions may be required before some competitive flows.',
  },
  {
    q: 'How do payments, memberships and billing work?',
    a: 'In Manager you set duration/peak pricing, member discounts and methods (pay at club and/or online per setup). Membership plans (monthly, semi-annual, annual, family, etc.) live in the club CRM. Padel1 SaaS billing (Light/Full/modules subscription) is separate — indicative prices on the landing, contract and VAT in the demo/proposal. We do not mix the SaaS fee with player booking money at your club.',
  },
  {
    q: 'Is there a lock-in or minimum term?',
    a: 'Landing prices are indicative (monthly or annual, ex-VAT). Concrete terms (period, renewal, cancellation, Smart Courts hardware) are set in the proposal after the demo — we do not hide lock-in on the page. We prefer serious onboarding and clubs in production (like APC) over aggressive contracts. Light↔Full changes are handled commercially with the Padel1 team.',
  },
  {
    q: 'What does setup and support include?',
    a: 'Setup: kick-off, checklist, courts/pricing/staff configuration, import when useful, reception and coach training, go-live. Ongoing support: WhatsApp +351 969 365 059 and info@padel1.app on business hours; help center at padel1.app/help; player-app and Manager updates without reinstalling. Live clubs (e.g. Albufeira Padel Clube) get operational follow-up — you are not left alone after the first login.',
  },
  {
    q: 'What are Smart Courts and when do they make sense?',
    a: 'Smart Courts is the on-court experience layer: per-court digital scoreboards, club info screens and scoring buttons, linked to Padel1 tournaments/results. On request (hardware + integration), usually after Light or Full is stable. It fits clubs/resorts that want to elevate athlete experience and venue look — not required for software-only bookings or tournaments.',
  },
  {
    q: 'Independent organizers vs physical club — which page?',
    a: 'This landing (/clubes|/clubs) is for clubs and resorts with physical courts: Manager, bookings, academy, bar, club community. Organizers without a club (or Tour-only) use the Organizers / Tour SaaS page (direct Stripe Platinum→Bronze). A club can have both: Full/Light for the house + Tour for events. When unsure, book the demo — APC is the public live club case.',
  },
  {
    q: 'Can we see a real case before deciding?',
    a: 'Yes. Albufeira Padel Clube (albufeirapadelclube.pt) is a public partner live on Padel1 Manager + Tour + player app. The landing shows venue photos and platform ops figures (courts, linked players, bookings logged, tournaments). In the demo we can go deeper on reception flows, weekly tournaments and what changed vs WhatsApp/paper grids. Full testimonial on request.',
  },
]

const MODULES_ES: ClubsModuleCopy[] = [
  {
    title: 'Reservas online',
    text:
      'Cuadrícula de horarios por pista (90/120 min, peak/off-peak), reservas hechas por el jugador en la app o por recepción en Manager. Bloqueos para mantenimiento, torneos y clases. Fin del mapa en papel y del WhatsApp «¿hay pista libre?». Confirmaciones y recordatorios reducen los no-shows.',
  },
  {
    title: 'Gestión de pistas',
    text:
      'Pistas indoor/outdoor con precios, iluminación, slots y disponibilidad. Ves ocupación en tiempo real y redistribuyes partidos de torneo o clases sin conflictos. Ideal para clubs con 2–12+ pistas y horarios largos.',
  },
  {
    title: 'Pagos y socios',
    text:
      'Precios socio vs no socio, pago en el club o online, planes de socio (mensual/semestral/anual) e historial de transacciones. Menos cuentas abiertas y menos discusión en recepción sobre «cuánto es» y «ya pagué».',
  },
  {
    title: 'Torneos y Tour',
    text:
      'El pack Torneos activa Tour + Manager Lite: americanos, grupos, eliminatorias, ligas y club league. Inscripciones online, cuadros, live y resultados ligados a la app de los jugadores. El club organiza en el mismo ecosistema donde la comunidad ya juega.',
  },
  {
    title: 'Base de jugadores (CRM)',
    text:
      'Contactos, niveles, historial de partidos/torneos, clubs favoritos y comunicación. Importación cuando tiene sentido. La recepción deja de depender de listas Excel y grupos de WhatsApp perdidos.',
  },
  {
    title: 'ELO, niveles y rankings',
    text:
      'Nivel numérico con historial, matchmaking más justo en partidos abiertos y rankings por club (ej. APC) + global. Los jugadores ven su evolución; el club usa el nivel para categorías de torneo y clases.',
  },
  {
    title: 'Rewards y fidelización',
    text:
      'Reglas de puntos, catálogo de premios y canjes. Vincula actividad (partidos, torneos, bar) a beneficios concretos — los jugadores vuelven y gastan en el snack-bar. Configurable por club.',
  },
  {
    title: 'Clases y academia',
    text:
      'Tipos de clase, packs de créditos, coaches, inscripción y asistencia. Sin hojas sueltas: el alumno ve horarios en la app; el club controla la ocupación de las pistas de entrenamiento y los packs activos.',
  },
  {
    title: 'Bar QR (add-on)',
    text:
      'Menú público con QR, pedidos, cuentas e informes de bar. Add-on sobre Light o Full — no sustituye Manager; añade ingresos de restauración ligados a la misma base de jugadores/rewards.',
  },
  {
    title: 'App jugador padel1.app',
    text:
      'PWA: reservas (cuando el pack las incluye), torneos, ELO, comunidad, marketplace y Store. Light = experiencia lite; Full = app completa. Menos fricción en recepción porque el jugador se gestiona en el móvil.',
  },
  {
    title: 'Staff y permisos',
    text:
      'Accesos por rol (recepción, coach, admin). Separación clara entre la operación del día y la configuración sensible (precios, packs, staff). Formación incluida en el onboarding.',
  },
  {
    title: 'Informes y métricas',
    text:
      'Ocupación por pista/hora, volumen de reservas, actividad de torneos, bar y socios. Decisiones con números — no «feeling» del viernes. Exportación y vista Hub para el owner.',
  },
]

const MODULES_FR: ClubsModuleCopy[] = [
  {
    title: 'Réservations en ligne',
    text:
      'Grille horaires par terrain (90/120 min, peak/off-peak), réservations par le joueur dans l’app ou par la réception dans Manager. Blocages pour maintenance, tournois et cours. Fin des grilles papier et du WhatsApp « y a-t-il un terrain libre ? ». Confirmations et rappels réduisent les no-shows.',
  },
  {
    title: 'Gestion des terrains',
    text:
      'Terrains indoor/outdoor avec tarifs, éclairage, créneaux et disponibilité. Occupancy en temps réel et planification tournois/cours sans conflits. Idéal pour les clubs avec 2–12+ terrains et de longues plages d’ouverture.',
  },
  {
    title: 'Paiements et adhésions',
    text:
      'Tarifs membre vs non-membre, paiement au club ou en ligne, formules d’adhésion (mensuel/semestriel/annuel) et historique des transactions. Moins de comptes ouverts et moins de discussions à la réception sur « combien » et « j’ai déjà payé ».',
  },
  {
    title: 'Tournois et Tour',
    text:
      'Le pack Tournois active Tour + Manager Lite : américains, poules, tableaux, ligues et club league. Inscriptions en ligne, tirages, live et résultats liés à l’app joueurs. Le club organise dans le même écosystème où la communauté joue déjà.',
  },
  {
    title: 'Base joueurs (CRM)',
    text:
      'Contacts, niveaux, historique matchs/tournois, clubs favoris et communication. Import quand c’est utile. La réception arrête de vivre dans Excel et des groupes WhatsApp perdus.',
  },
  {
    title: 'ELO, niveaux et classements',
    text:
      'Niveau numérique avec historique, matchmaking plus juste pour les parties ouvertes, et classements club (ex. APC) + global. Les joueurs voient leur progression ; le club utilise le niveau pour les catégories de tournoi et les cours.',
  },
  {
    title: 'Rewards et fidélisation',
    text:
      'Règles de points, catalogue de récompenses et échanges. Lie l’activité (matchs, tournois, bar) à des avantages concrets — les joueurs reviennent et consomment au snack-bar. Configurable par club.',
  },
  {
    title: 'Cours et académie',
    text:
      'Types de cours, packs de crédits, coaches, inscription et présence. Plus de feuilles volantes : l’élève voit les horaires dans l’app ; le club contrôle l’occupation des terrains d’entraînement et les packs actifs.',
  },
  {
    title: 'Bar QR (add-on)',
    text:
      'Menu public avec QR, commandes, notes et rapports de bar. Add-on sur Light ou Full — ne remplace pas Manager ; ajoute du chiffre d’affaires restauration lié à la même base joueurs/rewards.',
  },
  {
    title: 'App joueur padel1.app',
    text:
      'PWA : réservations (quand le pack les inclut), tournois, ELO, communauté, marketplace et Store. Light = expérience lite ; Full = app complète. Moins de friction à la réception car le joueur se débrouille sur son téléphone.',
  },
  {
    title: 'Staff et permissions',
    text:
      'Accès par rôle (réception, coach, admin). Séparation claire entre l’opération du jour et la configuration sensible (tarifs, packs, staff). Formation incluse dans l’onboarding.',
  },
  {
    title: 'Rapports et métriques',
    text:
      'Occupation par terrain/heure, volume de réservations, activité tournois, bar et adhésions. Décisions chiffrées — pas le « feeling » du vendredi. Export et vue Hub pour le propriétaire.',
  },
]

const FAQ_ES: ClubsFaqItem[] = [
  {
    q: '¿Sustituyen nuestro software de reservas actual?',
    a: 'Depende del pack. Con Padel1 Full / Manager, sí: reservas de pistas, academia, staff, socios y métricas viven en Manager — el objetivo es digitalizar la operación en un solo sitio y retirar el software de reservas competidor. Con Padel1 Light, NO necesitas sustituir el sistema de reservas: mantienes lo que ya usas en recepción y añades Tour + Manager Lite (torneos, jugadores, métricas, sponsors) + app Player Light + Bar QR opcional. En la demo mapeamos tu flujo actual (WhatsApp, Excel, Playtomic, etc.) y recomendamos Light vs Full con claridad — sin presión de «rip and replace» si no tiene sentido.',
  },
  {
    q: '¿Cuál es la diferencia entre Light, Full / Manager y módulos sueltos?',
    a: 'Light (~69,90€/mes indicativo) = Tour + Manager Lite + app jugador lite; ideal si ya tienes reservas en otro sitio. Full / Manager (~129€/mes) = Manager completo (pistas, reservas, academia, staff) + app jugador completa + Tour. Módulos sueltos del Hub: Torneos (⇒ siempre Manager Lite, ~39,90€), Manager Full (~69,90€) y Bar QR add-on (~39,90€). Regla de producto: Torneos activa siempre Manager Lite; Bar es add-on sobre Lite/Full; Manager Full solo en el pack completo. Precios del catálogo Hub sin IVA; confirmación en la demo.',
  },
  {
    q: '¿Cuánto tarda el club en estar operativo?',
    a: 'Clubs típicos (3–8 pistas) quedan operativos en días a pocas semanas tras la demo y el contrato — no es un proyecto de 6 meses. El plazo depende de: número de pistas y grillas de precios; si importamos jugadores/socios; si activamos academia y bar; y disponibilidad de tu equipo para formación (recepción + 1 admin). El onboarding incluye discovery, configuración (pistas, staff, packs, branding), go-live asistido y soporte los primeros días. Smart Courts (hardware) es un timeline aparte, bajo consulta.',
  },
  {
    q: '¿Los jugadores necesitan la app Padel1?',
    a: 'Para aprovechar el ecosistema, sí — padel1.app es una PWA (se instala en el móvil sin App Store). Con Full, el jugador reserva, ve torneos, nivel ELO, comunidad y rewards. Con Light, la experiencia lite cubre torneos/resultados y comunidad ligada a Tour. La recepción puede seguir reservando en Manager para quien llega sin móvil. Jugadores nuevos pueden crear cuenta en el flujo de inscripción/torneo; pueden pedirse niveles base antes de ciertos flujos competitivos.',
  },
  {
    q: '¿Cómo funcionan pagos, socios y facturación?',
    a: 'En Manager configuras precios por duración/peak, descuentos de socio y métodos (pago en el club y/o online según el setup). Planes de socio (mensual, semestral, anual, familia, etc.) viven en el CRM del club. La facturación SaaS de Padel1 (suscripción Light/Full/módulos) es separada — precios indicativos en la landing, contrato e IVA en la demo/propuesta. No mezclamos la cuota SaaS con el dinero de las reservas de los jugadores en tu club.',
  },
  {
    q: '¿Hay fidelización o contrato mínimo?',
    a: 'Los precios en la landing son indicativos (mensual o anual, sin IVA). Los términos concretos (periodo, renovación, cancelación, hardware Smart Courts) se cierran en la propuesta tras la demo — no ocultamos «lock-in» en la página. Preferimos un onboarding serio y clubs en producción (como el APC) a contratos agresivos. Si pasas de Light a Full (o viceversa), tratamos el upgrade/downgrade en la conversación comercial con el equipo Padel1.',
  },
  {
    q: '¿Qué incluye la instalación y el soporte?',
    a: 'Instalación: kick-off, checklist, configuración de pistas/precios/staff, importación cuando es útil, formación de recepción y coaches, go-live. Soporte continuo: WhatsApp +351 969 365 059 e info@padel1.app en horario laboral; centro de ayuda en padel1.app/help; actualizaciones de la app y de Manager sin reinstalación. Clubs en producción (ej. Albufeira Padel Clube) tienen seguimiento operativo — no se quedan solos tras el primer login.',
  },
  {
    q: 'Smart Courts — ¿qué es y cuándo tiene sentido?',
    a: 'Smart Courts es la capa de experiencia en pista: marcadores digitales por pista, pantallas de información en el club y botones de puntuación, ligados a torneos/resultados Padel1. Bajo consulta (hardware + integración), normalmente después de que Light o Full estén estables. Tiene sentido en clubs/resorts que quieren elevar la experiencia del atleta y el visual del espacio — no es obligatorio para reservas o torneos solo software.',
  },
  {
    q: 'Organizadores independientes vs club físico — ¿qué página?',
    a: 'Esta landing (/clubes|/clubs) es para clubs y resorts con pistas físicas: Manager, reservas, academia, bar, comunidad del club. Organizadores sin club (o solo Tour) usan la página Organizadores / Tour SaaS (compra directa Stripe Platinum→Bronze). Un club puede tener ambos: Full/Light para la casa + Tour para eventos. En caso de duda, agenda la demo — APC es el case público de club en producción.',
  },
  {
    q: '¿Podemos ver un case real antes de decidir?',
    a: 'Sí. Albufeira Padel Clube (albufeirapadelclube.pt) es partner público en producción con Padel1 Manager + Tour + app jugadores. En la landing mostramos fotos del espacio y números de la operación en la plataforma (pistas, jugadores vinculados, reservas registradas, torneos). En la demo podemos profundizar en flujos de recepción, torneos semanales y lo que cambió vs WhatsApp/mapas en papel. Testimonio completo bajo petición.',
  },
]

const FAQ_FR: ClubsFaqItem[] = [
  {
    q: 'Remplacez-vous notre logiciel de réservation actuel ?',
    a: 'Cela dépend du pack. Avec Padel1 Full / Manager, oui : réservations de terrains, académie, staff, adhérents et métriques vivent dans Manager — l’objectif est de digitaliser l’opération en un seul endroit et de retirer le logiciel de réservation concurrent. Avec Padel1 Light, vous n’avez PAS besoin de remplacer les réservations : gardez ce que la réception utilise déjà et ajoutez Tour + Manager Lite (tournois, joueurs, métriques, sponsors) + app Player Light + Bar QR optionnel. En démo nous cartographions votre flux actuel (WhatsApp, Excel, Playtomic, etc.) et recommandons Light vs Full clairement — sans rip-and-replace forcé.',
  },
  {
    q: 'Quelle est la différence entre Light, Full / Manager et les modules à la carte ?',
    a: 'Light (~69,90€/mois indicatif) = Tour + Manager Lite + app joueur lite — idéal si vous avez déjà des réservations ailleurs. Full / Manager (~129€/mois) = Manager complet (terrains, réservations, académie, staff) + app joueur complète + Tour. Modules Hub à la carte : Tournois (⇒ active toujours Manager Lite, ~39,90€), Manager Full (~69,90€) et Bar QR add-on (~39,90€). Règle produit : Tournois ⇒ Manager Lite ; Bar est un add-on sur Lite/Full ; Manager Full uniquement dans le pack complet. Prix catalogue Hub hors TVA ; confirmation en démo.',
  },
  {
    q: 'Combien de temps avant que le club soit opérationnel ?',
    a: 'Les clubs typiques (3–8 terrains) sont opérationnels en quelques jours à quelques semaines après la démo et le contrat — ce n’est pas un projet de 6 mois. Le délai dépend du : nombre de terrains et grilles tarifaires ; import de joueurs/adhérents ; activation académie et bar ; et disponibilité de votre équipe pour la formation (réception + 1 admin). L’onboarding inclut discovery, configuration (terrains, staff, packs, branding), go-live assisté et support les premiers jours. Smart Courts (hardware) est un calendrier à part, sur demande.',
  },
  {
    q: 'Les joueurs ont-ils besoin de l’app Padel1 ?',
    a: 'Pour tirer parti de l’écosystème, oui — padel1.app est une PWA (installation sur le téléphone sans App Store). Avec Full, le joueur réserve, voit tournois, niveau ELO, communauté et rewards. Avec Light, l’expérience lite couvre tournois/résultats et communauté liée à Tour. La réception peut toujours réserver dans Manager pour les walk-ins sans téléphone. Les nouveaux joueurs peuvent créer un compte dans les flux d’inscription/tournoi ; un niveau de base peut être demandé avant certains flux compétitifs.',
  },
  {
    q: 'Comment fonctionnent paiements, adhésions et facturation ?',
    a: 'Dans Manager vous configurez les tarifs par durée/peak, remises membre et méthodes (paiement au club et/ou en ligne selon le setup). Les formules d’adhésion (mensuel, semestriel, annuel, famille, etc.) vivent dans le CRM du club. La facturation SaaS Padel1 (abonnement Light/Full/modules) est séparée — prix indicatifs sur la landing, contrat et TVA en démo/proposition. Nous ne mélangeons pas la redevance SaaS avec l’argent des réservations joueurs de votre club.',
  },
  {
    q: 'Y a-t-il un engagement ou une durée minimale ?',
    a: 'Les prix sur la landing sont indicatifs (mensuel ou annuel, hors TVA). Les termes concrets (période, renouvellement, résiliation, hardware Smart Courts) se fixent dans la proposition après la démo — nous ne cachons pas de « lock-in » sur la page. Nous préférons un onboarding sérieux et des clubs en production (comme l’APC) à des contrats agressifs. Les changements Light↔Full se traitent commercialement avec l’équipe Padel1.',
  },
  {
    q: 'Que comprennent l’installation et le support ?',
    a: 'Installation : kick-off, checklist, configuration terrains/tarifs/staff, import quand utile, formation réception et coaches, go-live. Support continu : WhatsApp +351 969 365 059 et info@padel1.app en horaires ouvrés ; centre d’aide sur padel1.app/help ; mises à jour de l’app et de Manager sans réinstallation. Les clubs en production (ex. Albufeira Padel Clube) ont un suivi opérationnel — vous n’êtes pas seuls après le premier login.',
  },
  {
    q: 'Smart Courts — qu’est-ce que c’est et quand est-ce pertinent ?',
    a: 'Smart Courts est la couche d’expérience sur le terrain : tableaux de score numériques par terrain, écrans d’information au club et boutons de scoring, liés aux tournois/résultats Padel1. Sur demande (hardware + intégration), en général après que Light ou Full soit stable. Cela convient aux clubs/resorts qui veulent élever l’expérience athlète et le look du lieu — ce n’est pas obligatoire pour des réservations ou tournois software-only.',
  },
  {
    q: 'Organisateurs indépendants vs club physique — quelle page ?',
    a: 'Cette landing (/clubes|/clubs) est pour les clubs et resorts avec terrains physiques : Manager, réservations, académie, bar, communauté du club. Les organisateurs sans club (ou Tour seul) utilisent la page Organisateurs / Tour SaaS (achat direct Stripe Platinum→Bronze). Un club peut avoir les deux : Full/Light pour la maison + Tour pour les événements. En cas de doute, réservez la démo — APC est le case public de club en production.',
  },
  {
    q: 'Pouvons-nous voir un case réel avant de décider ?',
    a: 'Oui. Albufeira Padel Clube (albufeirapadelclube.pt) est un partenaire public en production avec Padel1 Manager + Tour + app joueurs. La landing montre des photos du lieu et des chiffres d’opération sur la plateforme (terrains, joueurs liés, réservations enregistrées, tournois). En démo nous pouvons approfondir les flux réception, tournois hebdomadaires et ce qui a changé vs WhatsApp/grilles papier. Témoignage complet sur demande.',
  },
]

const pt: ClubsLandingCopy = {
  metaTitle: 'Padel1 for Clubs — Software de gestão de clube | Demo grátis',
  metaDescription:
    'Software B2B para clubes de padel: reservas, campos, pagamentos, torneios, base de jogadores, ELO, rewards, aulas e relatórios. Agenda uma demo grátis.',
  navHome: 'Jogadores',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  navFeatures: 'Features',
  navModules: 'Módulos',
  navPlans: 'Planos',
  navFaq: 'FAQ',
  navDemo: 'Demo',
  heroEyebrow: 'PADEL1 PARA CLUBES',
  heroTitle: 'Run your club. Grow your community.',
  heroLead:
    'Software de gestão de clube para aumentar ocupação, receitas e fidelização — reservas, torneios, academia e app de jogadores num só ecossistema.',
  ctaDemo: 'Book a free demo',
  ctaFeatures: 'See features',
  mockupCaption: 'Padel1 Manager · Dashboard',
  mockupAlt: 'Mock dashboard do Padel1 Manager com reservas, torneios e métricas do clube',
  featuresEyebrow: 'Benefícios',
  featuresTitle: 'Feito para vender e operar o clube',
  featuresLead:
    'Cada módulo resolve um problema real de receção, ocupação ou retenção — não é uma lista de features técnicas.',
  featuresColFeature: 'Módulo',
  featuresColBenefit: 'O que ganhas',
  features: [
    {
      title: 'Reservas online',
      benefit: 'Menos WhatsApp na receção; horários enchidos fora das horas de ponta.',
    },
    {
      title: 'Gestão de campos',
      benefit: 'Preços, iluminação e ocupação por campo — visão operacional em tempo real.',
    },
    {
      title: 'Pagamentos',
      benefit: 'Sócio vs não-sócio, pagamento no clube ou online — menos dívidas e confusão.',
    },
    {
      title: 'Torneios & ligas',
      benefit: 'Inscrições, quadros e resultados ligados à app dos jogadores.',
    },
    {
      title: 'Base de jogadores',
      benefit: 'CRM do clube: contactos, níveis, histórico e comunicação.',
    },
    {
      title: 'ELO & níveis',
      benefit: 'Matchmaking justo e rankings do clube que mantêm a comunidade activa.',
    },
    {
      title: 'Rewards',
      benefit: 'Fidelização com pontos e catálogo — jogadores voltam e gastam no bar.',
    },
    {
      title: 'Aulas & academia',
      benefit: 'Tipos de aula, packs e inscrição sem folhas Excel.',
    },
    {
      title: 'Relatórios',
      benefit: 'Ocupação, receitas e actividade — decisões com números, não feeling.',
    },
  ],
  caseEyebrow: 'Case study',
  caseTitle: 'Albufeira Padel Clube',
  caseLead:
    'Parceiro público em produção com Padel1 Manager + Tour + app jogadores — operação real, não demo de feira.',
  casePartner: 'albufeirapadelclube.pt',
  casePartnerUrl: 'https://albufeirapadelclube.pt',
  caseQuote:
    'Centralizámos reservas, torneios e a comunidade de jogadores num só sistema. A receção ganhou tempo; os campos enchem com menos fricção.',
  caseQuoteAuthor: 'Equipa APC',
  caseQuoteRole: 'Parceiro Padel1 · Albufeira',
  caseStats: [
    { label: 'Campos', value: '5', note: '2 exteriores + 3 interiores' },
    { label: 'Jogadores no clube', value: '469', note: 'ligados na app' },
    { label: 'Reservas registadas', value: '4 116', note: 'histórico na plataforma' },
    { label: 'Torneios', value: '143', note: 'gestão Tour / clube' },
  ],
  casePhotoAlt1: 'Campos do Albufeira Padel Clube',
  casePhotoAlt2: 'Ambiente e comunidade no Albufeira Padel Clube',
  casePlaceholderNote:
    'Números extraídos da operação Padel1 do parceiro. Testemunho resumido com a equipa — citação completa sob pedido.',
  formEyebrow: 'Demo grátis',
  formTitle: 'Book a free demo',
  formLead: 'Conta-nos sobre o teu clube. Respondemos em dia útil com slot de demonstração.',
  formName: 'Nome',
  formEmail: 'Email',
  formClub: 'Clube',
  formCountry: 'País',
  formCourts: 'Nº de campos',
  formPhone: 'Telefone',
  formPhoneOptional: 'opcional',
  formSubmit: 'Pedir demo',
  formSending: 'A enviar…',
  formSuccess: 'Pedido recebido. Entramos em contacto em breve.',
  formError: 'Não foi possível enviar. Tenta outra vez ou escreve para info@padel1.app.',
  formPrivacy: 'Usamos os dados só para agendar a demo. Sem spam.',
  plansEyebrow: 'Planos indicativos',
  plansTitle: 'Light ou Full / Manager',
  plansLead:
    'Preços do catálogo Hub (sem IVA). Light se já tens software de reservas; Full para digitalizar tudo.',
  plansMonthly: 'Mensal',
  plansAnnual: 'Anual',
  plansVat: 'Preços sem IVA · Contacto: info@padel1.app',
  plansCtaLight: 'Quero Light',
  plansCtaFull: 'Quero Full / Manager',
  plansRecommended: 'Recomendado',
  hubModulesEyebrow: 'Módulos do Hub',
  hubModulesTitle: 'Compra avulso ou em pack',
  hubModulesLead:
    'Além dos packs Light/Full: Torneios activa sempre Manager Lite; Bar é add-on; Manager Full só no pack completo. Preços públicos do catálogo Hub.',
  hubModulesNote: 'Torneios ⇒ Manager Lite · Bar = add-on · Manager = Full',
  modulesEyebrow: 'Módulos operacionais',
  modulesTitle: 'Tudo o que o software faz no dia-a-dia',
  modulesLead:
    'Não é só o pack Light/Full: estes são os módulos com que a receção, coaches e admin trabalham — reservas, CRM, torneios, academia, bar, rewards e relatórios.',
  modules: MODULES_PT,
  smartEyebrow: 'Smart Courts',
  smartTitle: 'Placares digitais e experiência de campo profissional',
  smartLead:
    'Integração com ecrãs no clube, placares digitais e botões de pontuação. Ideal para clubes e resorts que querem elevar a experiência dos atletas — sob consulta, em conjunto com Light ou Full.',
  smartBullets: [
    'Placares por campo em tempo real',
    'Ecrãs de informação no clube',
    'Ligado a torneios e resultados Padel1',
  ],
  smartCta: 'Pedir info Smart Courts',
  smartLiveLabel: 'Campo 3 · Live',
  smartTeamA: 'Equipa A',
  smartTeamB: 'Equipa B',
  smartSetLabel: 'Set 1 · Ao vivo no placar digital',
  installEyebrow: 'Instalação',
  installTitle: 'Do contrato ao go-live',
  installLead: 'Onboarding acompanhado — sem projectos de 6 meses.',
  installSteps: [
    {
      title: 'Discovery & demo',
      text: 'Mapeamos reservas, academia, bar e torneios do teu clube.',
    },
    {
      title: 'Configuração',
      text: 'Campos, preços, staff, packs e branding. Importação de jogadores quando fizer sentido.',
    },
    {
      title: 'Go-live & formação',
      text: 'Receção e coaches formados; app jogadores activa; suporte nos primeiros dias.',
    },
  ],
  supportEyebrow: 'Suporte',
  supportTitle: 'Operação acompanhada',
  supportLead: 'Equipa Padel1 para clubes em produção — WhatsApp, email e Hub.',
  supportItems: [
    {
      title: 'Onboarding dedicado',
      text: 'Kick-off, checklist e formação da receção.',
    },
    {
      title: 'Canal directo',
      text: 'WhatsApp + info@padel1.app em horário útil.',
    },
    {
      title: 'Actualizações contínuas',
      text: 'Novas features na app jogadores e no Manager sem reinstalação.',
    },
  ],
  faqEyebrow: 'FAQ',
  faqTitle: 'Perguntas frequentes',
  faqLead:
    'Respostas longas e concretas — Light vs Full, módulos, prazos, app jogador, pagamentos, Smart Courts e o case APC.',
  faq: FAQ_PT,
  footerTagline: 'Software B2B para clubes e resorts — reservas, comunidade e crescimento.',
  footerLinks: 'Páginas',
  footerContact: 'Contacto',
  footerPlayers: 'Jogadores',
  footerHelp: 'Centro de Ajuda',
  footerStore: 'Loja',
  footerRights: 'Todos os direitos reservados.',
}

const en: ClubsLandingCopy = {
  metaTitle: 'Padel1 for Clubs — Club management software | Free demo',
  metaDescription:
    'B2B club software for padel: bookings, courts, payments, tournaments, player DB, ELO, rewards, coaching and reports. Book a free demo.',
  navHome: 'Players',
  navClubs: 'Clubs',
  navOrganizers: 'Organizers',
  navLogin: 'Log in',
  navFeatures: 'Features',
  navModules: 'Modules',
  navPlans: 'Plans',
  navFaq: 'FAQ',
  navDemo: 'Demo',
  heroEyebrow: 'PADEL1 FOR CLUBS',
  heroTitle: 'Run your club. Grow your community.',
  heroLead:
    'Club management software to lift occupancy, revenue and retention — bookings, tournaments, academy and player app in one stack.',
  ctaDemo: 'Book a free demo',
  ctaFeatures: 'See features',
  mockupCaption: 'Padel1 Manager · Dashboard',
  mockupAlt: 'Padel1 Manager mock dashboard with bookings, tournaments and club metrics',
  featuresEyebrow: 'Benefits',
  featuresTitle: 'Built to sell and run the club',
  featuresLead:
    'Every module solves a front-desk, occupancy or retention problem — not a tech checklist.',
  featuresColFeature: 'Module',
  featuresColBenefit: 'What you gain',
  features: [
    {
      title: 'Online bookings',
      benefit: 'Less WhatsApp at reception; fill off-peak slots.',
    },
    {
      title: 'Court management',
      benefit: 'Pricing, lights and occupancy per court — live ops view.',
    },
    {
      title: 'Payments',
      benefit: 'Member vs guest, pay at club or online — fewer unpaid bookings.',
    },
    {
      title: 'Tournaments & leagues',
      benefit: 'Entries, draws and results synced to the player app.',
    },
    {
      title: 'Players database',
      benefit: 'Club CRM: contacts, levels, history and outreach.',
    },
    {
      title: 'ELO & levels',
      benefit: 'Fair matchmaking and club rankings that keep people playing.',
    },
    {
      title: 'Rewards',
      benefit: 'Loyalty points and catalog — players return and spend at the bar.',
    },
    {
      title: 'Coaching & academy',
      benefit: 'Class types, packs and enrolment without spreadsheets.',
    },
    {
      title: 'Reports',
      benefit: 'Occupancy, revenue and activity — decisions from numbers.',
    },
  ],
  caseEyebrow: 'Case study',
  caseTitle: 'Albufeira Padel Clube',
  caseLead:
    'Public partner live on Padel1 Manager + Tour + player app — real ops, not a trade-show demo.',
  casePartner: 'albufeirapadelclube.pt',
  casePartnerUrl: 'https://albufeirapadelclube.pt',
  caseQuote:
    'We centralised bookings, tournaments and the player community in one system. Reception got time back; courts fill with less friction.',
  caseQuoteAuthor: 'APC team',
  caseQuoteRole: 'Padel1 partner · Albufeira',
  caseStats: [
    { label: 'Courts', value: '5', note: '2 outdoor + 3 indoor' },
    { label: 'Club players', value: '469', note: 'linked in the app' },
    { label: 'Bookings logged', value: '4,116', note: 'platform history' },
    { label: 'Tournaments', value: '143', note: 'Tour / club ops' },
  ],
  casePhotoAlt1: 'Courts at Albufeira Padel Clube',
  casePhotoAlt2: 'Community atmosphere at Albufeira Padel Clube',
  casePlaceholderNote:
    'Figures from the partner’s live Padel1 ops. Short testimonial with the team — full quote on request.',
  formEyebrow: 'Free demo',
  formTitle: 'Book a free demo',
  formLead: 'Tell us about your club. We’ll reply on a business day with a demo slot.',
  formName: 'Name',
  formEmail: 'Email',
  formClub: 'Club',
  formCountry: 'Country',
  formCourts: 'Number of courts',
  formPhone: 'Phone',
  formPhoneOptional: 'optional',
  formSubmit: 'Request demo',
  formSending: 'Sending…',
  formSuccess: 'Request received. We’ll be in touch shortly.',
  formError: 'Could not send. Try again or email info@padel1.app.',
  formPrivacy: 'We only use this to schedule your demo. No spam.',
  plansEyebrow: 'Indicative plans',
  plansTitle: 'Light or Full / Manager',
  plansLead:
    'Hub catalogue prices (ex-VAT). Light if you keep your booking tool; Full to digitise everything.',
  plansMonthly: 'Monthly',
  plansAnnual: 'Annual',
  plansVat: 'Prices ex-VAT · Contact: info@padel1.app',
  plansCtaLight: 'I want Light',
  plansCtaFull: 'I want Full / Manager',
  plansRecommended: 'Recommended',
  hubModulesEyebrow: 'Hub modules',
  hubModulesTitle: 'Buy à-la-carte or in a pack',
  hubModulesLead:
    'Beyond Light/Full packs: Tournaments always unlocks Manager Lite; Bar is an add-on; Manager Full only in the complete pack. Public Hub catalogue prices.',
  hubModulesNote: 'Tournaments ⇒ Manager Lite · Bar = add-on · Manager = Full',
  modulesEyebrow: 'Operational modules',
  modulesTitle: 'Everything the software does day-to-day',
  modulesLead:
    'Not just the Light/Full pack: these are the modules reception, coaches and admin use — bookings, CRM, tournaments, academy, bar, rewards and reports.',
  modules: MODULES_EN,
  smartEyebrow: 'Smart Courts',
  smartTitle: 'Digital scoreboards and a pro on-court experience',
  smartLead:
    'Integration with club screens, digital scoreboards and scoring buttons. Ideal for clubs and resorts that want to elevate athlete experience — on request, with Light or Full.',
  smartBullets: [
    'Live per-court scoreboards',
    'Club information screens',
    'Linked to Padel1 tournaments and results',
  ],
  smartCta: 'Ask about Smart Courts',
  smartLiveLabel: 'Court 3 · Live',
  smartTeamA: 'Team A',
  smartTeamB: 'Team B',
  smartSetLabel: 'Set 1 · Live on the digital scoreboard',
  installEyebrow: 'Setup',
  installTitle: 'From contract to go-live',
  installLead: 'Guided onboarding — not a six-month project.',
  installSteps: [
    {
      title: 'Discovery & demo',
      text: 'We map bookings, academy, bar and tournaments for your club.',
    },
    {
      title: 'Configuration',
      text: 'Courts, pricing, staff, packs and branding. Player import when useful.',
    },
    {
      title: 'Go-live & training',
      text: 'Front desk and coaches trained; player app live; support in the first days.',
    },
  ],
  supportEyebrow: 'Support',
  supportTitle: 'Hands-on ops support',
  supportLead: 'Padel1 team for live clubs — WhatsApp, email and Hub.',
  supportItems: [
    {
      title: 'Dedicated onboarding',
      text: 'Kick-off, checklist and front-desk training.',
    },
    {
      title: 'Direct channel',
      text: 'WhatsApp + info@padel1.app on business hours.',
    },
    {
      title: 'Ongoing updates',
      text: 'New player-app and Manager features without reinstalling.',
    },
  ],
  faqEyebrow: 'FAQ',
  faqTitle: 'Frequently asked questions',
  faqLead:
    'Long, concrete answers — Light vs Full, modules, timelines, player app, payments, Smart Courts and the APC case.',
  faq: FAQ_EN,
  footerTagline: 'B2B software for clubs and resorts — bookings, community and growth.',
  footerLinks: 'Pages',
  footerContact: 'Contact',
  footerPlayers: 'Players',
  footerHelp: 'Help Center',
  footerStore: 'Store',
  footerRights: 'All rights reserved.',
}

const es: ClubsLandingCopy = {
  metaTitle: 'Padel1 for Clubs — Software de gestión de club | Demo gratis',
  metaDescription:
    'Software B2B para clubes de pádel: reservas, pistas, pagos, torneos, base de jugadores, ELO, rewards, clases e informes. Reserva una demo gratis.',
  navHome: 'Jugadores',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  navFeatures: 'Funciones',
  navModules: 'Módulos',
  navPlans: 'Planes',
  navFaq: 'FAQ',
  navDemo: 'Demo',
  heroEyebrow: 'PADEL1 PARA CLUBES',
  heroTitle: 'Gestiona tu club. Haz crecer tu comunidad.',
  heroLead:
    'Software de gestión de club para subir ocupación, ingresos y fidelización — reservas, torneos, academia y app de jugadores en un solo ecosistema.',
  ctaDemo: 'Reservar demo gratis',
  ctaFeatures: 'Ver funciones',
  mockupCaption: 'Padel1 Manager · Dashboard',
  mockupAlt: 'Mock del dashboard de Padel1 Manager con reservas, torneos y métricas del club',
  featuresEyebrow: 'Beneficios',
  featuresTitle: 'Hecho para vender y operar el club',
  featuresLead:
    'Cada módulo resuelve un problema real de recepción, ocupación o retención — no es una lista de funciones técnicas.',
  featuresColFeature: 'Módulo',
  featuresColBenefit: 'Lo que ganas',
  features: [
    {
      title: 'Reservas online',
      benefit: 'Menos WhatsApp en recepción; horarios llenos fuera de las horas punta.',
    },
    {
      title: 'Gestión de pistas',
      benefit: 'Precios, iluminación y ocupación por pista — visión operativa en tiempo real.',
    },
    {
      title: 'Pagos',
      benefit: 'Socio vs no socio, pago en el club o online — menos deudas y confusión.',
    },
    {
      title: 'Torneos y ligas',
      benefit: 'Inscripciones, cuadros y resultados ligados a la app de los jugadores.',
    },
    {
      title: 'Base de jugadores',
      benefit: 'CRM del club: contactos, niveles, historial y comunicación.',
    },
    {
      title: 'ELO y niveles',
      benefit: 'Matchmaking justo y rankings del club que mantienen la comunidad activa.',
    },
    {
      title: 'Rewards',
      benefit: 'Fidelización con puntos y catálogo — los jugadores vuelven y gastan en el bar.',
    },
    {
      title: 'Clases y academia',
      benefit: 'Tipos de clase, packs e inscripción sin hojas Excel.',
    },
    {
      title: 'Informes',
      benefit: 'Ocupación, ingresos y actividad — decisiones con números, no feeling.',
    },
  ],
  caseEyebrow: 'Case study',
  caseTitle: 'Albufeira Padel Clube',
  caseLead:
    'Partner público en producción con Padel1 Manager + Tour + app jugadores — operación real, no demo de feria.',
  casePartner: 'albufeirapadelclube.pt',
  casePartnerUrl: 'https://albufeirapadelclube.pt',
  caseQuote:
    'Centralizamos reservas, torneos y la comunidad de jugadores en un solo sistema. La recepción ganó tiempo; las pistas se llenan con menos fricción.',
  caseQuoteAuthor: 'Equipo APC',
  caseQuoteRole: 'Partner Padel1 · Albufeira',
  caseStats: [
    { label: 'Pistas', value: '5', note: '2 exteriores + 3 interiores' },
    { label: 'Jugadores en el club', value: '469', note: 'vinculados en la app' },
    { label: 'Reservas registradas', value: '4 116', note: 'histórico en la plataforma' },
    { label: 'Torneos', value: '143', note: 'gestión Tour / club' },
  ],
  casePhotoAlt1: 'Pistas del Albufeira Padel Clube',
  casePhotoAlt2: 'Ambiente y comunidad en Albufeira Padel Clube',
  casePlaceholderNote:
    'Números extraídos de la operación Padel1 del partner. Testimonio resumido con el equipo — cita completa bajo petición.',
  formEyebrow: 'Demo gratis',
  formTitle: 'Reservar demo gratis',
  formLead: 'Cuéntanos sobre tu club. Respondemos en día laborable con hueco de demo.',
  formName: 'Nombre',
  formEmail: 'Email',
  formClub: 'Club',
  formCountry: 'País',
  formCourts: 'Nº de pistas',
  formPhone: 'Teléfono',
  formPhoneOptional: 'opcional',
  formSubmit: 'Pedir demo',
  formSending: 'Enviando…',
  formSuccess: 'Solicitud recibida. Te contactamos pronto.',
  formError: 'No se pudo enviar. Inténtalo de nuevo o escribe a info@padel1.app.',
  formPrivacy: 'Usamos los datos solo para agendar la demo. Sin spam.',
  plansEyebrow: 'Planes indicativos',
  plansTitle: 'Light o Full / Manager',
  plansLead:
    'Precios del catálogo Hub (sin IVA). Light si mantienes tu software de reservas; Full para digitalizarlo todo.',
  plansMonthly: 'Mensual',
  plansAnnual: 'Anual',
  plansVat: 'Precios sin IVA · Contacto: info@padel1.app',
  plansCtaLight: 'Quiero Light',
  plansCtaFull: 'Quiero Full / Manager',
  plansRecommended: 'Recomendado',
  hubModulesEyebrow: 'Módulos del Hub',
  hubModulesTitle: 'Compra suelta o en pack',
  hubModulesLead:
    'Además de los packs Light/Full: Torneos activa siempre Manager Lite; Bar es add-on; Manager Full solo en el pack completo. Precios públicos del catálogo Hub.',
  hubModulesNote: 'Torneos ⇒ Manager Lite · Bar = add-on · Manager = Full',
  modulesEyebrow: 'Módulos operativos',
  modulesTitle: 'Todo lo que hace el software día a día',
  modulesLead:
    'No es solo el pack Light/Full: estos son los módulos con los que trabajan recepción, coaches y admin — reservas, CRM, torneos, academia, bar, rewards e informes.',
  modules: MODULES_ES,
  smartEyebrow: 'Smart Courts',
  smartTitle: 'Marcadores digitales y experiencia de pista profesional',
  smartLead:
    'Integración con pantallas en el club, marcadores digitales y botones de puntuación. Ideal para clubs y resorts que quieren elevar la experiencia de los atletas — bajo consulta, junto con Light o Full.',
  smartBullets: [
    'Marcadores por pista en tiempo real',
    'Pantallas de información en el club',
    'Ligado a torneos y resultados Padel1',
  ],
  smartCta: 'Pedir info Smart Courts',
  smartLiveLabel: 'Pista 3 · Live',
  smartTeamA: 'Equipo A',
  smartTeamB: 'Equipo B',
  smartSetLabel: 'Set 1 · En vivo en el marcador digital',
  installEyebrow: 'Instalación',
  installTitle: 'Del contrato al go-live',
  installLead: 'Onboarding acompañado — sin proyectos de 6 meses.',
  installSteps: [
    {
      title: 'Discovery y demo',
      text: 'Mapeamos reservas, academia, bar y torneos de tu club.',
    },
    {
      title: 'Configuración',
      text: 'Pistas, precios, staff, packs y branding. Importación de jugadores cuando tenga sentido.',
    },
    {
      title: 'Go-live y formación',
      text: 'Recepción y coaches formados; app jugadores activa; soporte los primeros días.',
    },
  ],
  supportEyebrow: 'Soporte',
  supportTitle: 'Operación acompañada',
  supportLead: 'Equipo Padel1 para clubs en producción — WhatsApp, email y Hub.',
  supportItems: [
    {
      title: 'Onboarding dedicado',
      text: 'Kick-off, checklist y formación de recepción.',
    },
    {
      title: 'Canal directo',
      text: 'WhatsApp + info@padel1.app en horario laboral.',
    },
    {
      title: 'Actualizaciones continuas',
      text: 'Nuevas funciones en la app jugadores y en Manager sin reinstalación.',
    },
  ],
  faqEyebrow: 'FAQ',
  faqTitle: 'Preguntas frecuentes',
  faqLead:
    'Respuestas largas y concretas — Light vs Full, módulos, plazos, app jugador, pagos, Smart Courts y el case APC.',
  faq: FAQ_ES,
  footerTagline: 'Software B2B para clubs y resorts — reservas, comunidad y crecimiento.',
  footerLinks: 'Páginas',
  footerContact: 'Contacto',
  footerPlayers: 'Jugadores',
  footerHelp: 'Centro de ayuda',
  footerStore: 'Tienda',
  footerRights: 'Todos los derechos reservados.',
}

const fr: ClubsLandingCopy = {
  metaTitle: 'Padel1 for Clubs — Logiciel de gestion de club | Démo gratuite',
  metaDescription:
    'Logiciel B2B pour clubs de padel : réservations, terrains, paiements, tournois, base joueurs, ELO, rewards, cours et rapports. Réservez une démo gratuite.',
  navHome: 'Joueurs',
  navClubs: 'Clubs',
  navOrganizers: 'Organisateurs',
  navLogin: 'Connexion',
  navFeatures: 'Fonctionnalités',
  navModules: 'Modules',
  navPlans: 'Offres',
  navFaq: 'FAQ',
  navDemo: 'Démo',
  heroEyebrow: 'PADEL1 POUR LES CLUBS',
  heroTitle: 'Gérez votre club. Développez votre communauté.',
  heroLead:
    'Logiciel de gestion de club pour booster occupation, revenus et fidélisation — réservations, tournois, académie et app joueurs dans un seul écosystème.',
  ctaDemo: 'Réserver une démo gratuite',
  ctaFeatures: 'Voir les fonctionnalités',
  mockupCaption: 'Padel1 Manager · Dashboard',
  mockupAlt: 'Mock du dashboard Padel1 Manager avec réservations, tournois et métriques du club',
  featuresEyebrow: 'Bénéfices',
  featuresTitle: 'Conçu pour vendre et opérer le club',
  featuresLead:
    'Chaque module résout un vrai problème de réception, d’occupation ou de rétention — ce n’est pas une liste de features techniques.',
  featuresColFeature: 'Module',
  featuresColBenefit: 'Ce que vous gagnez',
  features: [
    {
      title: 'Réservations en ligne',
      benefit: 'Moins de WhatsApp à la réception ; créneaux remplis hors heures de pointe.',
    },
    {
      title: 'Gestion des terrains',
      benefit: 'Tarifs, éclairage et occupation par terrain — vue ops en temps réel.',
    },
    {
      title: 'Paiements',
      benefit: 'Membre vs non-membre, paiement au club ou en ligne — moins d’impayés et de confusion.',
    },
    {
      title: 'Tournois et ligues',
      benefit: 'Inscriptions, tableaux et résultats liés à l’app joueurs.',
    },
    {
      title: 'Base joueurs',
      benefit: 'CRM du club : contacts, niveaux, historique et communication.',
    },
    {
      title: 'ELO et niveaux',
      benefit: 'Matchmaking juste et classements club qui maintiennent la communauté active.',
    },
    {
      title: 'Rewards',
      benefit: 'Fidélisation avec points et catalogue — les joueurs reviennent et consomment au bar.',
    },
    {
      title: 'Cours et académie',
      benefit: 'Types de cours, packs et inscription sans feuilles Excel.',
    },
    {
      title: 'Rapports',
      benefit: 'Occupation, revenus et activité — décisions chiffrées, pas au feeling.',
    },
  ],
  caseEyebrow: 'Case study',
  caseTitle: 'Albufeira Padel Clube',
  caseLead:
    'Partenaire public en production avec Padel1 Manager + Tour + app joueurs — opération réelle, pas une démo de salon.',
  casePartner: 'albufeirapadelclube.pt',
  casePartnerUrl: 'https://albufeirapadelclube.pt',
  caseQuote:
    'Nous avons centralisé réservations, tournois et la communauté joueurs dans un seul système. La réception a gagné du temps ; les terrains se remplissent avec moins de friction.',
  caseQuoteAuthor: 'Équipe APC',
  caseQuoteRole: 'Partenaire Padel1 · Albufeira',
  caseStats: [
    { label: 'Terrains', value: '5', note: '2 extérieurs + 3 intérieurs' },
    { label: 'Joueurs du club', value: '469', note: 'liés dans l’app' },
    { label: 'Réservations enregistrées', value: '4 116', note: 'historique plateforme' },
    { label: 'Tournois', value: '143', note: 'gestion Tour / club' },
  ],
  casePhotoAlt1: 'Terrains de l’Albufeira Padel Clube',
  casePhotoAlt2: 'Ambiance et communauté à l’Albufeira Padel Clube',
  casePlaceholderNote:
    'Chiffres issus de l’opération Padel1 du partenaire. Témoignage résumé avec l’équipe — citation complète sur demande.',
  formEyebrow: 'Démo gratuite',
  formTitle: 'Réserver une démo gratuite',
  formLead: 'Parlez-nous de votre club. Réponse un jour ouvré avec un créneau de démo.',
  formName: 'Nom',
  formEmail: 'Email',
  formClub: 'Club',
  formCountry: 'Pays',
  formCourts: 'Nombre de terrains',
  formPhone: 'Téléphone',
  formPhoneOptional: 'optionnel',
  formSubmit: 'Demander une démo',
  formSending: 'Envoi…',
  formSuccess: 'Demande reçue. Nous vous contactons bientôt.',
  formError: 'Envoi impossible. Réessayez ou écrivez à info@padel1.app.',
  formPrivacy: 'Nous utilisons les données uniquement pour planifier la démo. Pas de spam.',
  plansEyebrow: 'Offres indicatives',
  plansTitle: 'Light ou Full / Manager',
  plansLead:
    'Prix du catalogue Hub (hors TVA). Light si vous gardez votre outil de réservation ; Full pour tout digitaliser.',
  plansMonthly: 'Mensuel',
  plansAnnual: 'Annuel',
  plansVat: 'Prix hors TVA · Contact : info@padel1.app',
  plansCtaLight: 'Je veux Light',
  plansCtaFull: 'Je veux Full / Manager',
  plansRecommended: 'Recommandé',
  hubModulesEyebrow: 'Modules Hub',
  hubModulesTitle: 'À la carte ou en pack',
  hubModulesLead:
    'Au-delà des packs Light/Full : Tournois active toujours Manager Lite ; Bar est un add-on ; Manager Full uniquement dans le pack complet. Prix publics du catalogue Hub.',
  hubModulesNote: 'Tournois ⇒ Manager Lite · Bar = add-on · Manager = Full',
  modulesEyebrow: 'Modules opérationnels',
  modulesTitle: 'Tout ce que le logiciel fait au quotidien',
  modulesLead:
    'Ce n’est pas seulement le pack Light/Full : ce sont les modules avec lesquels réception, coaches et admin travaillent — réservations, CRM, tournois, académie, bar, rewards et rapports.',
  modules: MODULES_FR,
  smartEyebrow: 'Smart Courts',
  smartTitle: 'Tableaux de score numériques et expérience terrain pro',
  smartLead:
    'Intégration avec écrans au club, tableaux de score numériques et boutons de scoring. Idéal pour clubs et resorts qui veulent élever l’expérience athlète — sur demande, avec Light ou Full.',
  smartBullets: [
    'Tableaux de score par terrain en temps réel',
    'Écrans d’information au club',
    'Lié aux tournois et résultats Padel1',
  ],
  smartCta: 'Demander des infos Smart Courts',
  smartLiveLabel: 'Terrain 3 · Live',
  smartTeamA: 'Équipe A',
  smartTeamB: 'Équipe B',
  smartSetLabel: 'Set 1 · En direct sur le tableau numérique',
  installEyebrow: 'Installation',
  installTitle: 'Du contrat au go-live',
  installLead: 'Onboarding accompagné — pas un projet de 6 mois.',
  installSteps: [
    {
      title: 'Discovery et démo',
      text: 'Nous cartographions réservations, académie, bar et tournois de votre club.',
    },
    {
      title: 'Configuration',
      text: 'Terrains, tarifs, staff, packs et branding. Import de joueurs quand c’est utile.',
    },
    {
      title: 'Go-live et formation',
      text: 'Réception et coaches formés ; app joueurs active ; support les premiers jours.',
    },
  ],
  supportEyebrow: 'Support',
  supportTitle: 'Opération accompagnée',
  supportLead: 'Équipe Padel1 pour clubs en production — WhatsApp, email et Hub.',
  supportItems: [
    {
      title: 'Onboarding dédié',
      text: 'Kick-off, checklist et formation de la réception.',
    },
    {
      title: 'Canal direct',
      text: 'WhatsApp + info@padel1.app en horaires ouvrés.',
    },
    {
      title: 'Mises à jour continues',
      text: 'Nouvelles fonctionnalités dans l’app joueurs et Manager sans réinstallation.',
    },
  ],
  faqEyebrow: 'FAQ',
  faqTitle: 'Questions fréquentes',
  faqLead:
    'Réponses longues et concrètes — Light vs Full, modules, délais, app joueur, paiements, Smart Courts et le case APC.',
  faq: FAQ_FR,
  footerTagline: 'Logiciel B2B pour clubs et resorts — réservations, communauté et croissance.',
  footerLinks: 'Pages',
  footerContact: 'Contact',
  footerPlayers: 'Joueurs',
  footerHelp: "Centre d'aide",
  footerStore: 'Boutique',
  footerRights: 'Tous droits réservés.',
}

const BY_LANG: Record<Language, ClubsLandingCopy> = { pt, en, es, fr }

export function getClubsLandingCopy(lang: Language): ClubsLandingCopy {
  return BY_LANG[lang] || pt
}

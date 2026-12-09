type PhoneMockupProps = {
  src: string
  alt: string
  className?: string
  float?: 'none' | 'left' | 'right'
  caption?: string
}

/** Moldura de telemóvel com screenshot real da app. */
export function PhoneMockup({ src, alt, className = '', float = 'none', caption }: PhoneMockupProps) {
  const floatClass =
    float === 'left' ? '-rotate-2' : float === 'right' ? 'rotate-2' : ''

  return (
    <figure className={`relative mx-auto w-[min(100%,260px)] ${className}`}>
      <div
        className="pointer-events-none absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-rose-200/55 via-transparent to-red-100/40 blur-2xl"
        aria-hidden="true"
      />
      <div
        className={`relative overflow-hidden rounded-[2.35rem] border-[6px] border-[#0F172A] bg-[#0F172A] shadow-[0_28px_70px_rgba(225,29,72,0.18)] transition duration-500 ${floatClass}`}
      >
        <div className="absolute inset-x-0 top-0 z-10 flex justify-center pt-2" aria-hidden="true">
          <div className="h-5 w-24 rounded-full bg-black/90" />
        </div>
        <div className="aspect-[9/19.5] overflow-hidden bg-[#F8FAFC]">
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover object-top"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="absolute bottom-1.5 left-1/2 h-1 w-20 -translate-x-1/2 rounded-full bg-white/30" aria-hidden="true" />
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center text-xs font-semibold text-slate-500">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

export const APP_SHOTS = {
  home: '/landing/app-shots/home.jpg',
  jogos: '/landing/app-shots/jogos.jpg',
  marketplace: '/landing/app-shots/marketplace.jpg',
  perfil: '/landing/app-shots/perfil.jpg',
  rankings: '/landing/app-shots/rankings.jpg',
  resultadosJogos: '/landing/app-shots/resultados-jogos.jpg',
  resultadosTorneios: '/landing/app-shots/resultados-torneios.jpg',
} as const

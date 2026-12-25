import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react'
import { chapitres, chapitresDisponibles } from '../chapitres'

type Props = { params: { chapitre: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return chapitresDisponibles.map((c) => ({ chapitre: c.slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const c = chapitres.find((x) => x.slug === params.chapitre)
  if (!c) return {}
  return {
    title: `${/^\d+$/.test(c.numero) ? `Chapitre ${c.numero}` : c.numero} · ${c.titre} — Le casse du siècle | Sarah Knafo`,
    description: c.resume,
  }
}

export default function ChapitrePage({ params }: Props) {
  const c = chapitres.find((x) => x.slug === params.chapitre)
  if (!c || !c.animation) notFound()
  const i = chapitresDisponibles.indexOf(c)
  const prev = chapitresDisponibles[i - 1]
  const next = chapitresDisponibles[i + 1]
  const label = /^\d+$/.test(c.numero) ? `Chapitre ${c.numero}` : c.numero

  return (
    <div className="bg-reconquete-navy-dark text-white">
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-6 sm:px-6 lg:px-8">
        <Link href="/casse-du-siecle" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Tous les chapitres
        </Link>
        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-reconquete-gold">
          {c.partie} · {label}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{c.titre}</h1>
        <p className="mt-3 max-w-3xl text-lg text-gray-300">{c.resume}</p>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
          <iframe
            src={c.animation}
            title={`${label} — ${c.titre}`}
            className="absolute inset-0 h-full w-full"
            allow="fullscreen; autoplay"
            allowFullScreen
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <a
            href={c.animation}
            className="inline-flex items-center gap-2 rounded-lg bg-reconquete-red px-4 py-2 font-semibold transition-colors hover:bg-reconquete-red-light"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            Ouvrir en plein écran
          </a>
          {c.duree && <span className="text-gray-400">Durée : {c.duree} · voix off · V : couper le son</span>}
        </div>
      </section>

      <nav className="mx-auto flex max-w-6xl justify-between gap-4 px-4 py-12 text-sm sm:px-6 lg:px-8">
        {prev ? (
          <Link href={`/casse-du-siecle/${prev.slug}`} className="inline-flex items-center gap-2 text-gray-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {prev.titre}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/casse-du-siecle/${next.slug}`} className="inline-flex items-center gap-2 text-gray-300 hover:text-white">
            {next.titre} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="text-gray-500">Chapitre suivant : bientôt</span>
        )}
      </nav>
      <p className="mx-auto max-w-6xl px-4 pb-12 text-sm text-gray-400 sm:px-6 lg:px-8">
        D’après <em>Le casse du siècle</em>, Sarah Knafo, Fayard, 2026.
      </p>
    </div>
  )
}

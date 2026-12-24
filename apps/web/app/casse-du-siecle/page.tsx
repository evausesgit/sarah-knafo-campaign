import type { Metadata } from 'next'
import { Maximize2, BookOpen } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Le casse du siècle — l’enquête animée | Sarah Knafo',
  description:
    'Dix pièces animées d’après le livre de Sarah Knafo, Le casse du siècle (Fayard, 2026) : la fiche de paie, la dépense publique, la dette, les suspects et le verdict.',
}

const ANIMATION_URL = '/animations/casse-du-siecle.html'

const pieces = [
  { n: 1, title: 'Ouverture', text: '« Ça s’appelle un casse. » Un casse légal, validé par le Parlement.' },
  { n: 2, title: 'La scène du crime', text: 'La fiche de paie de Nicolas Durand : 3 922 € versés, 2 079 € reçus.' },
  { n: 3, title: 'Autopsie', text: 'Deux colonnes et un maquillage : 1 766 € de cotisations, pas 644 €.' },
  { n: 4, title: 'Ligne par ligne', text: 'Famille, chômage, retraite, impôt sur l’impôt : le circuit absurde.' },
  { n: 5, title: 'Les lois de l’enquêteur', text: 'Trois lois pour dissiper le brouillard, et la « religion des moyens ».' },
  { n: 6, title: 'La victime', text: '45 % prélevés : à partir du 16 du mois, vous travaillez pour l’État.' },
  { n: 7, title: 'Où va l’argent ?', text: '1 714 Md€ de dépenses, soit 4,7 Md€ par jour. Record du monde développé.' },
  { n: 8, title: 'La dette', text: '3 500 Md€ : non pas une bombe à retardement, une boule de neige.' },
  { n: 9, title: 'Les suspects', text: 'Neuf fausses pistes écartées, cinq accusés, trois complices.' },
  { n: 10, title: 'Le verdict', text: 'Le Tribunal du contribuable français : « Dépenser moins pour taxer moins. »' },
]

export default function CasseDuSieclePage() {
  return (
    <div className="bg-reconquete-navy-dark text-white">
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-reconquete-gold">
          Dossier · Le livre
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
          Le casse du siècle, <span className="text-reconquete-gold">l’enquête animée</span>
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-gray-300">
          Dix pièces à conviction, tirées du livre de Sarah Knafo, pour comprendre où part la moitié de ce que
          vous produisez. Chaque chiffre vient du livre.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
          <iframe
            src={ANIMATION_URL}
            title="Le casse du siècle — animation en dix pièces"
            className="absolute inset-0 h-full w-full"
            allow="fullscreen"
            allowFullScreen
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <a
            href={ANIMATION_URL}
            className="inline-flex items-center gap-2 rounded-lg bg-reconquete-red px-4 py-2 font-semibold transition-colors hover:bg-reconquete-red-light"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            Ouvrir en plein écran
          </a>
          <span className="text-gray-400">
            Espace : lecture/pause · ← → : pièce précédente/suivante · P : mode présentateur · F : plein écran
          </span>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl">
          <BookOpen className="h-6 w-6 text-reconquete-gold" aria-hidden="true" />
          Les pièces du dossier
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
          {pieces.map((p) => (
            <li key={p.n}>
              <a
                href={`${ANIMATION_URL}?scene=${p.n}`}
                className="block h-full rounded-xl border border-white/10 bg-reconquete-navy p-5 transition-colors hover:border-reconquete-gold"
              >
                <span className="font-mono text-xs font-bold tracking-widest text-reconquete-gold">
                  PIÈCE {String(p.n).padStart(2, '0')}
                </span>
                <h3 className="mt-1 text-lg font-bold">{p.title}</h3>
                <p className="mt-1 text-sm text-gray-300">{p.text}</p>
              </a>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-sm text-gray-400">
          D’après <em>Le casse du siècle</em>, Sarah Knafo, Fayard, 2026.
        </p>
      </section>
    </div>
  )
}

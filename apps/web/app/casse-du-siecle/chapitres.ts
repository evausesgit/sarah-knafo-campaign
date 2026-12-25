// Table des matières du livre « Le casse du siècle » (Sarah Knafo, Fayard, 2026)
// et état de la série d'animations : une animation par chapitre.
// `animation` est renseigné quand le chapitre est disponible (fichier dans public/animations/).

export type Chapitre = {
  slug: string
  partie: string
  numero: string
  titre: string
  resume: string
  animation?: string
  duree?: string
}

export const chapitres: Chapitre[] = [
  { slug: 'introduction', partie: 'Introduction', numero: 'Intro', titre: 'L’heure des comptes', resume: '« Ça s’appelle un casse. » L’enquête commence.' },
  {
    slug: 'chapitre-1',
    partie: 'Partie I · L’instruction',
    numero: '1',
    titre: 'La scène du crime',
    resume: 'La fiche de paie de Nicolas Durand, ligne par ligne : 3 922 € versés, 2 079 € reçus.',
    animation: '/animations/chapitre-01.html',
    duree: '5 min 18',
  },
  { slug: 'chapitre-2', partie: 'Partie I · L’instruction', numero: '2', titre: 'Les lois de l’enquêteur', resume: 'Trois lois pour dissiper le brouillard.' },
  { slug: 'chapitre-3', partie: 'Partie I · L’instruction', numero: '3', titre: 'La victime', resume: '45 % prélevés : à partir du 16 du mois, vous travaillez pour l’État.' },
  { slug: 'chapitre-4', partie: 'Partie I · L’instruction', numero: '4', titre: 'Les preuves', resume: 'Urgences, école, sécurité, frontières : quatre témoignages.' },
  { slug: 'chapitre-5', partie: 'Partie I · L’instruction', numero: '5', titre: 'Le préjudice', resume: 'Énergie, industrie, numérique, dette.' },
  { slug: 'chapitre-6', partie: 'Partie I · L’instruction', numero: '6', titre: 'Les suspects', resume: 'Neuf fausses pistes écartées.' },
  { slug: 'chapitre-7', partie: 'Partie I · L’instruction', numero: '7', titre: 'Mise en examen', resume: 'Le profilage du casse.' },
  { slug: 'accuse-1', partie: 'Partie II · L’audience', numero: 'Accusé n° 1', titre: 'La bureaucratie à la barre', resume: '« Il n’y a que des services de contrôle. »' },
  { slug: 'accuse-2', partie: 'Partie II · L’audience', numero: 'Accusé n° 2', titre: 'La dépense publique', resume: '4,7 milliards d’euros par jour.' },
  { slug: 'accuse-3', partie: 'Partie II · L’audience', numero: 'Accusé n° 3', titre: 'L’élu clientéliste', resume: '' },
  { slug: 'accuse-4', partie: 'Partie II · L’audience', numero: 'Accusé n° 4', titre: 'Le fonctionnaire, homme de main malgré lui', resume: '' },
  { slug: 'accuse-5', partie: 'Partie II · L’audience', numero: 'Accusé n° 5', titre: 'La folie normative', resume: '' },
  { slug: 'accuse-6', partie: 'Partie II · L’audience', numero: 'Accusé n° 6', titre: 'Le système social', resume: '' },
  { slug: 'complices', partie: 'Partie II · L’audience', numero: 'Complices', titre: 'Les complices', resume: 'L’école, l’université, les médias.' },
  { slug: 'objection-1', partie: 'Partie III · La défense', numero: 'Objection n° 1', titre: '« Vous n’y arriverez pas »', resume: '' },
  { slug: 'objection-2', partie: 'Partie III · La défense', numero: 'Objection n° 2', titre: '« Les hauts fonctionnaires neutraliseront tout »', resume: '' },
  { slug: 'objection-3', partie: 'Partie III · La défense', numero: 'Objection n° 3', titre: '« L’Europe nous empêchera »', resume: '' },
  { slug: 'objection-4', partie: 'Partie III · La défense', numero: 'Objection n° 4', titre: '« Les juges censureront tout »', resume: '' },
  { slug: 'objection-5', partie: 'Partie III · La défense', numero: 'Objection n° 5', titre: '« Les grèves bloqueront tout »', resume: '' },
  { slug: 'objection-6', partie: 'Partie III · La défense', numero: 'Objection n° 6', titre: '« Les Français auront peur »', resume: '' },
  { slug: 'verdict', partie: 'Verdict', numero: 'Verdict', titre: 'Justice doit être rendue', resume: 'Le Tribunal du contribuable français.' },
]

export const chapitresDisponibles = chapitres.filter((c) => c.animation)

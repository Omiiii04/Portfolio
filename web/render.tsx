import { renderToString } from 'react-dom/server'
import { Portfolio } from './Portfolio'
import { studies, pathFor } from './work'
import { PROFILE } from '../src/data/portfolio'

export const pages = [undefined, ...studies].map((project) => ({
  path: project ? pathFor(project) : '/',
  title: project ? project.title + ' | Om Apar' : 'Om Apar | AI/ML Engineer',
  description:
    project?.summary ??
    'I’m Om Apar, an AI/ML engineer in Pune. Explore my projects in claim verification and distributed inference, and try both in an interactive airship simulation.',
  profile: {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Om Apar',
    jobTitle: 'AI/ML Engineer',
    sameAs: [PROFILE.github, PROFILE.linkedin],
  },
  content: renderToString(<Portfolio project={project} />),
}))

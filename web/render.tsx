import { renderToString } from 'react-dom/server'
import { Portfolio } from './Portfolio'
import { studies, pathFor } from './work'
import { PROFILE } from '../src/data/portfolio'

export function renderPages(origin: string) {
  const home = origin + '/'
  const person = {
    '@type': 'Person',
    '@id': home + '#person',
    name: 'Om Apar',
    alternateName: PROFILE.name,
    url: home,
    jobTitle: 'AI/ML Engineer',
    sameAs: [PROFILE.github, PROFILE.linkedin],
  }
  const site = {
    '@type': 'WebSite',
    '@id': home + '#website',
    url: home,
    name: person.name,
    alternateName: person.alternateName,
  }
  return [undefined, ...studies].map((project) => {
    const path = project ? pathFor(project) : '/'
    const url = origin + path
    const title = project ? project.title + ' | Om Apar' : 'Om Apar | AI/ML Engineer in Pune'
    const description =
      project?.summary ??
      `I’m ${PROFILE.name}, an AI/ML engineer in Pune. Try my interactive demos and see how I built systems for claim verification and distributed AI inference.`
    const page = {
      '@type': project ? 'WebPage' : 'ProfilePage',
      url,
      name: title,
      description,
      isPartOf: { '@id': site['@id'] },
      ...(project ? { author: person } : { mainEntity: person }),
    }
    return {
      path,
      url,
      title,
      description,
      schema: { '@context': 'https://schema.org', '@graph': [site, page] },
      content: renderToString(<Portfolio project={project} />),
    }
  })
}

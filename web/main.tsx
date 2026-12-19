import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/archivo'
import '@fontsource-variable/figtree'
import '@fontsource-variable/cinzel'
import './style.css'
import './deck.css'
import { Portfolio } from './Portfolio'
import { findProject } from './work'

const node = document.getElementById('root')!
const project = findProject(location.pathname)
const app = <Portfolio project={project} />
if (node.firstElementChild) hydrateRoot(node, app)
else createRoot(node).render(app)
if (project) document.title = project.title + ' | Om Apar'

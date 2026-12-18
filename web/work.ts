import { PROJECTS, PROFILE } from '../src/data/portfolio'

export const studies = [
  {
    ...PROJECTS.osint,
    slug: 'claim-verification',
    title: 'Multimodal claim verification',
    summary:
      'How do you check a claim when sources disagree? I built a pipeline that finds evidence, compares sources and explains a verdict.',
    question: 'Can AI verify a claim?',
    contribution:
      'I built a multimodal verification platform with web retrieval, zero-shot stance classification, OCR and semantic search. I designed the asynchronous pipeline behind the dashboard and Chrome extension.',
    decision:
      'The system decides the verdict before asking a language model to explain it. That lets a reviewer trace a decision back to the evidence even when the wording of the summary changes.',
    limitation:
      'Several articles can repeat the same original report. The pipeline checks source diversity and timing, but it can still miss relationships between publishers.',
    result:
      'The dashboard receives stage updates over a WebSocket as Celery workers process a claim. Similar earlier claims can be retrieved from pgvector.',
    reference: 'tests/test_verdict_v2.py',
    referenceLabel: 'Inspect verdict tests',
  },
  {
    ...PROJECTS.inference,
    slug: 'distributed-inference',
    title: 'Distributed AI inference',
    summary:
      'One endpoint routes text, code and images to specialized workers. When a request fails, the router can try another compatible worker.',
    question: 'What if a model goes offline?',
    contribution:
      'I designed the FastAPI orchestration layer and implemented capability routing, node health checks, request metadata and semantic conversation memory.',
    decision:
      'The scheduler matches the task to a worker’s capabilities. On a failed call, the router excludes previously tried nodes and asks the scheduler for a fresh candidate. This prevents a retry loop from repeatedly calling the same machine.',
    limitation:
      'An online worker can still fail during inference. Each retry costs time, so the router limits attempts and returns a failure if no compatible worker remains.',
    result:
      'The router records the selected worker, fallback status and timing for each request. PostgreSQL stores metadata while ChromaDB provides semantic retrieval.',
    reference: 'orchestrator/router.py',
    referenceLabel: 'Inspect router code',
  },
]
export type Study = (typeof studies)[number]
export const pathFor = (p: Study) => '/work/' + p.slug + '/'
export const findProject = (path: string) =>
  studies.find((p) => pathFor(p) === path.replace(/\/?$/, '/'))
export const otherWork = [
  {
    name: 'Course creation with four agents',
    description:
      'A researcher, judge and writer coordinate through a central orchestrator. The judge can request another research pass before writing starts.',
    stack: 'Google ADK, A2A',
    url: PROJECTS.agents.repo,
  },
  {
    name: 'Photo management agent',
    description:
      'Compares local, phone and cloud copies. A dry run shows what would move to trash. A matching filename alone never qualifies.',
    stack: 'LangGraph, Python',
    url: PROJECTS.photo.repo,
  },
  {
    name: 'Titanic survival prediction',
    description:
      'A classification notebook exploring passenger data, feature engineering and survival prediction.',
    stack: 'Python, scikit-learn',
    url: PROFILE.github + '/Kaggle_Titanic_NB',
  },
  {
    name: 'NLP experiments',
    description:
      'A collection of notebooks exploring text preprocessing and natural language processing.',
    stack: 'Python, NLP',
    url: PROFILE.github + '/NLP_notebook',
  },
]
export const resume = '/Om-Apar-Resume.pdf'
export const availability = 'Open to internships and full-time roles'

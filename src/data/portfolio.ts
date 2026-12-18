export type TopologyId = 'manifold' | 'osint' | 'inference' | 'agents' | 'helix' | 'vortex';

export type ProjectId = 'osint' | 'inference' | 'agents' | 'photo';

export interface PipelineStage {
  name: string;
  detail: string;
}

export interface ProjectItem {
  id: ProjectId;
  kind: string;
  title: string;
  shortDesc: string;
  extraDesc?: string;
  topology: TopologyId;
  repo: string;
  repoLabel: string;
  tags: string[];
  stages: PipelineStage[];
  featured?: boolean;
  wide?: boolean;
}

export const TOPOLOGIES: readonly TopologyId[] = [
  'manifold',
  'osint',
  'inference',
  'agents',
  'helix',
  'vortex',
];

export const TOPOLOGY_LABELS: Record<TopologyId, string> = {
  manifold: 'Manifold',
  osint: 'OSINT Graph',
  inference: 'Router',
  agents: 'A2A Loop',
  helix: 'Helix',
  vortex: 'Vortex',
};

export const PROFILE = {
  name: 'Om Ravindra Apar',
  handle: 'Omiiii',
  lede: 'I build AI systems: agents, retrieval pipelines and the infrastructure that keeps them running.',
  sub: 'AI/ML engineering student in Pune, graduating in 2027.',
  status: 'Open to ML and AI engineering roles',
  email: 'omapar0123@gmail.com',
  linkedin: 'https://www.linkedin.com/in/om-apar-2689b42bb',
  github: 'https://github.com/Omiiii04',
  aboutParagraphs: [
    'I’m a final-year computer science student in Pune. My focus is the engineering around the model: pipelines, queues, routing and deployment, the parts that decide whether an AI system works outside a notebook.',
    'My projects cover claim verification, distributed inference and multi-agent systems, and I’ve interned on model deployment and ML pipelines.',
  ],
};

export const PROJECTS: Record<ProjectId, ProjectItem> = {
  osint: {
    id: 'osint',
    kind: 'Async verification pipeline',
    title: 'OSINT Multimodal Verification Engine',
    shortDesc:
      'Checks a claim against evidence from the web. It retrieves sources, classifies whether each one supports or contradicts the claim with a zero-shot PyTorch model, finds similar claims with vector search, reads text inside images, and writes an explanation of the verdict.',
    extraDesc: 'An async pipeline feeds a React dashboard and a Chrome extension, so results stream in as they are ready.',
    topology: 'osint',
    repo: 'https://github.com/Omiiii04/Hackathon',
    repoLabel: 'github.com/Omiiii04/Hackathon',
    tags: ['Python', 'FastAPI', 'PyTorch', 'pgvector', 'Redis', 'Celery', 'Docker'],
    featured: true,
    stages: [
      {
        name: 'Claim ingestion',
        detail: 'FastAPI accepts a text or image claim from the React dashboard or Chrome extension and dispatches an async job via Redis and Celery.',
      },
      {
        name: 'Web retrieval & OCR',
        detail: 'Retrieves external web sources for the claim while extracting embedded text inside uploaded images via OCR.',
      },
      {
        name: 'Zero-shot stance & pgvector',
        detail: 'A zero-shot PyTorch model classifies whether each source supports or contradicts the claim, while pgvector searches for similar prior claims.',
      },
      {
        name: 'Streaming verdict',
        detail: 'Synthesizes an explanation of the final verdict and streams intermediate findings back to the UI as stages complete.',
      },
    ],
  },
  inference: {
    id: 'inference',
    kind: 'Model routing',
    title: 'Distributed AI Inference System',
    shortDesc:
      'A central FastAPI orchestrator routes each request to specialised text, vision, reasoning, code or RAG worker nodes, with health monitoring and conversation memory.',
    topology: 'inference',
    repo: 'https://github.com/Omiiii04/SIH-2026',
    repoLabel: 'github.com/Omiiii04/SIH-2026',
    tags: ['FastAPI', 'PostgreSQL', 'ChromaDB', 'Docker'],
    stages: [
      {
        name: 'FastAPI orchestrator',
        detail: 'Receives incoming prompts and checks capability requirements and worker node health status before routing.',
      },
      {
        name: 'Capability routing',
        detail: 'Dispatches each request to the matching specialised node: text, vision, reasoning, code, or RAG worker.',
      },
      {
        name: 'Semantic memory',
        detail: 'Queries and updates semantic conversation memory in ChromaDB alongside persistent request metadata in PostgreSQL.',
      },
      {
        name: 'Containerized cluster',
        detail: 'Aggregates worker output and health telemetry across Docker Compose services and returns the final response.',
      },
    ],
  },
  agents: {
    id: 'agents',
    kind: 'A2A protocol',
    title: 'Course-creation multi-agent system',
    shortDesc:
      'Orchestrator, researcher, judge and builder agents run as separate services over the A2A protocol. The judge sends weak research back for another pass.',
    topology: 'agents',
    repo: 'https://github.com/Omiiii04/multi-agent-system',
    repoLabel: 'github.com/Omiiii04/multi-agent-system',
    tags: ['Google ADK', 'A2A', 'Gemini'],
    stages: [
      {
        name: 'Orchestrator service',
        detail: 'Breaks down the target course specification and delegates topic investigation over the A2A protocol.',
      },
      {
        name: 'Researcher agent',
        detail: 'Gathers structured material and drafts topic briefs for the requested curriculum.',
      },
      {
        name: 'Judge evaluation loop',
        detail: 'Reviews research quality and sends weak or incomplete drafts back to the researcher for another pass.',
      },
      {
        name: 'Content builder agent',
        detail: 'Compiles validated research into structured course modules once the judge approves the draft.',
      },
    ],
  },
  photo: {
    id: 'photo',
    kind: 'Safe deduplication agent',
    title: 'Photo management agent',
    shortDesc:
      'A LangGraph agent that finds duplicate photos across Google Photos, a PC and a phone. It runs as a dry run by default, and deletions go to a trash folder so nothing is lost.',
    topology: 'helix',
    repo: 'https://github.com/Omiiii04/ai-storage-cleaner',
    repoLabel: 'github.com/Omiiii04/ai-storage-cleaner',
    tags: ['LangGraph', 'Python'],
    wide: true,
    stages: [
      {
        name: 'Cross-device scan',
        detail: 'Indexes photo collections across Google Photos, local PC storage, and mobile backups.',
      },
      {
        name: 'Duplicate detection',
        detail: 'Identifies duplicate images across sources through the LangGraph agent workflow.',
      },
      {
        name: 'Dry-run verification',
        detail: 'Runs in dry-run mode by default so proposed cleanups can be audited before touching files.',
      },
      {
        name: 'Trash-folder isolation',
        detail: 'Moves confirmed duplicates to a dedicated trash folder rather than deleting permanently, preventing data loss.',
      },
    ],
  },
};

export const PROJECT_LIST: ProjectItem[] = [
  PROJECTS.osint,
  PROJECTS.inference,
  PROJECTS.agents,
  PROJECTS.photo,
];

export const ACHIEVEMENTS = [
  {
    title: 'IIT Bombay Hackathon',
    detail: 'Final round, after ranking in the top 1% in Round 3.',
    metric: 'Top 5',
  },
  {
    title: 'Smart India Hackathon 2024',
    detail: 'National-level engineering finalist.',
    metric: 'SIH',
  },
  {
    title: 'VIT Code Apex',
    detail: 'Finalist among about 550 competing teams.',
    metric: '#07',
  },
];

export const EXPERIENCE = [
  {
    period: 'January to March 2026',
    role: 'AI Deployment and Automation Intern, AICTE–Edu Skills',
    detail: 'Built a CI/CD pipeline for AI model deployment with Docker, cutting deployment time by 40% for RAG-based AI agents.',
  },
  {
    period: 'October to December 2025',
    role: 'AI/ML Virtual Intern, Google for Developers',
    detail: 'Built a machine learning pipeline for data preprocessing and model evaluation, improving training efficiency by 20% through better feature engineering.',
  },
  {
    period: '2023 to 2027',
    role: 'B.E. Computer Science, Savitribai Phule Pune University',
    detail: 'SGPA 9.71 out of 10.',
  },
];

export const SKILL_GROUPS = [
  { title: 'Languages', items: ['Python', 'C++'] },
  { title: 'Frameworks', items: ['FastAPI', 'Flask', 'PyTorch'] },
  { title: 'ML and data', items: ['scikit-learn', 'XGBoost', 'NLP', 'LLMs', 'RAG', 'Vector search', 'NumPy', 'Pandas'] },
  { title: 'Databases', items: ['PostgreSQL', 'MySQL', 'SQLite', 'Redis'] },
  { title: 'Tools and MLOps', items: ['Docker', 'MLflow', 'GitHub Actions', 'Prometheus', 'Grafana', 'Terraform', 'Git', 'Linux'] },
  { title: 'Cloud', items: ['AWS', 'Google Cloud', 'Vercel', 'Render', 'Railway'] },
];

export const CERTIFICATIONS = [
  { title: 'Supervised Machine Learning', issuer: 'DeepLearning.AI and Stanford, October 2025' },
  { title: 'Build Your Own Chatbot', issuer: 'IBM SkillsBuild, February 2026' },
];

export interface AssistantAction {
  label: string;
  inspect?: ProjectId;
  scene?: TopologyId;
  pulse?: boolean;
  shatter?: boolean;
  jump?: 'projects' | 'about' | 'experience' | 'skills' | 'contact';
}

export interface AssistantReply {
  answer: string;
  source: string | null;
  actions?: AssistantAction[];
}

interface KBEntry extends AssistantReply {
  id: string;
  terms: string[];
  weight?: number;
}

const KB: KBEntry[] = [
  {
    id: 'privacy',
    terms: ['phone', 'number', 'salary', 'ctc', 'age', 'address', 'birthday', 'family', 'girlfriend', 'religion'],
    weight: 10,
    answer: 'I cannot share personal details like that. Please email Om directly at omapar0123@gmail.com.',
    source: 'Privacy policy',
    actions: [{ label: 'Jump to Contact', jump: 'contact' }],
  },
  {
    id: 'contact',
    terms: ['contact', 'email', 'reach', 'hire', 'hiring', 'linkedin', 'github', 'talk', 'role', 'internship', 'job', 'open'],
    answer:
      'Email omapar0123@gmail.com, or connect via LinkedIn (linkedin.com/in/om-apar-2689b42bb) and GitHub (github.com/Omiiii04). He is looking for machine learning and AI engineering internships and roles.',
    source: 'Contact section',
    actions: [{ label: 'Jump to Contact', jump: 'contact' }, { label: 'Morph 3D: Vortex', scene: 'vortex' }],
  },
  {
    id: 'osint',
    terms: ['osint', 'verif', 'claim', 'fact', 'stance', 'ocr', 'pgvector', 'celery', 'redis', 'extension', 'multimodal', 'omiiii04/hackathon'],
    answer:
      'The OSINT Multimodal Verification Engine checks a claim against web evidence. It retrieves sources, classifies whether each supports or contradicts the claim with a zero-shot PyTorch model, searches similar claims with pgvector, reads text inside images via OCR, and writes an explanation over FastAPI, Celery, Redis, PostgreSQL, and Docker.',
    source: 'github.com/Omiiii04/Hackathon README',
    actions: [{ label: 'Inspect OSINT pipeline', inspect: 'osint' }, { label: 'Morph 3D: OSINT', scene: 'osint' }],
  },
  {
    id: 'inference',
    terms: ['distribut', 'inference', 'orchestrat', 'worker', 'routing', 'node', 'chromadb', 'sih-2026', 'vision', 'reasoning', 'rag', 'memory'],
    answer:
      'The Distributed AI Inference System uses a central FastAPI orchestrator that routes requests to specialised text, vision, reasoning, code, and RAG worker nodes with health monitoring, PostgreSQL request metadata, and ChromaDB semantic conversation memory.',
    source: 'CV & github.com/Omiiii04/SIH-2026',
    actions: [{ label: 'Inspect Router pipeline', inspect: 'inference' }, { label: 'Morph 3D: Router', scene: 'inference' }],
  },
  {
    id: 'agents',
    terms: ['multi', 'agent', 'course', 'a2a', 'adk', 'judge', 'gemini', 'researcher', 'builder'],
    answer:
      'The course-creation multi-agent system runs orchestrator, researcher, judge, and builder agents as separate services over the A2A protocol using Google ADK and Gemini. The judge sends weak research back for another pass before the builder writes the course.',
    source: 'github.com/Omiiii04/multi-agent-system README',
    actions: [{ label: 'Inspect A2A pipeline', inspect: 'agents' }, { label: 'Morph 3D: A2A Loop', scene: 'agents' }],
  },
  {
    id: 'photo',
    terms: ['photo', 'dedup', 'duplicate', 'storage', 'cleaner', 'langgraph', 'trash', 'dry'],
    answer:
      'The photo management agent is a LangGraph agent in Python that finds duplicate photos across Google Photos, a PC, and a phone. It runs as a dry run by default and moves deletions to a trash folder so nothing is lost.',
    source: 'github.com/Omiiii04/ai-storage-cleaner README',
    actions: [{ label: 'Inspect Photo pipeline', inspect: 'photo' }, { label: 'Morph 3D: Helix', scene: 'helix' }],
  },
  {
    id: 'experience',
    terms: ['intern', 'experience', 'worked', 'history', 'career', 'aicte', 'eduskills', 'google', 'cicd', 'ci/cd', 'deployment', 'cv', 'resume'],
    answer:
      'Jan–Mar 2026: AI Deployment and Automation Intern at AICTE–Edu Skills, building a Docker CI/CD pipeline that cut deployment time by 40% for RAG-based AI agents. Oct–Dec 2025: AI/ML Virtual Intern at Google for Developers, building an ML preprocessing and evaluation pipeline that improved training efficiency by 20%.',
    source: 'CV',
    actions: [{ label: 'Jump to Experience', jump: 'experience' }],
  },
  {
    id: 'education',
    terms: ['educat', 'college', 'universit', 'sppu', 'sgpa', 'cgpa', 'grade', 'degree', 'study', 'graduat', 'pune', '2027'],
    answer: 'Om is pursuing a B.E. in Computer Science at Savitribai Phule Pune University (2023 to 2027) with an SGPA of 9.71 out of 10.',
    source: 'CV',
    actions: [{ label: 'Jump to Experience', jump: 'experience' }],
  },
  {
    id: 'skills',
    terms: ['skill', 'stack', 'tech', 'language', 'tool', 'framework', 'cloud', 'python', 'c++', 'pytorch', 'fastapi', 'flask', 'xgboost', 'mlflow', 'prometheus', 'grafana', 'terraform', 'aws', 'gcp', 'docker', 'sql'],
    answer:
      'Languages: Python, C++. Frameworks: FastAPI, Flask, PyTorch. ML & Data: scikit-learn, XGBoost, NLP, LLMs, RAG, Vector search, NumPy, Pandas. Databases: PostgreSQL, MySQL, SQLite, Redis. Tools & MLOps: Docker, MLflow, GitHub Actions, Prometheus, Grafana, Terraform, Git, Linux. Cloud: AWS, Google Cloud, Vercel, Render, Railway.',
    source: 'CV',
    actions: [{ label: 'Jump to Skills', jump: 'skills' }],
  },
  {
    id: 'achievements',
    terms: ['hackathon', 'achiev', 'award', 'rank', 'win', 'result', 'finalist', 'sih', 'iit', 'bombay', 'vit', 'apex'],
    answer:
      'Smart India Hackathon 2024 finalist. IIT Bombay Hackathon: top 1% in Round 3 and top 5 in the final round. VIT Code Apex: finalist, rank 7 out of about 550 teams.',
    source: 'CV',
    actions: [{ label: 'Jump to About', jump: 'about' }],
  },
  {
    id: 'certs',
    terms: ['certif', 'stanford', 'coursera', 'ibm', 'skillsbuild', 'supervised', 'chatbot'],
    answer: 'Certifications: Supervised Machine Learning (DeepLearning.AI and Stanford, October 2025) and Build Your Own Chatbot (IBM SkillsBuild, February 2026).',
    source: 'CV',
    actions: [{ label: 'Jump to Skills', jump: 'skills' }],
  },
  {
    id: 'scene',
    terms: ['3d', 'webgl', 'shader', 'background', 'manifold', 'vortex', 'warp', 'pulse', 'shatter', 'crystal', 'core', 'particle'],
    answer:
      'The background is a custom zero-dependency WebGL2 3D engine (with a native 3D projected SVG engine on iOS/Android) featuring a lit faceted crystal core, gyroscope orbital rings, and 6 morphable architectures. Drag to orbit, click for a shockwave, shatter the core, or toggle Warp.',
    source: 'Live 3D Engine',
    actions: [{ label: 'Shatter 3D core', shatter: true }, { label: 'Morph 3D: Router', scene: 'inference' }],
  },
  {
    id: 'projects',
    terms: ['project', 'built', 'build', 'made', 'portfolio', 'work', 'system'],
    answer:
      'Om has four featured systems: an OSINT multimodal verification engine, a distributed AI inference router, a multi-agent A2A course creator, and a LangGraph photo deduplication agent. Hover or tap a skill tag to filter them, or open any Pipeline X-Ray.',
    source: 'Projects section',
    actions: [{ label: 'Explore Systems', jump: 'projects' }],
  },
  {
    id: 'about',
    terms: ['who', 'about', 'yourself', 'intro', 'om', 'omiiii', 'hello', 'hi', 'hey'],
    answer:
      'Om Ravindra Apar (Omiiii) is a final-year computer science student in Pune focused on the engineering around AI models: retrieval pipelines, async queues, capability routing, and deployment.',
    source: 'CV',
    actions: [{ label: 'Jump to About', jump: 'about' }],
  },
];

const FALLBACK: AssistantReply = {
  answer: 'I can answer questions about Om’s four AI systems, internships, skills, hackathon results, education, and contact info. Try one of the prompt chips below.',
  source: null,
  actions: [{ label: 'Explore Systems', jump: 'projects' }],
};

export function answerQuery(rawQuery: string): AssistantReply {
  const query = String(rawQuery || '').toLowerCase().trim();
  if (!query) return FALLBACK;

  let best: KBEntry | null = null;
  let bestScore = 0;

  for (const entry of KB) {
    let score = 0;
    for (const term of entry.terms) {
      if (query.includes(term)) {
        score += entry.weight ?? 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  return best ?? FALLBACK;
}

export const CHAT_SUGGESTIONS = [
  'What has he built?',
  'Tell me about the OSINT engine',
  'What are his hackathon results?',
  'How does the 3D scene work?',
  'How do I contact him?',
];

// Hashes are public links. Keep the existing /#work and case-study routes.
export const chapters = [
  { id: 'main', name: 'Home', art: 'citadel', mix: [0.49, 0.055] },
  { id: 'work', name: 'Projects', art: 'roofs', mix: [0.59, 0.12] },
  { id: 'skills', name: 'Skills', art: 'street', mix: [0.55, 0.14] },
  { id: 'experience', name: 'Experience', art: 'workshop', mix: [0.19, 0.35] },
  { id: 'contact', name: 'Contact', art: 'harbor', mix: [0, 0.37] },
] as const
export const sections = [
  ...chapters,
  { id: 'about', name: 'About' },
  { id: 'certifications', name: 'Certifications' },
  { id: 'education', name: 'Education' },
  { id: 'coursework', name: 'Coursework' },
  { id: 'achievements', name: 'Achievements' },
]
export const courses = [
  'Machine Learning',
  'Artificial Intelligence',
  'Data Structures & Algorithms',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Probability & Statistics',
]

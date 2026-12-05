import type { JobLevel, JobModality } from '@devjobs/shared'

export const RESULTS_PER_PAGE = 10

export interface Option<T extends string = string> {
  value: T
  label: string
}

export function getLabel(options: Option[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value
}

export const TECHNOLOGY_OPTIONS: Option[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'react', label: 'React' },
  { value: 'nextjs', label: 'Next.js' },
  { value: 'vue', label: 'Vue.js' },
  { value: 'node', label: 'Node.js' },
  { value: 'python', label: 'Python' },
  { value: 'golang', label: 'Go' },
  { value: 'sql', label: 'SQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'mongodb', label: 'MongoDB' },
  { value: 'docker', label: 'Docker' },
  { value: 'kubernetes', label: 'Kubernetes' },
  { value: 'aws', label: 'AWS' },
  { value: 'terraform', label: 'Terraform' },
]

const TECHNOLOGY_LABELS: Record<string, string> = {
  ...Object.fromEntries(TECHNOLOGY_OPTIONS.map(({ value, label }) => [value, label])),
  'active-directory': 'Active Directory',
  'adobe-xd': 'Adobe XD',
  api: 'API',
  'api-documentation': 'API Documentation',
  'computer-vision': 'Computer Vision',
  csharp: 'C#',
  css: 'CSS',
  dax: 'DAX',
  dbt: 'dbt',
  dotnet: '.NET',
  fastapi: 'FastAPI',
  gcp: 'GCP',
  'github-actions': 'GitHub Actions',
  graphql: 'GraphQL',
  grpc: 'gRPC',
  ios: 'iOS',
  'jetpack-compose': 'Jetpack Compose',
  'kali-linux': 'Kali Linux',
  mlops: 'MLOps',
  mvvm: 'MVVM',
  mysql: 'MySQL',
  nlp: 'NLP',
  office365: 'Office 365',
  'penetration-testing': 'Penetration Testing',
  php: 'PHP',
  powerbi: 'Power BI',
  'product-strategy': 'Product Strategy',
  pytorch: 'PyTorch',
  r: 'R',
  'react-native': 'React Native',
  safe: 'SAFe',
  'scikit-learn': 'scikit-learn',
  'security-tools': 'Security Tools',
  siem: 'SIEM',
  'sql-server': 'SQL Server',
  swiftui: 'SwiftUI',
  tailwind: 'Tailwind CSS',
  'technical-writing': 'Technical Writing',
  tensorflow: 'TensorFlow',
  'test-case-management': 'Test Case Management',
  'user-research': 'User Research',
  web3: 'Web3',
  xcode: 'Xcode',
}

export function formatTechnologyLabel(slug: string): string {
  const normalized = slug.trim().toLowerCase()
  const known = TECHNOLOGY_LABELS[normalized]
  if (known) return known

  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const LOCATION_GROUPS: { label: string; locations: string[] }[] = [
  {
    label: 'España',
    locations: ['Barcelona', 'Madrid', 'Valencia'],
  },
  {
    label: 'Latinoamérica',
    locations: [
      'Bogotá',
      'Buenos Aires',
      'Ciudad de México',
      'Guadalajara',
      'Lima',
      'Monterrey',
      'Santiago de Chile',
    ],
  },
]

export const LOCATION_OPTIONS: string[] = LOCATION_GROUPS.flatMap((group) => group.locations)

export const MODALITY_OPTIONS: Option<JobModality>[] = [
  { value: 'remote', label: 'Remoto' },
  { value: 'onsite', label: 'Presencial' },
  { value: 'hybrid', label: 'Híbrido' },
]

export const LEVEL_OPTIONS: Option<JobLevel>[] = [
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid-level' },
  { value: 'senior', label: 'Senior' },
]

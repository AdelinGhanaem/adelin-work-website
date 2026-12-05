export interface Tech {
  name: string;
  /** simple-icons export name, or null to render a lettered badge */
  icon: string | null;
  /** short text for the badge when there is no icon */
  badge?: string;
}

export interface TechGroup {
  title: string;
  blurb: string;
  items: Tech[];
}

export const techGroups: TechGroup[] = [
  {
    title: 'Languages and frameworks',
    blurb: 'Where most of my production code lives.',
    items: [
      { name: 'Java', icon: 'siOpenjdk' },
      { name: 'Scala', icon: 'siScala' },
      { name: 'Spring Boot', icon: 'siSpringboot' },
      { name: 'Hibernate', icon: 'siHibernate' },
      { name: 'Python', icon: 'siPython' },
      { name: 'TypeScript', icon: 'siTypescript' },
      { name: 'Angular', icon: 'siAngular' },
      { name: 'Vue.js', icon: 'siVuedotjs' },
      { name: 'Laravel', icon: 'siLaravel' },
    ],
  },
  {
    title: 'Data and streaming',
    blurb: 'Databases, event streams and big data engines.',
    items: [
      { name: 'PostgreSQL', icon: 'siPostgresql' },
      { name: 'Kafka', icon: 'siApachekafka' },
      { name: 'Spark', icon: 'siApachespark' },
      { name: 'Flink', icon: 'siApacheflink' },
      { name: 'RabbitMQ', icon: 'siRabbitmq' },
      { name: 'Elasticsearch', icon: 'siElasticsearch' },
      { name: 'Redis', icon: 'siRedis' },
      { name: 'MongoDB', icon: 'siMongodb' },
      { name: 'Cassandra', icon: 'siApachecassandra' },
      { name: 'Oracle', icon: null, badge: 'Or' },
      { name: 'Hive', icon: 'siApachehive' },
      { name: 'Kinesis', icon: null, badge: 'Ki' },
      { name: 'SymmetricDS', icon: null, badge: 'Sy' },
      { name: 'Airflow', icon: 'siApacheairflow' },
      { name: 'dbt', icon: null, badge: 'dbt' },
      { name: 'BigQuery', icon: 'siGooglebigquery' },
    ],
  },
  {
    title: 'Cloud and delivery',
    blurb: 'Infrastructure, containers and pipelines.',
    items: [
      { name: 'Google Cloud', icon: 'siGooglecloud' },
      { name: 'AWS', icon: null, badge: 'AWS' },
      { name: 'Kubernetes', icon: 'siKubernetes' },
      { name: 'Helm', icon: 'siHelm' },
      { name: 'Docker', icon: 'siDocker' },
      { name: 'Ansible', icon: 'siAnsible' },
      { name: 'GitLab CI', icon: 'siGitlab' },
      { name: 'GitHub Actions', icon: 'siGithubactions' },
      { name: 'Jenkins', icon: 'siJenkins' },
      { name: 'Linux', icon: 'siLinux' },
      { name: 'Terraform', icon: 'siTerraform' },
    ],
  },
  {
    title: 'Identity, AI and automation',
    blurb: 'Security and the newer tooling I build with.',
    items: [
      { name: 'Keycloak', icon: 'siKeycloak' },
      { name: 'Claude Code', icon: 'siClaude' },
      { name: 'Antigravity', icon: null, badge: 'Ag' },
      { name: 'Spring AI', icon: 'siSpring' },
      { name: 'Agentic workflows', icon: null, badge: 'AW' },
      { name: 'n8n', icon: 'siN8n' },
      { name: 'Claude API', icon: 'siAnthropic' },
      { name: 'OpenAI API', icon: null, badge: 'AI' },
      { name: 'Cloudflare', icon: 'siCloudflare' },
      { name: 'Astro', icon: 'siAstro' },
    ],
  },
];

const all = techGroups.flatMap((g) => g.items);

export interface Level {
  level: number;
  title: string;
  items: string[];
}

/** Strongest skills first. Names must match entries in techGroups. */
export const levels: Level[] = [
  { level: 1, title: 'Distributed microservice architecture', items: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Redis'] },
  { level: 2, title: 'Data engineering', items: ['Spark', 'Flink', 'Airflow', 'dbt', 'BigQuery'] },
  { level: 3, title: 'DevOps', items: ['Kubernetes', 'Helm', 'Docker', 'Terraform', 'GitLab CI', 'GitHub Actions', 'Ansible'] },
  { level: 4, title: 'Cloud', items: ['Google Cloud', 'AWS'] },
  { level: 5, title: 'AI tools and agentic workflows', items: ['Claude Code', 'Antigravity', 'Spring AI', 'n8n', 'Agentic workflows', 'Claude API', 'OpenAI API'] },
];

/** Everything else I have worked with, for the "also used" row. */
export const workedWith: Tech[] = (() => {
  const used = new Set(levels.flatMap((l) => l.items.map((n) => n.toLowerCase())));
  // Cloudflare and Astro only power this site; they are not client work.
  const skip = new Set(['cloudflare', 'astro']);
  return all.filter((t) => !used.has(t.name.toLowerCase()) && !skip.has(t.name.toLowerCase()));
})();

export const profiles = {
  linkedin: 'https://www.linkedin.com/in/adelinghanayem/',
  stackoverflow: 'https://stackoverflow.com/users/1170677/adelin',
  x: 'https://x.com/Adelin_Ghanayem',
};

/** Look up a tech by loose name so case study tags can show icons. */
export function findTech(name: string): Tech | undefined {
  const n = name.toLowerCase();
  const alias: Record<string, string> = {
    gcp: 'google cloud',
    bigquery: 'google cloud',
    'pub/sub': 'google cloud',
    dataflow: 'google cloud',
    'gitlab ci/cd': 'gitlab ci',
    'github ci/cd': 'github actions',
    'google compute engine': 'google cloud',
    'cloud build': 'google cloud',
  };
  const target = alias[n] ?? n;
  return all.find((t) => t.name.toLowerCase() === target);
}

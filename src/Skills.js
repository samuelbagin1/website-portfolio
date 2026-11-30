import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Seo, { createWebPageSchema } from './components/Seo';
import SitePage, { PageIntro } from './components/SitePage';

const description = 'AI engineering, data engineering, web development, and creative production skills used by Samuel Bagin.';
const schema = createWebPageSchema({ path: '/skills', name: 'Skills | Samuel Bagin', description });

const groups = [
  {
    title: 'AI & retrieval',
    skills: [
      'GraphRAG & LLM apps', 'RAG & vector search', 'Knowledge graphs',
      'Ontologies & schema design', 'LangChain & prompt engineering',
      'OpenAI, Gemini & Claude APIs', 'ML, neural networks & evaluation',
    ],
  },
  {
    title: 'Data & infrastructure',
    skills: [
      'ETL, pandas & NumPy', 'Power BI, Tableau & Excel', 'MySQL', 'MongoDB',
      'MariaDB & SQLite', 'Vercel Serverless', 'Docker & Nginx', 'GitHub Actions & CI/CD',
    ],
  },
  {
    title: 'Web & apps',
    skills: [
      'JavaScript', 'HTML/CSS', 'React', 'FastAPI', 'TypeScript & Vite', 'Vue 3 & PWAs',
      'Node, Express, REST & WebSockets', 'Laravel & Eloquent', 'JWT, OAuth & TOTP',
      'Swift & SwiftUI', 'Tailwind, shadcn/ui & Radix',
    ],
  },
  {
    title: 'Programming',
    skills: ['Python', 'C', 'C++', 'Java', 'MATLAB'],
  },
  {
    title: 'Photography, film & motion',
    skills: ['Photo editing', 'Video editing', 'Lightroom', 'Photoshop', 'DaVinci Resolve', 'Three.js, GSAP, Matter.js & Canvas'],
  },
];

export default function Skills() {
  return (
    <SitePage seo={<Seo title="Skills | Samuel Bagin" description={description} path="/skills" schema={schema} />}>
      <PageIntro title="Skills">
        <p>The tools I use to build AI systems and web apps, work with data, and make photographs and films.</p>
      </PageIntro>

      <div className="editorial-skills">
        {groups.map(({ title, skills }) => (
          <section className="editorial-skill-group" key={title}>
            <h2>{title}</h2>
            <ul>
              {skills.map(skill => <li key={skill}>{skill}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <div className="editorial-page-actions">
        <Link className="editorial-action" to="/portfolio">Explore my work <ArrowUpRight aria-hidden="true" size={16} /></Link>
      </div>
    </SitePage>
  );
}

import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Seo, { createWebPageSchema, getAbsoluteUrl } from '../components/Seo';
import SitePage, { PageIntro } from '../components/SitePage';
import CollectionState from '../components/CollectionState';
import usePortfolioCollection from '../hooks/usePortfolioCollection';
import { getDevelopSlug } from '../lib/develop';

const path = '/portfolio/develop';
const title = 'AI, Data & Web Development Projects | Samuel Bagin';
const description = 'AI engineering, data engineering, and web development projects by Samuel Bagin, with implementation details and technical notes.';
const schema = createWebPageSchema({ path, name: title, description, type: 'CollectionPage' });

export default function Develop() {
  const { items: projects, loading, error, retry } = usePortfolioCollection('develop', 'Failed to load development projects.');
  const projectSchema = {
    ...schema,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.title,
        url: getAbsoluteUrl(`${path}/${getDevelopSlug(project)}`),
      })),
    },
  };

  return (
    <SitePage seo={<Seo title={title} description={description} path={path} schema={projectSchema} />}>
      <PageIntro label="Development" title="Engineering projects">
        <p>AI, data, and web projects with case studies and implementation notes.</p>
      </PageIntro>

      <CollectionState loading={loading} error={error} retry={retry} name="projects">
        {projects.length ? (
          <div className="editorial-projects">
            {projects.map((project, index) => {
              const slug = getDevelopSlug(project);
              return (
                <article className={index === 0 ? 'editorial-project editorial-project-feature' : 'editorial-project'} key={project._id || slug}>
                  {project.image && (
                    <div className="editorial-media editorial-media-dark">
                      <img src={project.image} alt="" decoding="async" loading={index === 0 ? 'eager' : 'lazy'} />
                    </div>
                  )}
                  <div className="editorial-project-copy">
                    <div>
                      <h2>{project.title}</h2>
                      {project.shortText && <p>{project.shortText}</p>}
                    </div>
                    <Link
                      className="editorial-action"
                      to={`${path}/${slug}`}
                      aria-label={`Read case study: ${project.title}`}
                    >
                      Read case study <ArrowUpRight aria-hidden="true" size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="editorial-status">No projects are available right now.</p>}
      </CollectionState>

      <div className="editorial-page-actions">
        <Link className="editorial-action" to="/portfolio"><ArrowLeft aria-hidden="true" size={16} /> Back to portfolio</Link>
      </div>
    </SitePage>
  );
}

import Seo, { createWebPageSchema, getAbsoluteUrl } from '../components/Seo';
import Action from '../components/Action';
import SitePage, { PageIntro } from '../components/SitePage';
import CollectionState from '../components/CollectionState';
import LoadingMedia from '../components/LoadingMedia';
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
        name: project.title || 'Untitled project',
        url: getAbsoluteUrl(`${path}/${getDevelopSlug(project)}`),
      })),
    },
  };

  return (
    <SitePage seo={<Seo title={title} description={description} path={path} schema={projectSchema} />}>
      <Action to="/portfolio" direction="back" className="editorial-back">Portfolio</Action>
      <PageIntro label="Development" title="Engineering projects">
        <p>AI, data, and web projects with case studies and implementation notes.</p>
      </PageIntro>

      <CollectionState loading={loading} error={error} retry={retry} name="projects">
        {projects.length ? (
          <div className="editorial-projects">
            {projects.map((project, index) => {
              const slug = getDevelopSlug(project);
              const name = project.title?.trim() || 'Untitled project';
              return (
                <article className={index === 0 ? 'editorial-project editorial-project-feature' : 'editorial-project'} key={project._id || slug}>
                  {project.image && (
                    <div className="editorial-media editorial-media-dark">
                      <LoadingMedia src={project.image} alt="" decoding="async" loading={index === 0 ? 'eager' : 'lazy'} />
                    </div>
                  )}
                  <div className="editorial-project-copy">
                    <div>
                      <h2 dir="auto">{name}</h2>
                      {project.shortText && <p dir="auto">{project.shortText}</p>}
                    </div>
                    <Action
                      to={`${path}/${slug}`}
                      aria-label={`Read case study: ${name}`}
                    >
                      Read case study
                    </Action>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="editorial-status">No projects are available right now.</p>}
      </CollectionState>

      <div className="editorial-page-actions">
        <Action to="/portfolio" direction="back">Back to portfolio</Action>
      </div>
    </SitePage>
  );
}

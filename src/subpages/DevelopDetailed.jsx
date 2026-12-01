import { useEffect, useMemo } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import SitePage, { PageIntro } from "../components/SitePage";
import CollectionState from "../components/CollectionState";
import usePortfolioCollection from "../hooks/usePortfolioCollection";
import MarkdownRenderer from "../components/MarkdownRenderer";
import Seo, { createWebPageSchema, getAbsoluteUrl } from "../components/Seo";
import useMarkdownTheme from "../hooks/useMarkdownTheme";
import { getDevelopSlug, getShortId } from "../lib/develop";

export default function DevelopDetailed() {
  const { slugId = "" } = useParams();
  const navigate = useNavigate();
  const { css } = useMarkdownTheme();
  const { items: projects, loading, error, retry } = usePortfolioCollection("develop", "Failed to load project details.");
  const shortId = getShortId(slugId);

  const matches = useMemo(
    () => projects.filter((project) => project._id.toLowerCase().startsWith(shortId)),
    [projects, shortId]
  );
  const project = matches.length === 1 ? matches[0] : null;
  const invalidProject = !loading && !error && (!shortId || matches.length !== 1);
  const canonicalPath = project
    ? `/portfolio/develop/${getDevelopSlug(project)}`
    : `/portfolio/develop/${slugId}`;
  const seoTitle = project ? `${project.title} | Samuel Bagin` : "Development Project | Samuel Bagin";
  const seoDescription = project?.shortText || "Read a software project case study and technical notes by Samuel Bagin.";
  const projectSchema = useMemo(() => {
    if (!project) return null;

    const page = createWebPageSchema({
      path: canonicalPath,
      name: seoTitle,
      description: seoDescription,
      type: "WebPage",
      image: project.image,
    });
    delete page["@context"];

    return {
      "@context": "https://schema.org",
      "@graph": [
        page,
        {
          "@type": "CreativeWork",
          "@id": `${getAbsoluteUrl(canonicalPath)}#project`,
          name: project.title,
          description: seoDescription,
          url: getAbsoluteUrl(canonicalPath),
          image: project.image,
          creator: {
            "@type": "Person",
            name: "Samuel Bagin",
            url: getAbsoluteUrl("/"),
          },
          ...(project.linkText ? { sameAs: project.linkText } : {}),
        },
      ],
    };
  }, [canonicalPath, project, seoDescription, seoTitle]);

  useEffect(() => {
    if (!project) return;
    const canonicalSlug = getDevelopSlug(project);
    if (slugId !== canonicalSlug) navigate(`/portfolio/develop/${canonicalSlug}`, { replace: true });
  }, [navigate, project, slugId]);

  const seo = (
    <Seo
      title={invalidProject ? "Project not found | Samuel Bagin" : seoTitle}
      description={invalidProject ? "The requested development project could not be found." : seoDescription}
      path={canonicalPath}
      image={project?.image}
      type={project ? "article" : "website"}
      robots={invalidProject ? "noindex,nofollow,noarchive" : undefined}
      canonical={!invalidProject}
      schema={projectSchema}
    />
  );

  return (
    <SitePage seo={seo}>
      <Link to="/portfolio/develop" className="editorial-action editorial-back">
        <ArrowLeft size={16} aria-hidden="true" /> Back to development projects
      </Link>
      <PageIntro label="Case study" title={project?.title || (invalidProject ? "Project not found" : "Development project")}>
        {project?.shortText && <p>{project.shortText}</p>}
      </PageIntro>

      <CollectionState loading={loading} error={error} retry={retry} name="project details">
        {project ? (
          <article className="editorial-case-study">
            {project.image && (
              <div className="editorial-media editorial-case-cover">
                <img src={project.image} alt="" decoding="async" />
              </div>
            )}
            <div className="editorial-case-copy">
              <MarkdownRenderer css={css}>{project.text}</MarkdownRenderer>
            </div>
            {project.linkText && (
              <div className="editorial-page-actions">
                <a className="editorial-action" href={project.linkText} target="_blank" rel="noopener noreferrer">
                  View project <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
            )}
          </article>
        ) : (
          <p className="editorial-status">
            {shortId && matches.length > 1
              ? "More than one project matches this short identifier."
              : "The project URL is invalid or the project no longer exists."}
          </p>
        )}
      </CollectionState>
    </SitePage>
  );
}

import { Link } from 'react-router-dom';
import Seo, { createWebPageSchema } from './components/Seo';
import { ActionArrow } from './components/Action';
import SitePage, { PageIntro } from './components/SitePage';
import LoadingMedia from './components/LoadingMedia';

const description = 'Explore AI, data engineering, web development, photography, video, and graphic design work by Samuel Bagin.';
const schema = createWebPageSchema({ path: '/portfolio', name: 'Samuel Bagin Portfolio', description, type: 'CollectionPage' });

const categories = [
  {
    title: 'Development',
    detail: 'AI, data, and web projects',
    slug: 'develop',
    image: 'https://res.cloudinary.com/dqktedlja/image/upload/v1783868199/develop/073a925e6dee48ec8f1ed3600_gspkq8.webp',
  },
  {
    title: 'Photography',
    detail: 'Places, people, and the natural world',
    slug: 'photo',
    image: 'https://res.cloudinary.com/dqktedlja/image/upload/v1751052585/test/f15eef31795b4e26bfb626803_tadpfx.webp',
  },
  {
    title: 'Video',
    detail: 'Film, editing, and motion',
    slug: 'video',
    image: 'https://res.cloudinary.com/dqktedlja/video/upload/so_1/v1751067722/jdhgdjkg_stdrr0.jpg',
  },
  {
    title: 'Graphic design',
    detail: 'Selected visual work',
    slug: 'graphic',
  },
];

export default function Portfolio() {
  return (
    <SitePage seo={<Seo title="Portfolio | Samuel Bagin" description={description} path="/portfolio" schema={schema} />}>
      <PageIntro title="Portfolio">
        <p>Selected AI and web projects, photographs, films, and graphic design.</p>
      </PageIntro>

      <nav className="editorial-category-grid" aria-label="Portfolio categories">
        {categories.map(({ title, detail, slug, image }) => (
          <Link className="editorial-category" to={`/portfolio/${slug}`} key={slug}>
            <div className={`editorial-media category-image category-${slug}`} aria-hidden="true">
              {image ? <LoadingMedia src={image} alt="" decoding="async" loading={slug === 'develop' ? 'eager' : 'lazy'} /> : (
                <span className="category-type"><span>Graphic</span><em>design</em></span>
              )}
            </div>
            <div className="editorial-category-caption">
              <div>
                <h2>{title}</h2>
                <p>{detail}</p>
              </div>
              <ActionArrow className="action-arrow-card action-arrow-secondary" />
            </div>
          </Link>
        ))}
      </nav>
    </SitePage>
  );
}

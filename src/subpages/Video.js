import Seo, { createWebPageSchema } from '../components/Seo';
import Action from '../components/Action';
import SitePage, { PageIntro } from '../components/SitePage';
import CollectionState from '../components/CollectionState';
import LoadingMedia from '../components/LoadingMedia';
import usePortfolioCollection from '../hooks/usePortfolioCollection';

const path = '/portfolio/video';
const description = 'Selected video, motion, and editing work by Samuel Bagin.';
const schema = createWebPageSchema({ path, name: 'Video Portfolio | Samuel Bagin', description, type: 'CollectionPage' });

export default function Video() {
  const { items, loading, error, retry } = usePortfolioCollection('video', 'Failed to load videos.');
  const videos = items.filter(video => video.linkText);

  return (
    <SitePage seo={<Seo title="Video Portfolio | Samuel Bagin" description={description} path={path} schema={schema} />}>
      <Action to="/portfolio" direction="back" className="editorial-back">Portfolio</Action>
      <PageIntro title="Video and motion">
        <p>Selected films, edits, and motion graphics.</p>
      </PageIntro>

      <CollectionState loading={loading} error={error} retry={retry} name="videos">
        {videos.length ? (
          <ul className="editorial-films">
            {videos.map(({ _id, linkText, text }, index) => {
              const title = text?.trim() || `Video project ${index + 1}`;
              return (
                <li key={_id || linkText} className="editorial-media editorial-media-dark">
                  <LoadingMedia
                    as="iframe"
                    src={linkText}
                    title={title}
                    loading="lazy"
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    allowFullScreen
                  />
                </li>
              );
            })}
          </ul>
        ) : <p className="editorial-status">No videos are available right now.</p>}
      </CollectionState>

      <div className="editorial-page-actions">
        <Action to="/portfolio" direction="back">Back to portfolio</Action>
      </div>
    </SitePage>
  );
}

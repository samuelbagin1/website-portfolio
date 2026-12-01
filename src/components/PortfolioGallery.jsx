import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Maximize2, X } from 'lucide-react';
import Seo, { createWebPageSchema } from './Seo';
import SitePage, { PageIntro } from './SitePage';
import CollectionState from './CollectionState';
import usePortfolioCollection from '../hooks/usePortfolioCollection';

export default function PortfolioGallery({ collection, imageField, title, description, itemLabel, showCaptions = true }) {
  const { items, loading, error, retry } = usePortfolioCollection(collection, 'Failed to load the gallery.');
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);
  const path = `/portfolio/${collection}`;
  const pageTitle = `${title} Portfolio | Samuel Bagin`;
  const schema = createWebPageSchema({ path, name: pageTitle, description, type: 'CollectionPage' });
  const images = items
    .filter(item => item?.[imageField])
    .map((item, index) => {
      const caption = item.text?.trim();
      return {
        id: item._id || item[imageField],
        src: item[imageField],
        caption,
        label: caption || `${itemLabel} ${index + 1}`,
      };
    });

  function preview(image) {
    setSelected(image);
    dialog.current.showModal();
  }

  return (
    <SitePage seo={<Seo title={pageTitle} description={description} path={path} schema={schema} />}>
      <PageIntro title={title}><p>{description}</p></PageIntro>

      <CollectionState loading={loading} error={error} retry={retry} name="images">
        {images.length ? (
          <ul className={`editorial-gallery editorial-gallery-${collection}`}>
            {images.map((image, index) => (
              <li key={image.id} className={index === 0 ? 'editorial-gallery-cover' : undefined}>
                <figure>
                  <button
                    className="editorial-media editorial-gallery-media"
                    type="button"
                    aria-label={`Enlarge ${image.label}`}
                    onClick={() => preview(image)}
                  >
                    <img src={image.src} alt="" decoding="async" loading={index === 0 ? 'eager' : 'lazy'} />
                    <span className="editorial-gallery-expand" aria-hidden="true"><Maximize2 size={17} /></span>
                  </button>
                  {showCaptions && image.caption && <figcaption>{image.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        ) : <p className="editorial-status">No images are available right now.</p>}
      </CollectionState>

      <dialog
        ref={dialog}
        className="editorial-lightbox"
        aria-label={selected?.label || `${title} image preview`}
        onClose={() => setSelected(null)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <button type="button" className="editorial-lightbox-close" onClick={() => dialog.current.close()} aria-label="Close preview">
          <X size={20} aria-hidden="true" />
        </button>
        {selected && (
          <figure>
            <img src={selected.src} alt={selected.label} />
            {selected.caption && <figcaption>{selected.caption}</figcaption>}
          </figure>
        )}
      </dialog>

      <div className="editorial-page-actions">
        <Link className="editorial-action" to="/portfolio"><ArrowLeft aria-hidden="true" size={16} /> Back to portfolio</Link>
      </div>
    </SitePage>
  );
}

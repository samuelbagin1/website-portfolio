import { useLayoutEffect, useRef, useState } from 'react';
import Loader from './Loader';

/**
 * An image or iframe with the particle loader in its place until it arrives.
 * The parent sets the size and must be positioned.
 */
export default function LoadingMedia({ as: Tag = 'img', className = '', ...props }) {
  const media = useRef(null);
  const [pending, setPending] = useState(true);
  const [missing, setMissing] = useState(false);
  const settle = () => setPending(false);

  // Cached images are complete before React can hear their load event.
  useLayoutEffect(() => {
    if (media.current.complete && media.current.naturalWidth) setPending(false);
  }, []);

  if (missing) return <span className="media-missing">This image isn’t available.</span>;

  return (
    <>
      <Tag
        {...props}
        ref={media}
        className={`media-content${pending ? ' media-content-pending' : ''} ${className}`.trim()}
        onLoad={settle}
        onError={() => setMissing(true)}
      />
      {pending && <span className="media-loader"><Loader /></span>}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import Loader from './Loader';

const source = 'https://w.behold.so/widget.js';

export default function BeholdWidget({ id }) {
  const feed = useRef(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    if (document.querySelector(`script[src="${source}"]`)) return undefined;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = source;
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  useEffect(() => {
    const stop = () => setPending(false);
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.height > 50) stop();
    });
    observer.observe(feed.current);
    // The script can be blocked. Don't promise photographs forever.
    const timeout = window.setTimeout(stop, 20000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [id]);

  return (
    <>
      <div ref={feed} key={id}><div data-behold-id={id} /></div>
      {pending && <span className="media-loader home-gallery-loader"><Loader /></span>}
    </>
  );
}

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const clips = [
  ['Videography', '/portfolio/video', 'https://res.cloudinary.com/dqktedlja/video/upload/v1751067722/jdhgdjkg_stdrr0.mp4'],
  ['Development', '/portfolio/develop', 'https://res.cloudinary.com/dqktedlja/video/upload/v1751068211/schoolmap_1_oeapc4.mp4'],
];

export default function HomeReel() {
  const reel = useRef(null);

  useEffect(() => {
    const videos = reel.current.querySelectorAll('video');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updatePlayback() {
      videos.forEach(video => {
        if (motion.matches) video.pause();
        else video.play().catch(() => {});
      });
    }
    updatePlayback();
    motion.addEventListener('change', updatePlayback);
    return () => {
      videos.forEach(video => video.pause());
      motion.removeEventListener('change', updatePlayback);
    };
  }, []);

  return (
    <div className="home-films" data-particle-focus data-particle-outline data-home-reveal ref={reel}>
      {clips.map(([name, path, src]) => (
        <Link to={path} key={path} aria-label={name}>
          <video
            aria-hidden="true"
            muted
            loop
            playsInline
            preload="none"
            poster={src.replace('/video/upload/', '/video/upload/so_1/').replace('.mp4', '.jpg')}
            src={src}
          />
          <ArrowUpRight className="home-film-arrow" size={18} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

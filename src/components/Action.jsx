import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import './action.css';

// Right stays on the site, up-right leaves it.
const arrows = { forward: ArrowRight, back: ArrowLeft, down: ArrowDown, external: ArrowUpRight };

export function ActionArrow({ direction = 'forward', className = '' }) {
  const Arrow = arrows[direction];
  return (
    <span className={`action-arrow action-arrow-${direction} ${className}`.trim()} aria-hidden="true">
      <Arrow />
      <Arrow />
    </span>
  );
}

// Without `to`, `href` or `onClick` it renders a span, for use inside a larger link.
export default function Action({ to, href, direction = 'forward', className = '', children, ...props }) {
  const Element = to ? Link : href ? 'a' : props.onClick ? 'button' : 'span';
  const destination = to ? { to } : href ? { href } : {};
  const arrow = direction && <ActionArrow direction={direction} />;
  return (
    <Element
      className={`action ${direction ? `action-${direction}` : ''} ${className}`.replace(/\s+/g, ' ').trim()}
      {...destination}
      {...(Element === 'button' ? { type: 'button' } : {})}
      {...props}
    >
      {direction === 'back' && arrow}
      <span className="action-label">{children}</span>
      {direction !== 'back' && arrow}
    </Element>
  );
}

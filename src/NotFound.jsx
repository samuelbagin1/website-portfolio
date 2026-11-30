import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Seo from './components/Seo';
import SitePage, { PageIntro } from './components/SitePage';

const seo = (
  <Seo
    title="Page not found | Samuel Bagin"
    description="The requested page could not be found."
    robots="noindex,nofollow,noarchive"
    canonical={false}
  />
);

export default function NotFound() {
  return (
    <SitePage seo={seo}>
      <PageIntro label="404" title="Page not found">
        <p>This address does not point to a public portfolio page.</p>
      </PageIntro>
      <Link to="/" className="editorial-action">Return home <ArrowUpRight aria-hidden="true" size={16} /></Link>
    </SitePage>
  );
}

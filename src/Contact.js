import { useState } from 'react';
import { ArrowUpRight, Copy, Mail } from 'lucide-react';
import { FaDiscord, FaInstagram, FaLinkedin } from 'react-icons/fa';
import Seo, { createWebPageSchema } from './components/Seo';
import SitePage, { PageIntro } from './components/SitePage';

const EMAIL_LINK = 'mailto:samuel.bagin1@gmail.com?subject=Hello%20Samuel&body=Hi%20Samuel,%0D%0A%0D%0AI%20would%20like%20to%20get%20in%20touch%20with%20you.%0D%0A%0D%0ABest%20regards';
const DISCORD_USERNAME = 'apollo446';
const description = 'Contact Samuel Bagin for AI engineering, data engineering, web development, and creative collaborations.';
const schema = createWebPageSchema({ path: '/contact', name: 'Contact Samuel Bagin', description, type: 'ContactPage' });

const channels = [
  { title: 'LinkedIn', value: 'Samuel Bagin', href: 'https://www.linkedin.com/in/samuel-bag%C3%ADn/', Icon: FaLinkedin },
  { title: 'Instagram', value: '@samuelbagin', href: 'https://www.instagram.com/samuelbagin/', Icon: FaInstagram },
];

function ChannelLabel({ title, value, Icon }) {
  return (
    <>
      <Icon aria-hidden="true" className="editorial-channel-icon" />
      <span className="editorial-channel-text">
        <strong>{title}</strong>
        <span>{value}</span>
      </span>
    </>
  );
}

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState('');

  async function copyDiscord() {
    try {
      await navigator.clipboard.writeText(DISCORD_USERNAME);
      setCopyStatus('Discord username copied.');
    } catch {
      setCopyStatus(`Copy unavailable. Discord username: ${DISCORD_USERNAME}.`);
    }
  }

  return (
    <SitePage seo={<Seo title="Contact Samuel Bagin | AI, Data & Web Development" description={description} path="/contact" schema={schema} />}>
      <PageIntro label="Contact" title="Let’s make something worth keeping.">
        <p>Get in touch about AI, data, web development, or creative collaborations. I’m based in Slovakia and work worldwide.</p>
      </PageIntro>

      <section className="editorial-contact" aria-label="Contact options">
        <div className="editorial-email">
          <h2>Start with an email</h2>
          <a className="editorial-action" href={EMAIL_LINK}>
            <Mail aria-hidden="true" size={16} />
            samuel.bagin1@gmail.com
            <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>

        <div className="editorial-channels">
          {channels.map(({ href, title, value, Icon }) => (
            <a key={title} className="editorial-channel" href={href} target="_blank" rel="noopener noreferrer">
              <ChannelLabel title={title} value={value} Icon={Icon} />
              <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          ))}
          <button type="button" className="editorial-channel" onClick={copyDiscord} aria-label={`Copy Discord username ${DISCORD_USERNAME}`}>
            <ChannelLabel title="Discord" value={DISCORD_USERNAME} Icon={FaDiscord} />
            <Copy aria-hidden="true" size={17} />
          </button>
          <p className="editorial-copy-status" role="status">{copyStatus}</p>
        </div>
      </section>
    </SitePage>
  );
}

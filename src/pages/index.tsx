import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import styles from './index.module.css';

type Fields = {
  sites: {label: string; href: string}[];
  plugins: {name: string; tag: string; description: string}[];
};

export default function Home(): ReactNode {
  const {sites, plugins} = useDocusaurusContext().siteConfig.customFields as Fields;
  return (
    <Layout description="The CedarLoom sites and the Orca plugins.">
      <header className={styles.hero}>
        <div className="container">
          <Heading as="h1" className={styles.title}>
            <ThemedImage
              className={styles.wordmark}
              alt="CedarLoom"
              sources={{light: useBaseUrl('/cedarloom-light.svg'), dark: useBaseUrl('/cedarloom-dark.svg')}}
            />
          </Heading>
          <p className={styles.lead}>The CedarLoom sites and the Orca plugins, in one place.</p>
        </div>
      </header>
      <main className={`container ${styles.main}`}>
        <section className={styles.section}>
          <Heading as="h2">Sites</Heading>
          <ul className={styles.cards}>
            {sites.map(({label, href}) => (
              <li key={href} className={styles.card}>
                <Link href={href} className={styles.cardLink}>
                  <span className={styles.cardTitle}>{label}</span>
                  <span className={styles.cardMeta}>{href.replace(/^https:\/\//, '')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <Heading as="h2">Orca plugins</Heading>
          <p>
            Plugins for <Link href="https://github.com/stablyai/orca">Orca</Link>, an app for running coding agents.
            Each page shows the plugin's README at its newest release.
          </p>
          <ul className={styles.cards}>
            {plugins.map(({name, tag, description}) => (
              <li key={name} className={styles.card}>
                <Link to={`/${name}/`} className={styles.cardLink}>
                  <span className={styles.cardTitle}>{name}</span>
                  <span className={styles.cardMeta}>{tag}</span>
                  {description && <span className={styles.cardText}>{description}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}

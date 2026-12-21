import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import type {Card, Products} from '../../scripts/sources.mts';
import styles from './index.module.css';

// The hub of the integrations: every product of products.json with a program.
export default function Integrations(): ReactNode {
  const fields = useDocusaurusContext().siteConfig.customFields as {products: Card[]; programs: Products['programs']};
  const plugins = fields.products.filter(({program}) => program);
  return (
    <Layout title="Integrations" description="Plugins that bring CedarLoom and its tools into other programs.">
      <main className={`container ${styles.main}`} data-pagefind-body>
        <section className={styles.section}>
          <Heading as="h1">Integrations</Heading>
          <p>
            Integrations are plugins that bring CedarLoom and its tools into other programs. They are for{' '}
            {Object.entries(fields.programs).map(([name, url], i) => (
              <span key={name}>
                {i > 0 && ', '}
                <Link href={url} target="_self">
                  {name}
                </Link>
              </span>
            ))}
            .
          </p>
          <ul className={`${styles.cards} ${styles.pairs}`}>
            {plugins.map(({name, docs, page, description, program, status}) => (
              <li key={name} className={`${styles.card} ${styles.linked}`}>
                <Link {...(page ? {to: `/${page}/`} : {href: docs, target: '_self'})} className={styles.cardBody}>
                  <span className={styles.cardTitle}>{name}</span>
                  <span className={styles.cardMeta}>
                    For {program}
                    {status === 'experimental' && ' · Experimental'}
                  </span>
                  <span className={styles.cardText}>{description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}

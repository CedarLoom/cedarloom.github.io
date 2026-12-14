import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import type {Readme, programs} from '../../scripts/sources.mts';
import styles from './index.module.css';

// The hub of the integrations: every plugin of scripts/sources.mts with its program.
export default function Integrations(): ReactNode {
  const fields = useDocusaurusContext().siteConfig.customFields as {plugins: Readme[]; programs: typeof programs};
  return (
    <Layout title="Integrations" description="Plugins that bring CedarLoom and its tools into other programs, each with its README at its newest release.">
      <main className={`container ${styles.main}`} data-pagefind-body>
        <section className={styles.section}>
          <Heading as="h1">Integrations</Heading>
          <p>
            Integrations are plugins that bring CedarLoom and its tools into other programs. Each page shows the
            plugin's README at its newest release. They are for{' '}
            {Object.entries(fields.programs).map(([name, {url}], i) => (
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
            {fields.plugins.map(({name, description, program}) => (
              <li key={name} className={`${styles.card} ${styles.linked}`}>
                <Link to={`/${name}/`} className={styles.cardBody}>
                  <span className={styles.cardTitle}>{name}</span>
                  <span className={styles.cardMeta}>For {program}</span>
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

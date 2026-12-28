import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import type {Card, Products} from '../../scripts/sources.mts';
import styles from './index.module.css';

// The hub of the integrations: every product of products.json with a program, by program and name.
export default function Integrations(): ReactNode {
  const fields = useDocusaurusContext().siteConfig.customFields as {products: Card[]; programs: Products['programs']};
  const programs = Object.entries(fields.programs).sort(([a], [b]) => a.localeCompare(b));
  const plugins = fields.products.flatMap((product) => (product.main ? [] : [product])).sort((a, b) => a.label.localeCompare(b.label));
  return (
    <Layout title="Integrations" description="Plugins for Orca and extensions of the CedarLoom app.">
      <main className={`container ${styles.main}`} data-pagefind-body>
        <section className={styles.section}>
          <Heading as="h1">Integrations</Heading>
          <p>
            Plugins for{' '}
            <Link href={fields.programs.Orca} target="_self">
              Orca
            </Link>{' '}
            and extensions of the{' '}
            <Link href={fields.programs['CedarLoom app']} target="_self">
              CedarLoom app
            </Link>
            , grouped by program. The extensions listed here ship with CedarLoom and are off until you turn them on. To
            build your own, start with{' '}
            <Link href="https://cedarloom.github.io/cedarloom/extensions/your-first-extension" target="_self">
              Your first extension
            </Link>
            .
          </p>
        </section>
        {programs.map(([program]) => (
          <section key={program} className={styles.section}>
            <Heading as="h2" id={program.toLowerCase().replaceAll(' ', '-')}>
              {program}
            </Heading>
            <ul className={`${styles.cards} ${styles.pairs}`}>
              {plugins
                .filter((plugin) => plugin.program === program)
                .map(({name, label, docs, moved, page, description, status}) => (
                  <li key={name} className={`${styles.card} ${styles.linked}`}>
                    <Link {...(page && !moved ? {to: `/${page}/`} : {href: moved ?? docs, target: '_self'})} className={styles.cardBody}>
                      <Heading as="h3" className={styles.cardTitle}>
                        {label}
                      </Heading>
                      <span className={styles.cardMeta}>
                        {name}
                        {status === 'experimental' && ' · Experimental'}
                      </span>
                      <span className={styles.cardText}>{description}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
    </Layout>
  );
}

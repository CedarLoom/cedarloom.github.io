import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ways from '../data/sponsor.json';
import styles from './index.module.css';

export default function Sponsor(): ReactNode {
  return (
    <Layout title="Support this project" description="Ways to give money to CedarLoom.">
      <main className={`container ${styles.main}`} data-pagefind-body>
        <section className={styles.section}>
          <Heading as="h1">Support this project</Heading>
          <p>
            CedarLoom is free and open source, made by one developer. Money pays for AI usage, hosting and maintenance.
            Nothing is locked behind it.
          </p>
          <ul>
            {ways.map(({name, url, note}) => (
              <li key={url}>
                <Link href={url} target="_self">
                  {name}
                </Link>
                . {note}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}

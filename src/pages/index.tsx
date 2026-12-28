import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import acknowledgementsData from '../data/acknowledgements.json';
import type {Card} from '../../scripts/sources.mts';
import styles from './index.module.css';

type Acknowledgement = {
  readonly name: string;
  readonly url: string;
  readonly note: string;
  readonly repositories: readonly string[];
};

// Curated by the owner only; no automatic sources.
const acknowledgements: readonly Acknowledgement[] = acknowledgementsData;

// Each claim matches the CedarLoom README and docs in CedarLoom/cedarloom.
const benefits = [
  {
    title: 'Checks sized to the risk',
    text: 'Type /workflow with a task. Before the first edit, the agent names its risk in one line you can check. A small fix stays quick. A critical change gets a spec, a check against it and a security review.',
  },
  {
    title: 'Working rules in every session',
    text: 'Every session starts with a short set of working rules. One of them: make the smallest change that does the whole task.',
  },
  {
    title: 'Releases stay yours',
    text: 'A guard refuses the gh commands it recognizes for merges, releases and repository settings. You take those steps yourself, unless you let the watcher merge.',
  },
  {
    title: 'Reviews by fresh agents',
    text: 'With /workflow, an agent that did not write the change reviews it before the pull request opens. The fix of a blocking finding is reviewed again. Small changes to plain docs text skip the review.',
  },
  {
    title: 'Issues become pull requests',
    text: 'Set a repository to build, label an issue ready, and the watcher starts a worker for it. The worker builds the issue in its own worktree and opens a pull request. By default no agent reviews it; a review is a setting. If you let the watcher merge, require checks on your default branch: with none required, a pull request without checks merges.',
  },
  {
    title: 'A record of what went wrong',
    text: 'A mishap log with one file per cause, and a usage report of the tools, skills and subagents your sessions use.',
  },
];

export default function Home(): ReactNode {
  const {products: cards} = useDocusaurusContext().siteConfig.customFields as {products: Card[]};
  return (
    <Layout description="CedarLoom has coding agents plan, test and review their own work before they hand a change to you. Free and open source.">
      <header className={styles.hero} data-pagefind-body data-pagefind-meta="title:CedarLoom">
        <div className="container">
          <ThemedImage
            className={styles.wordmark}
            alt="CedarLoom"
            sources={{light: useBaseUrl('/cedarloom-light.svg'), dark: useBaseUrl('/cedarloom-dark.svg')}}
          />
          <Heading as="h1" className={styles.title}>
            Coding agents that check their own work.
          </Heading>
          <p className={styles.lead}>
            CedarLoom has Claude Code plan, test and review its own work before it hands a change to you. It also runs
            in Codex, Google Antigravity, OpenCode and, experimentally, GitHub Copilot CLI. It has four parts: a plugin
            with its skills, a command line tool, an optional watcher that builds your issues, and an optional app that
            shows your projects in the browser.
          </p>
          <p className={styles.terms}>Free and open source under the MIT license. No CedarLoom account.</p>
          <div className={styles.actions}>
            <Link className="button button--primary button--lg" href="https://cedarloom.github.io/cedarloom/" target="_self">
              Get started
            </Link>
            <Link className="button button--secondary button--lg" href="https://github.com/CedarLoom/cedarloom" target="_self">
              GitHub
            </Link>
          </div>
        </div>
      </header>
      <main className={`container ${styles.main}`} data-pagefind-body>
        <section className={styles.section}>
          <Heading as="h2">What you get</Heading>
          <ul className={styles.cards}>
            {benefits.map(({title, text}) => (
              <li key={title} className={styles.card}>
                <div className={styles.cardBody}>
                  <Heading as="h3" className={styles.cardTitle}>
                    {title}
                  </Heading>
                  <span className={styles.cardText}>{text}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <Heading as="h2" id="products">
            Products
          </Heading>
          <p className={styles.sectionLead}>
            Every CedarLoom product keeps its docs with its code, versioned with its releases. Each card links its docs and
            its repository. The docs mark what is still experimental. Plugins for Orca and extensions of the CedarLoom app
            are on <Link to="/integrations/">Integrations</Link>.
          </p>
          <ul className={styles.cards}>
            {cards.filter(({main}) => main).map(({name, repo, docs, page, description, status}) => (
              <li key={name} className={styles.card}>
                <div className={styles.cardBody}>
                  <Heading as="h3" className={styles.cardTitle}>
                    <Link {...(page ? {to: `/${page}/`} : {href: docs, target: '_self'})}>{name}</Link>
                  </Heading>
                  <span className={styles.cardMeta}>
                    <Link href={`https://github.com/${repo}`} target="_self">
                      {repo}
                    </Link>
                  </span>{' '}
                  <span className={styles.cardText}>{description}</span>
                  {status === 'experimental' && (
                    <ul className={styles.tags}>
                      <li className={styles.tag}>Experimental</li>
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <Heading as="h2" id="acknowledgements">
            Acknowledgements
          </Heading>
          <p className={styles.sectionLead}>Hand-picked projects and research whose ideas shaped CedarLoom.</p>
          <ul className={`${styles.cards} ${styles.pairs}`}>
            {acknowledgements.map(({name, url, note, repositories}) => (
              <li key={url} className={styles.card}>
                <div className={styles.cardBody}>
                  <Heading as="h3" className={styles.cardTitle}>
                    <Link href={url} target="_self">
                      {name}
                    </Link>
                  </Heading>
                  <span className={styles.cardMeta}>
                    In{' '}
                    {repositories.map((repo, i) => (
                      <span key={repo}>
                        {i > 0 && ', '}
                        <Link href={`https://github.com/${repo}`} target="_self">
                          {repo}
                        </Link>
                      </span>
                    ))}
                  </span>{' '}
                  <span className={styles.cardText}>{note}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}

import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import styles from './index.module.css';

// Each claim matches the CedarLoom README and docs in CedarLoom/cedarloom.
const benefits = [
  {
    title: 'Checks sized to the risk',
    text: 'Before the first edit, the agent names the risk of the task in one line you can check. A small fix stays quick. A risky change gets a spec, a verifier and a security pass.',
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
    text: 'An agent that did not write the change reviews it before the pull request opens. Another one rechecks the fixes.',
  },
  {
    title: 'Issues become pull requests',
    text: 'Hand the coordinator a list of issues, or set the watcher to build the ones you label. A worker builds each in its own worktree, has it reviewed and opens a pull request.',
  },
  {
    title: 'A record of what went wrong',
    text: 'Turn on the monitor for a mishap log with one file per cause, and a usage report of the tools, skills and subagents your sessions use.',
  },
];

const more = [
  {
    title: 'Directory',
    href: 'https://cedarloom.github.io/directory/',
    text: 'Links to Claude Code skills, plugins, marketplaces, agents and MCP servers, with tags.',
  },
  {
    title: 'Orca plugins',
    href: '/orca/',
    text: 'CedarLoom, Ponytail and claude-swap in Orca, an app for running coding agents.',
  },
  {
    title: 'Second Brain',
    href: 'https://github.com/CedarLoom/second-brain',
    text: 'A local Markdown second brain for work: notes, tasks, people and follow-ups from your agents.',
  },
  {
    title: 'Track Record',
    href: 'https://github.com/CedarLoom/track-record',
    text: 'A Claude plugin and skill that turns two minutes of weekly notes into evidence for your next review.',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout description="CedarLoom has Claude Code plan, test and review its own work before it hands a change to you. Free and open source.">
      <header className={styles.hero}>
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
            in Codex and Google Antigravity.
          </p>
          <p className={styles.terms}>Free and open source under the MIT license. No CedarLoom account. No app to run.</p>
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
      <main className={`container ${styles.main}`}>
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
          <Heading as="h2">More from CedarLoom</Heading>
          <ul className={`${styles.cards} ${styles.pairs}`}>
            {more.map(({title, href, text}) => (
              <li key={title} className={`${styles.card} ${styles.linked}`}>
                <Link href={href} target="_self" className={styles.cardBody}>
                  <span className={styles.cardTitle}>{title}</span>
                  <span className={styles.cardMeta}>{href.startsWith('/') ? `cedarloom.github.io${href}` : href.replace(/^https:\/\//, '')}</span>
                  <span className={styles.cardText}>{text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}

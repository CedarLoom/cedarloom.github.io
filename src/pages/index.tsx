import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import acknowledgementsData from '../data/acknowledgements.json';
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
    text: 'Before the first edit, the agent names the risk of the task in one line you can check. A small fix stays quick. A risky change gets a spec, a check against it and a security review.',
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
    text: 'An agent that did not write the change reviews it before the pull request opens, and checks each fix of what it found.',
  },
  {
    title: 'Issues become pull requests',
    text: 'Label an issue ready and the watcher starts a worker for it. The worker builds the issue in its own worktree, has it reviewed and opens a pull request.',
  },
  {
    title: 'A record of what went wrong',
    text: 'A mishap log with one file per cause, and a usage report of the tools, skills and subagents your sessions use.',
  },
];

const more = [
  {
    title: 'App',
    href: 'https://cedarloom.github.io/app/',
    text: 'Your project and the watcher in your browser: every issue from ready to merged, the tokens per merged change, and runs you can undo.',
  },
  {
    title: 'Directory',
    href: 'https://cedarloom.github.io/directory/',
    text: 'Skills and plugins for Claude Code, Codex, Google Antigravity and OpenCode, each with a score from 0 to 100 and a link to its source.',
  },
  {
    title: 'Integrations',
    href: '/integrations/',
    text: 'CedarLoom, Ponytail and claude-swap in Orca, an app for running coding agents.',
  },
];

// Each text and Experimental tag matches the product's README; a feature without a tag is Stable there.
const products: readonly {
  readonly name: string;
  readonly docs: string;
  readonly text: string;
  readonly more: ReactNode;
  readonly experimental: readonly string[];
}[] = [
  {
    name: 'second-brain',
    docs: 'https://cedarloom.github.io/vault/second-brain',
    text: 'A personal work brain in a local Markdown vault, kept by your coding agent.',
    more: 'One plugin for Claude Code, Codex, Antigravity and Copilot CLI. It keeps projects, people, commitments and decisions.',
    experimental: [
      'Goals, rules and agent setup steps',
      'Session hooks in Codex, Antigravity and Copilot CLI',
      'Obsidian views',
      'Web Clipper template',
      'Hermes runtime and schedule',
    ],
  },
  {
    name: 'wiki',
    docs: 'https://cedarloom.github.io/vault/wiki',
    text: 'Shared team knowledge base for coding agents: a reviewed Markdown wiki in git on cvault.',
    more: (
      <>
        One plugin for Claude Code, Codex, Antigravity and Copilot CLI, with four skills: <code>wiki-setup</code>,{' '}
        <code>wiki-ingest</code>, <code>wiki-ask</code> and <code>wiki-lint</code>.
      </>
    ),
    experimental: [
      'Team review pull requests',
      'Ask write-back as a JSON Canvas',
      'Promote a record by hand',
      'Obsidian views',
      'Web Clipper template',
      'Scheduled ingest and lint with Hermes',
    ],
  },
  {
    name: 'vault',
    docs: 'https://cedarloom.github.io/vault/cli',
    text: 'Write gateway for Markdown vaults in git: lock, block ids, sources, rules screen, commits.',
    more: (
      <>
        The <code>cvault</code> CLI that second-brain and wiki write through. Install it with{' '}
        <code>npm install --global @cedarloom/vault</code>.
      </>
    ),
    experimental: ['shared and team profiles', 'cvault daily msg'],
  },
];

export default function Home(): ReactNode {
  return (
    <Layout description="CedarLoom has Claude Code plan, test and review its own work before it hands a change to you. Free and open source.">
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
            in Codex, Google Antigravity and OpenCode.
          </p>
          <p className={styles.terms}>Free and open source under the MIT license. No CedarLoom account. One plugin to install.</p>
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
          <Heading as="h2" id="work-knowledge">
            Work knowledge in Markdown
          </Heading>
          <p className={styles.sectionLead}>
            Your coding agent files what you learn at work into Markdown in git: second-brain for you, wiki for your team,
            both through vault in{' '}
            <Link href="https://github.com/CedarLoom/vault" target="_self">
              CedarLoom/vault
            </Link>
            , with shared{' '}
            <Link href="https://cedarloom.github.io/vault/" target="_self">
              docs
            </Link>
            . Each feature is Stable unless tagged Experimental.
          </p>
          <ul className={styles.cards}>
            {products.map(({name, docs, text, more, experimental}) => (
              <li key={name} className={styles.card}>
                <div className={styles.cardBody}>
                  <Heading as="h3" className={styles.cardTitle}>
                    <Link href={docs} target="_self">
                      {name}
                    </Link>
                  </Heading>
                  <span className={styles.cardMeta}>
                    <Link href={docs} target="_self">
                      Docs
                    </Link>
                    {' · '}
                    <Link href="https://github.com/CedarLoom/vault" target="_self">
                      CedarLoom/vault
                    </Link>
                  </span>
                  <span className={styles.cardText}>{text}</span>
                  <span className={styles.cardText}>{more}</span>
                  <span className={styles.cardMeta} id={`${name}-experimental`}>
                    Experimental
                  </span>
                  <ul className={styles.tags} aria-labelledby={`${name}-experimental`}>
                    {experimental.map((feature) => (
                      <li key={feature} className={styles.tag}>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <Heading as="h2">More from CedarLoom</Heading>
          <ul className={styles.cards}>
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
                  </span>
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

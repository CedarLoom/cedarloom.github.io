import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import acknowledgementsData from '../data/acknowledgements.json';
import type {Card, Products} from '../../scripts/sources.mts';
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

// Each text and Experimental tag matches CedarLoom/vault docs; a feature without a tag is Stable there.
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
    text: 'Personal prose-note vault on Hermes Agent, Obsidian, and git: topics, hubs, decisions, research, and daily notes with sources and confidence.',
    more: (
      <>
        One plugin pack for Claude Code, Codex, Antigravity, and Copilot CLI. Includes five skills (<code>brain-setup</code>,{' '}
        <code>brain-ingest</code>, <code>brain-daily</code>, <code>brain-weekly</code>, and <code>brain-ask</code>) and
        one <code>SessionStart</code> capture hook.
      </>
    ),
    experimental: ['Hermes Agent live execution', 'Copilot CLI live plugin install', 'Windows support'],
  },
  {
    name: 'wiki',
    docs: 'https://cedarloom.github.io/vault/wiki',
    text: 'Team-only reviewed Markdown knowledge base in git with review branches, pull requests, CI checks, and screened UTF-8 sources up to 256 KB.',
    more: (
      <>
        One plugin pack for Claude Code, Codex, Antigravity, and Copilot CLI. Includes four skills (<code>wiki-setup</code>,{' '}
        <code>wiki-ingest</code>, <code>wiki-ask</code>, and <code>wiki-lint</code>) and no hooks.
      </>
    ),
    experimental: ['Hermes Agent live execution', 'Copilot CLI live plugin install', 'Windows support'],
  },
  {
    name: 'vault',
    docs: 'https://cedarloom.github.io/vault/cli',
    text: 'Slim 7-command cvault CLI for Markdown vaults in git: typed personal and team presets, screening, a pre-commit hook, and CI checks.',
    more: (
      <>
        <code>@cedarloom/vault</code> 2.0.0 requires Node.js 22 or later and depends only on <code>yaml</code>. Install
        with <code>npm install -g --ignore-scripts @cedarloom/vault@2</code>.
      </>
    ),
    experimental: ['Windows support'],
  },
];

export default function Home(): ReactNode {
  const {products: cards, programs} = useDocusaurusContext().siteConfig.customFields as {products: Card[]; programs: Products['programs']};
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
            Your coding agent files what you learn at work into Markdown on Hermes Agent, Obsidian, and git: second-brain
            for you, wiki for your team, both through vault in{' '}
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
          <Heading as="h2" id="products">
            Products
          </Heading>
          <p className={styles.sectionLead}>
            Every CedarLoom product keeps its docs with its code, versioned with its releases. Each card links its docs and
            its repository.
          </p>
          <ul className={styles.cards}>
            {cards.map(({name, repo, docs, page, description, status, program}) => (
              <li key={repo} className={styles.card}>
                <div className={styles.cardBody}>
                  <Heading as="h3" className={styles.cardTitle}>
                    <Link {...(page ? {to: `/${page}/`} : {href: docs, target: '_self'})}>{name}</Link>
                  </Heading>
                  <span className={styles.cardMeta}>
                    <Link href={`https://github.com/${repo}`} target="_self">
                      {repo}
                    </Link>
                    {program && (
                      <>
                        {' · For '}
                        <Link href={programs[program]} target="_self">
                          {program}
                        </Link>
                      </>
                    )}
                  </span>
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

import {type DetailedHTMLProps, type HTMLAttributes, type ReactNode, useEffect, useRef} from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import type {SearchSites} from '../../scripts/sources.mts';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pagefind-modal-trigger': HTMLAttributes<HTMLElement>;
      'pagefind-modal': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

declare global {
  interface Window {
    PagefindComponents: {configureInstance(name: string, options: {mergeIndex: {bundlePath: string}[]}): void};
  }
}

// The button and dialog of Pagefind's Component UI, set up once its script has run, which defines the elements and sets
// window.PagefindComponents.
function Search(): ReactNode {
  const {indexes, uncovered} = useDocusaurusContext().siteConfig.customFields!.search as SearchSites;
  const modal = useRef<HTMLElement>(null);
  useEffect(() => {
    void customElements.whenDefined('pagefind-modal').then(() => {
      // Before the first search, which loads the index. Each result links under its index's site.
      // shortcut: an index gone since the build fails the whole search until the next build; load each on its own if that bites.
      window.PagefindComponents.configureInstance('default', {mergeIndex: indexes.map((bundlePath) => ({bundlePath}))});
      // Added to the footer the dialog builds: handing it its parts as children makes its header set up twice.
      if (!uncovered.length) return;
      const note = Object.assign(document.createElement('p'), {className: 'search-uncovered'});
      const links = uncovered.flatMap(({name, docs}, i) => [i ? ', ' : '', Object.assign(document.createElement('a'), {href: docs, textContent: name})]);
      note.append('Not searched: ', ...links);
      // Nothing when the bar has left the page meanwhile.
      modal.current?.querySelector('pagefind-modal-footer')?.prepend(note);
    });
  }, [indexes, uncovered]);
  return (
    <>
      <pagefind-modal-trigger />
      <pagefind-modal ref={modal} />
    </>
  );
}

// The top bar's search. Pagefind's script and styles come from the index that `npm run build` writes to
// build/pagefind/, so under `npm start` the button stays empty. The elements mount after hydration: the script fills
// them before React hydrates, which would not match the server HTML. The slot holds the button's room until then.
export default function SearchBar(): ReactNode {
  return (
    <div className="search-slot">
      <BrowserOnly>{() => <Search />}</BrowserOnly>
    </div>
  );
}

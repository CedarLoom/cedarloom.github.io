import type {HTMLAttributes, ReactNode} from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pagefind-modal-trigger': HTMLAttributes<HTMLElement>;
      'pagefind-modal': HTMLAttributes<HTMLElement>;
    }
  }
}

// The top bar's search: Pagefind's Component UI, a button that opens the search dialog. Its script and styles come from
// the index that `npm run build` writes to build/pagefind/, so under `npm start` the button stays empty. The elements
// mount after hydration: the script fills them before React hydrates, which would not match the server HTML.
export default function SearchBar(): ReactNode {
  return (
    <BrowserOnly>
      {() => (
        <>
          <pagefind-modal-trigger />
          <pagefind-modal />
        </>
      )}
    </BrowserOnly>
  );
}

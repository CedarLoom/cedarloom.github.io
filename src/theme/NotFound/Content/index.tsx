import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {PageMetadata} from '@docusaurus/theme-common';
import Heading from '@theme/Heading';

// The 404 page. Its title is set here, inside the layout, whose own title would win over one set around it.
export default function NotFoundContent(): ReactNode {
  return (
    <main className="container margin-vert--xl">
      <PageMetadata title="Page not found" />
      <Heading as="h1">Page not found</Heading>
      <p>
        This page does not exist or has moved. Go to the <Link to="/#products">products</Link> or the{' '}
        <Link to="/integrations/">integrations</Link>, or use the search.
      </p>
    </main>
  );
}

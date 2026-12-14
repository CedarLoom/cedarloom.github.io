import type {ReactNode} from 'react';
import Content from '@theme-original/DocItem/Content';
import type ContentType from '@theme/DocItem/Content';
import type {WrapperProps} from '@docusaurus/types';

// A README page's title and text are what the search indexes, not its sidebar, table of contents or top bar.
export default function ContentWrapper(props: WrapperProps<typeof ContentType>): ReactNode {
  return (
    <div data-pagefind-body>
      <Content {...props} />
    </div>
  );
}

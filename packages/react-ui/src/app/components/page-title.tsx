import { useEffect } from 'react';

import { flagsHooks } from '@/hooks/flags-hooks';
import { PageTransition } from '@/components/page-transition';

type PageTitleProps = {
  title: string;
  children: React.ReactNode;
};

const PageTitle = ({ title, children }: PageTitleProps) => {
  const websiteBranding = flagsHooks.useWebsiteBranding();

  useEffect(() => {
    document.title = `${title} | ${websiteBranding.websiteName}`;
  }, [title, websiteBranding.websiteName]);

  return (
    <PageTransition>
      {children}
    </PageTransition>
  );
};

PageTitle.displayName = 'PageTitle';

export { PageTitle };

import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Logo } from '@repo/ui/components/logo';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo className="h-6 w-auto" />,
    },
    links: [
      {
        text: '开始使用',
        url: '/docs',
      },
      {
        text: 'RBAC',
        url: '/docs/auth-rbac',
      },
    ],
  };
}

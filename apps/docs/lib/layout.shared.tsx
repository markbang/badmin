import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: 'badmin Docs',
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

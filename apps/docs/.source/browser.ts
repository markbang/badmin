// @ts-nocheck
import { browser } from 'fumadocs-mdx/runtime/browser';
import type * as Config from '../source.config';

const create = browser<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>();
const browserCollections = {
  docs: create.doc("docs", {"architecture.md": () => import("../../../docs/architecture.md?collection=docs"), "auth-rbac.md": () => import("../../../docs/auth-rbac.md?collection=docs"), "customization.md": () => import("../../../docs/customization.md?collection=docs"), "development.md": () => import("../../../docs/development.md?collection=docs"), "getting-started.md": () => import("../../../docs/getting-started.md?collection=docs"), "index.md": () => import("../../../docs/index.md?collection=docs"), }),
};
export default browserCollections;
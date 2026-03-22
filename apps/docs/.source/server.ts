// @ts-nocheck
import * as __fd_glob_6 from "../../../docs/index.md?collection=docs"
import * as __fd_glob_5 from "../../../docs/getting-started.md?collection=docs"
import * as __fd_glob_4 from "../../../docs/development.md?collection=docs"
import * as __fd_glob_3 from "../../../docs/customization.md?collection=docs"
import * as __fd_glob_2 from "../../../docs/auth-rbac.md?collection=docs"
import * as __fd_glob_1 from "../../../docs/architecture.md?collection=docs"
import { default as __fd_glob_0 } from "../../../docs/meta.json?collection=docs"
import { server } from 'fumadocs-mdx/runtime/server';
import type * as Config from '../source.config';

const create = server<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>({"doc":{"passthroughs":["extractedReferences"]}});

export const docs = await create.docs("docs", "../../docs", {"meta.json": __fd_glob_0, }, {"architecture.md": __fd_glob_1, "auth-rbac.md": __fd_glob_2, "customization.md": __fd_glob_3, "development.md": __fd_glob_4, "getting-started.md": __fd_glob_5, "index.md": __fd_glob_6, });
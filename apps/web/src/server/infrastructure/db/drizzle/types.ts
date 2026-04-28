import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type {
  posts,
  categories,
  tags,
  authors,
  postsTags,
  postAuthors,
  auditLogs,
} from "./schema";

export type PostRow = InferSelectModel<typeof posts>;
export type PostInsert = InferInsertModel<typeof posts>;
export type CategoryRow = InferSelectModel<typeof categories>;
export type CategoryInsert = InferInsertModel<typeof categories>;
export type TagRow = InferSelectModel<typeof tags>;
export type TagInsert = InferInsertModel<typeof tags>;
export type AuthorRow = InferSelectModel<typeof authors>;
export type AuthorInsert = InferInsertModel<typeof authors>;
export type PostsTagsRow = InferSelectModel<typeof postsTags>;
export type PostAuthorsRow = InferSelectModel<typeof postAuthors>;
export type AuditLogRow = InferSelectModel<typeof auditLogs>;
export type AuditLogInsert = InferInsertModel<typeof auditLogs>;

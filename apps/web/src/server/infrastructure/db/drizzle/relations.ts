import { relations } from "drizzle-orm";
import {
  posts,
  categories,
  tags,
  authors,
  postsTags,
  postAuthors,
} from "./schema";

export const postsRelations = relations(posts, ({ one, many }) => ({
  category: one(categories, {
    fields: [posts.categoryId],
    references: [categories.id],
  }),
  postsTags: many(postsTags),
  postAuthors: many(postAuthors),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  posts: many(posts),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  postsTags: many(postsTags),
}));

export const authorsRelations = relations(authors, ({ many }) => ({
  postAuthors: many(postAuthors),
}));

export const postsTagsRelations = relations(postsTags, ({ one }) => ({
  post: one(posts, {
    fields: [postsTags.postId],
    references: [posts.id],
  }),
  tag: one(tags, {
    fields: [postsTags.tagId],
    references: [tags.id],
  }),
}));

export const postAuthorsRelations = relations(postAuthors, ({ one }) => ({
  post: one(posts, {
    fields: [postAuthors.postId],
    references: [posts.id],
  }),
  author: one(authors, {
    fields: [postAuthors.authorId],
    references: [authors.id],
  }),
}));

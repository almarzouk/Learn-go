-- One index gives the order of the list, the place of the cursor and the prefix search.
DROP INDEX books_title_idx;
CREATE INDEX books_title_order ON books (lower(title) COLLATE "C", id);
-- Words anywhere in the title or the author, for the assistant.
CREATE INDEX books_words ON books USING gin (to_tsvector('simple', title || ' ' || author));

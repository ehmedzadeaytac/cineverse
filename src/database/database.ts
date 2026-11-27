import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "cineverse.db";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

      await db.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS recent_movies (
          user_id INTEGER NOT NULL,
          movie_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          poster_path TEXT,
          vote_average REAL NOT NULL,
          viewed_at INTEGER NOT NULL,
          PRIMARY KEY (user_id, movie_id)
        );
      `);

      return db;
    })().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }

  return dbPromise;
}
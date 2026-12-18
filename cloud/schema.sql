CREATE TABLE IF NOT EXISTS recordings (
 id TEXT PRIMARY KEY, dialect TEXT NOT NULL, topic TEXT NOT NULL,
 mime TEXT NOT NULL, audio BLOB NOT NULL, created INTEGER DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS recordings_time ON recordings(created);

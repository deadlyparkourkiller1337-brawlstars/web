CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description JSONB NOT NULL,
    date VARCHAR(50) NOT NULL
);
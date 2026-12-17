
import { Pool } from 'pg';

// --Настройки подключения к базе данных PostgreSQL--
const pool = new Pool({
    user: 'postgres',
    password: '1234',
    host: 'localhost',
    port: 5433,
    database: 'notes',
});

// --Получение всех заметок из таблицы --
export async function getNotes() {
    return await pool.query(
        'SELECT id, title, description, date::text AS date FROM notes ORDER BY id DESC'
    );
}

// --Добавление новой заметки в базу данных--
export async function createNote(note) {
    const res = await pool.query(
        'INSERT INTO notes (title, description, date) VALUES ($1, $2, $3) RETURNING id',
        [note.title, note.description, note.date]
    );

    return {
        status: true,
        data: { ...note, id: res.rows[0].id }
    };
}

// --Обновление текста заметки--
export async function updateNote(id, description) {
    await pool.query(
        'UPDATE notes SET description = $1 WHERE id = $2',
        [description, id]
    );
}

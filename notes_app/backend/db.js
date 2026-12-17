import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
    user: 'postgres',
    host: '127.0.0.1',
    database: 'notes',
    password: 'example',
    port: 5432,
});

export async function getNotes() {
    const client = await pool.connect();
    try {
        const res = await client.query('SELECT * FROM notes ORDER BY id DESC');
        return { status: true, data: res.rows };
    } catch (e) {
        console.log(e);
        return { status: false, data: [] };
    } finally {
        client.release();
    }
}

export async function createNote(note) {
    const client = await pool.connect();
    try {
        const res = await client.query(
            'INSERT INTO notes VALUES (DEFAULT, $1, $2, $3) RETURNING *',
            [note.title, JSON.stringify(note.description), note.date]
        );
        return { status: true, data: res.rows[0] };
    } catch (e) {
        console.log(e);
        return { status: false, data: null };
    } finally {
        client.release();
    }
}

export async function updateNote(id, title, description) {
    const client = await pool.connect();
    try {
        const res = await client.query(
            'UPDATE notes SET title = $1, description = $2 WHERE id = $3 RETURNING *',
            [title, JSON.stringify(description), id]
        );
        return { status: true, data: res.rows[0] };
    } catch (e) {
        console.log(e);
        return { status: false, data: null };
    } finally {
        client.release();
    }
}

export async function deleteNote(id) {
    const client = await pool.connect();
    try {
        await client.query('DELETE FROM notes WHERE id = $1', [id]);
        return { status: true };
    } catch (e) {
        console.log(e);
        return { status: false };
    } finally {
        client.release();
    }
}
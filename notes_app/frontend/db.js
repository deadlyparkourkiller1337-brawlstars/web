const API_URL = 'http://127.0.0.1' + ':3000/notes';

export async function getNotes() {
    const res = await fetch(API_URL);
    return await res.json();
}

export async function createNote(note) {
    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note)
    });
    return await res.json();
}

export async function updateNote(id, title, description) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
    });
    return await res.json();
}

export async function deleteNote(id) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
    });
    return await res.json();
}
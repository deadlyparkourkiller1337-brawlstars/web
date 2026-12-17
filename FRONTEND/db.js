
const SRV = 'http://127.0.0.1:3000'

export async function getNotes() {
    const result = await fetch(`${SRV}/notes`, {
        method: 'GET'
    });

    return await result.json();
}

// новая заметка на сервер--
export async function createNote(note) {
    const result = await fetch(`${SRV}/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(note)
    });

    return await result.json();
}

// -- сохрананение изменения текста  заметки--
export async function updateNote(id, description) {
    await fetch(`${SRV}/notes/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ description })
    });
}

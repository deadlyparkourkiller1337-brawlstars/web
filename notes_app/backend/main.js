import express from 'express';
import cors from 'cors';
import { getNotes, createNote, deleteNote, updateNote } from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/notes', async (req, res) => {
    const result = await getNotes();
    res.json(result);
});

app.post('/notes', async (req, res) => {
    const result = await createNote(req.body);
    res.json(result);
});

app.put('/notes/:id', async (req, res) => {
    const result = await updateNote(req.params.id, req.body.title, req.body.description);
    res.json(result);
});

app.delete('/notes/:id', async (req, res) => {
    const result = await deleteNote(req.params.id);
    res.json(result);
});

app.listen(3000, '127.0.0.1', () => {
    console.log('Сервер запущен на http://127.0.0.1:3000');
});
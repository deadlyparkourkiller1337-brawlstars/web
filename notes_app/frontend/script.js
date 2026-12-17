import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { getNotes, createNote, deleteNote, updateNote } from './db.js';

let saveTimeout = null;

function scheduleSave() {
    if (!currentNote) return;

    currentNote.title = editorTitle.textContent.trim() || 'Без названия';
    currentNote.description = editor.getJSON();
    renderNavbar();

    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(async () => {
        await updateNote(currentNote.id, currentNote.title, currentNote.description);
    }, 500);
}

const editor = new Editor({
    element: document.querySelector('#editor-content'),
    extensions: [StarterKit],
    content: '<p>Hello World!</p>',
    onUpdate() {
        scheduleSave();
    }
});

const buttons = document.querySelectorAll('[data-tiptap-button]');
buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const command = button.dataset.tiptapButton;
        switch (command) {
            case 'bold':
                editor.chain().focus().toggleBold().run();
                break;
            case 'italic':
                editor.chain().focus().toggleItalic().run();
                break;
            case 'strike':
                editor.chain().focus().toggleStrike().run();
                break;
            case 'code':
                editor.chain().focus().toggleCode().run();
                break;
            case 'h1':
                editor.chain().focus().toggleHeading({ level: 1 }).run();
                break;
            case 'h2':
                editor.chain().focus().toggleHeading({ level: 2 }).run();
                break;
            case 'bulletList':
                editor.chain().focus().toggleBulletList().run();
                break;
            case 'orderedList':
                editor.chain().focus().toggleOrderedList().run();
                break;
            case 'blockquote':
                editor.chain().focus().toggleBlockquote().run();
                break;
            case 'codeBlock':
                editor.chain().focus().toggleCodeBlock().run();
                break;
        }
    });
});

const iconHide = document.getElementById('hide');
const app = document.getElementById('app');
const createBtn = document.getElementById('create-btn');
const modal = document.getElementById('shadow');
const btnSave = document.getElementById('btn-save');
const btnClose = document.getElementById('btn-close');
const formTitle = document.getElementById('form-title');
const formDescription = document.getElementById('form-description');
const navbarElement = document.getElementById('navbar');
const editorTitle = document.getElementById('editor-title');
const editorDate = document.getElementById('editor-date');
const delBtn = document.getElementById('del-btn');

const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
let notes = [];
let currentNote = null;

editorTitle.addEventListener('input', () => {
    scheduleSave();
});

function openNote(note) {
    currentNote = note;
    editorTitle.textContent = note.title;
    editorDate.textContent = note.date;
    editor.commands.setContent(note.description);
}

iconHide.addEventListener('click', () => {
    app.classList.toggle('app_navbar-hidden');
});

createBtn.addEventListener('click', () => {
    modal.style.display = 'flex';
});

btnClose.addEventListener('click', (e) => {
    e.preventDefault();
    modal.style.display = 'none';
});

btnSave.addEventListener('click', async (e) => {
    e.preventDefault();

    const today = new Date().toISOString().slice(0, 10);
    const note = {
        title: formTitle.value || 'Новая заметка',
        description: {
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [
                        {
                            text: formDescription.value || ' ',
                            type: 'text'
                        }
                    ]
                }
            ]
        },
        date: today
    };

    try {
        const res = await createNote(note);
        if (res.status === false) {
            console.log('Что-то не так при сохранении');
            return;
        }
        notes.unshift(res.data);
        openNote(res.data);

        formTitle.value = '';
        formDescription.value = '';
        modal.style.display = 'none';
        renderNavbar();
    } catch (err) {
        console.log(err);
    }
});

function getNoteHTML(note) {
    const rootElement = document.createElement('div');
    rootElement.classList.add('navbar__month-note');

    const dateElement = document.createElement('div');
    dateElement.classList.add('navbar__month-note-date');

    const dateObj = new Date(note.date);

    const num = document.createElement('div');
    num.classList.add('navbar__month-note-num');
    num.innerHTML = dateObj.getDate();

    const day = document.createElement('div');
    day.classList.add('navbar__month-note-day');
    day.innerHTML = days[dateObj.getDay()];

    dateElement.appendChild(num);
    dateElement.appendChild(day);

    const descElement = document.createElement('div');
    descElement.classList.add('navbar__month-note-description');

    const title = document.createElement('div');
    title.innerHTML = `<b>${note.title}</b>`;

    const previewText = note.description?.content?.[0]?.content?.[0]?.text || '';
    const description = document.createElement('div');
    description.innerHTML = `${previewText.slice(0, 50)}...`;

    descElement.appendChild(title);
    descElement.appendChild(description);

    rootElement.appendChild(dateElement);
    rootElement.appendChild(descElement);

    return rootElement;
}

function renderNavbar() {
    navbarElement.innerHTML = '';

    for (let note of notes) {
        const noteHTML = getNoteHTML(note);

        if (currentNote && note.id === currentNote.id) {
            noteHTML.classList.add('navbar__month-note_active');
        }

        noteHTML.addEventListener('click', () => {
            openNote(note);
            renderNavbar();
        });

        navbarElement.appendChild(noteHTML);
    }
}

delBtn.addEventListener('click', async () => {
    if (!currentNote) return;

    const res = await deleteNote(currentNote.id);
    if (res.status) {
        notes = notes.filter((n) => n.id !== currentNote.id);

        if (notes.length > 0) {
            openNote(notes[0]);
        } else {
            currentNote = null;
            editorTitle.textContent = '';
            editorDate.textContent = '';
            editor.commands.setContent('');
        }
        renderNavbar();
    }
});

async function init() {
    const res = await getNotes();
    if (res.status) {
        notes = res.data;
        if (notes.length > 0) {
            openNote(notes[0]);
        }
        renderNavbar();
    }
}

init();
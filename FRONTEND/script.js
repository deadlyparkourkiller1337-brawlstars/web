
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { getNotes, createNote, updateNote } from './db.js'

const saveTimers = {}
let notes = []
let currentNote = null

// --создание  редактора и авт. сохранение изменений--
const editor = new Editor({
    element: document.querySelector('#editor__content'),
    extensions: [StarterKit],
    content: '',

    onUpdate: () => {
        if (!currentNote || !currentNote.id) return

        currentNote.description = editor.getJSON()

        const note = currentNote

        clearTimeout(saveTimers[note.id])

        saveTimers[note.id] = setTimeout(async () => {
            try {
                await updateNote(note.id, note.description)
            } catch (error) {
                console.error('Ошибка сохранения заметки:', error)
            }
        }, 500)
    }
})

const buttons = document.querySelectorAll('[data-tiptap-button]')

const commands = {
    bold: () => editor.chain().focus().toggleBold().run(),
    italic: () => editor.chain().focus().toggleItalic().run(),
    strike: () => editor.chain().focus().toggleStrike().run(),
    code: () => editor.chain().focus().toggleCode().run(),
    h1: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    h2: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    bulletList: () => editor.chain().focus().toggleBulletList().run(),
    orderedList: () => editor.chain().focus().toggleOrderedList().run(),
    blockquote: () => editor.chain().focus().toggleBlockquote().run(),
    codeBlock: () => editor.chain().focus().toggleCodeBlock().run()
}

buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const command = button.dataset.tiptapButton

        if (commands[command]) {
            commands[command]()
        }

        updateActiveButtons()
    })
})

function updateActiveButtons() {
    const activeStates = {
        bold: editor.isActive('bold'),
        italic: editor.isActive('italic'),
        strike: editor.isActive('strike'),
        code: editor.isActive('code'),
        h1: editor.isActive('heading', { level: 1 }),
        h2: editor.isActive('heading', { level: 2 }),
        bulletList: editor.isActive('bulletList'),
        orderedList: editor.isActive('orderedList'),
        blockquote: editor.isActive('blockquote'),
        codeBlock: editor.isActive('codeBlock')
    }

    buttons.forEach((button) => {
        const command = button.dataset.tiptapButton
        button.classList.toggle('is-active', Boolean(activeStates[command]))
    })
}

editor.on('selectionUpdate', updateActiveButtons)
editor.on('update', updateActiveButtons)

const iconHide = document.getElementById('hide')
const main = document.getElementById('main')
const createBtn = document.getElementById('create-btn')
const modal = document.getElementById('shadow')
const saveBtn = document.getElementById('save-btn')
const closeBtn = document.getElementById('close-btn')
const title = document.getElementById('form-create__title')
const desc = document.getElementById('form-create__desc')
const backBtn = document.getElementById('back-btn')
const nextBtn = document.getElementById('next-btn')

const date = new Date().toISOString().slice(0, 10)

// --Обработка боковой панели и окна создания заметки--
iconHide.addEventListener('click', () => {
    main.classList.toggle('main_navbar-hidden')
    iconHide.classList.toggle('rotated')
})

createBtn.addEventListener('click', () => {
    title.value = ''
    desc.value = ''
    modal.style.display = 'flex'
})

closeBtn.addEventListener('click', (event) => {
    event.preventDefault()
    modal.style.display = 'none'
})

saveBtn.addEventListener('click', async (event) => {
    event.preventDefault()

    const note = {
        title: title.value || 'Новая заметка',
        description: {
            content: [{
                type: 'paragraph',
                content: [{
                    text: desc.value,
                    type: 'text'
                }]
            }],
            type: 'doc'
        },
        date: date
    }

    try {
        const result = await createNote(note)

        if (!result.status) {
            console.error('Не удалось создать заметку')
            return
        }

        notes.unshift(result.data)
        currentNote = result.data

        editor.commands.setContent(currentNote.description)

        modal.style.display = 'none'
        renderNavbar()

    } catch (error) {
        console.error('Ошибка создания заметки:', error)
    }
})

// --получение из бд --
async function initDB() {
    try {
        return await getNotes()
    } catch (error) {
        console.error('Ошибка загрузки заметок:', error)
        return []
    }
}

notes = await initDB()

const days = ['вск', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']

// Создание HTML-элемента для отдельной заметки
function objToHTML(note) {
    const mainEl = document.createElement('div')
    mainEl.classList.add('navbar__content-note')

    const dateEl = document.createElement('div')
    dateEl.classList.add('navbar__content-note-date')

    const noteDate = new Date(note.date)

    const num = document.createElement('div')
    num.classList.add('num')
    num.textContent = noteDate.getDate()

    const word = document.createElement('div')
    word.classList.add('word')
    word.textContent = days[noteDate.getDay()]

    const fullDate = document.createElement('div')
    fullDate.classList.add('fullDate')
    fullDate.textContent = note.date

    dateEl.appendChild(num)
    dateEl.appendChild(word)
    dateEl.appendChild(fullDate)

    const descEl = document.createElement('div')
    descEl.classList.add('navbar__content-note-textpiece')

    const noteTitle = document.createElement('div')
    noteTitle.textContent = note.title

    const description = document.createElement('div')

    descEl.appendChild(noteTitle)
    descEl.appendChild(description)

    mainEl.appendChild(dateEl)
    mainEl.appendChild(descEl)

    return mainEl
}

// --Отображение  и переключение --
function renderNavbar() {
    const navbarEl = document.getElementById('navbar__content')
    navbarEl.innerHTML = ''

    for (const note of notes) {
        const noteHTML = objToHTML(note)

        if (note === currentNote) {
            noteHTML.classList.add('active-note')
        }

        noteHTML.addEventListener('click', () => {
            currentNote = note
            editor.commands.setContent(currentNote.description)
            renderNavbar()
        })

        navbarEl.appendChild(noteHTML)
    }
}

function changeNote(index) {
    if (index < 0 || index >= notes.length) return

    currentNote = notes[index]
    editor.commands.setContent(currentNote.description)
    renderNavbar()
}

// переключение между заметками
backBtn.addEventListener('click', () => {
    changeNote(notes.indexOf(currentNote) - 1)
})

nextBtn.addEventListener('click', () => {
    changeNote(notes.indexOf(currentNote) + 1)
})

currentNote = notes[0] || null

if (currentNote) {
    editor.commands.setContent(currentNote.description)
}

renderNavbar()

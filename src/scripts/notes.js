import { storage } from './storage.js';
import { refs } from './refs.js';
import { fetchBooksRemote, updateBookRemote } from './get-books-from-api.js';
import { getDateKey } from './user-info.js';
import { makeActive, makeUnactive } from './helpers.js';

let book = null;

export const getBook = async () => {
    const books = await fetchBooksRemote();
    const currentBooks = books.filter((b) => b.current);

    const activeIndex = +storage.getSlides('currentItem') || 0;
    const targetBook = currentBooks[activeIndex] || currentBooks[0];
    if (!targetBook) return;
    
    return targetBook;
};

export const keyToDate = (key) => {
    if (!key) return;
    const part = key.split('-');
    return new Date(part[0], part[1] - 1, part[2]);
};

export const dateToFormat = (key) => {
    if (!key) return;
    return keyToDate(key).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
};

export const daysAgo = (key) => {    
    if (!key) return;
    const today = new Date().setHours(0, 0, 0, 0);
    const date = new Date(key).setHours(0, 0, 0, 0);
    const days = Math.round((today - date) / 86400000);
    return days === 0 ? 'сьогодні' : `${days} дн. тому`;
};

export const setNoteID = () => {
    const dateString = Date.now().toString(36);
    const randomness = Math.random().toString(36).substr(2);
    return dateString + randomness;;
}


export const renderNotesList = async () => {
    const current = await getBook();
    if (!current) return;
    const books = await fetchBooksRemote();
    const currents = books.filter(book => book.current);
    const notes = current.notes || [];
    currents.map(book => {
        if (book.id === current.id) {
            refs.listTitle.textContent = book.title;

        };
    })
    if (notes) {        
        if (notes.length === 0) {
            makeActive(refs.empty);
            refs.noteDetailsText.textContent = "Для цієї книги нотаток ще немає.";

        }
        if (notes.length > 0) {
            makeUnactive(refs.empty);            
            
            refs.noteDetailsDate.textContent = daysAgo(notes[notes.length - 1].date)
            refs.noteDetailsText.textContent = notes[notes.length - 1].text;
            refs.list.innerHTML = notes.map((note) => `
        <li class="note-item" data-id="${note.id}">
            <div class="note-item-info">
                <p>${dateToFormat(note.date)}</p>
                ${note.page ? `<span class="note-item-page">стор. ${note.page}</span>` : ''}
            </div>
            <p class="note-item-text">${note.text}</p>
            <button type="button" class="note-delete">Видалити</button>
        </li>`).join('');
        }
    }
        
};

refs.textField.addEventListener('input', () => {
    refs.counter.textContent = `${refs.textField.value.length} / 1000`;
    makeUnactive(refs.error);
});

refs.noteForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = refs.textField.value.trim();
    book = await getBook();
    if (!book) return;
    if (text === '') {
        makeActive(refs.error);
        return;
    }
    const currentNotes = Array.isArray(book.notes) ? book.notes : [];
    const updatedNotes = [
        ...currentNotes,
        {
            id: setNoteID(),
            text: text,
            page: refs.pageField.value,
            date: getDateKey(),
        },
    ];
    await updateBookRemote({
        id: book.id,
        notes: updatedNotes,
    });
    await renderNotesList();

    makeUnactive(refs.formModal);
    makeActive(refs.listModal);

});


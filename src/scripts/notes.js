import { storage } from './storage.js';
import { Book } from './add-new.js';
import {titlePrognose, dateEndPrognose, dateAmount, pagesPerDay} from "./current.js"

const formModal = document.querySelector('.note-form-modal'),
listModal = document.querySelector('.notes-list-modal'),
noteForm = formModal.querySelector('.note-form'),
textField = noteForm.elements.text,
pageField = noteForm.elements.page,
error = noteForm.querySelector('.note-error'),
counter = noteForm.querySelector('.note-counter'),
bookName = noteForm.querySelector('.note-for-book'),
noteDate = noteForm.querySelector('.note-date'),
listTitle = listModal.querySelector('.note-modal-sub'),
list = listModal.querySelector('.notes-list'),
empty = listModal.querySelector('.notes-empty');

let book = null;

export const getBook = () => {
    const card = document.querySelector('.current-book-info.active');
    
    if (!card) return;
    return storage.books.find((item) => item.title === card.dataset.title);
};

const keyToDate = (key) => {
    if (!key) return;
    const part = key.split('-');
    return new Date(part[0], part[1] - 1, part[2]);
};

const dateToFormat = (key) => {
    if (!key) return;
    return keyToDate(key).toLocaleDateString({ day: 'numeric', month: 'long' });
};

const daysAgo = (key) => {
    if (!key) return;
    const days = Math.round((keyToDate(storage.getDateKey()) - keyToDate(key)) / 86400000);
    return days === 0 ? 'сьогодні' : `${days} дн. тому`;
};

export const renderLatest = () => {
    const current = getBook();
    if (!current) return;
    const note = storage.getNotes(current.token)[0];
    document.querySelector('.current-item-highlight').textContent = note ? `Ваша нотатка, залишена ${dateToFormat(note.date)} — ${daysAgo(note.date)}` : 'Нотаток до цієї книги ще немає';
    document.querySelector('.current-book-quote').textContent = note ? note.text : 'Створіть першу нотатку';
    
    // const today = storage.getDateKey();
    const today = new Date().getDay();
    const currentPage = current.currentPage;
    const pages = storage.books.find(book => book.title === current.title).pages;
    
    const speed = storage.target.speed;
    let inDay = Math.floor((+pages - +currentPage) / +speed);

    let prognoseMsg;
    
    let futureDate = today;
    let month = 0;
    if (pages) {
        if (inDay > 0) {
            futureDate = `${today + inDay} днів`;
            prognoseMsg = `через ${futureDate} днів · буде ${storage.done.length + 1} книгою року`;
        } else if (futureDate > 30) {
            month++;
            futureDate = `${month} ${month > 1 ? "місяць" : month >= 2 && month <= 4 ? "місяці" : "місяців"} ${futureDate - 30} днів`;
        } else if (inDay === 0) {
            futureDate = `сьогодні`;
            prognoseMsg = `сьогодні! · буде ${storage.done.length + 1} книгою року`;
        } else {
            prognoseMsg = "Схоже, у цієї книги немає даних про сторінки"
        }
    }

    titlePrognose.textContent = `Завершите "${current.title}"`;
    dateEndPrognose.textContent = `${futureDate}`;
    dateAmount.textContent = prognoseMsg;
    pagesPerDay.textContent = `${storage.getTarget().speed} сторінок/день`;
    //titlePrognose.textContent = `Завершите ${item.title}`;
    
};


export const renderList = () => {
    const current = getBook();
    const notes = storage.getNotes(current.token);
    storage.currents.map(book => 
        {
        if (book.title === current.title) {
            listTitle.textContent = book.title;

        };
    })
    
    if (notes.length === 0) {
        empty.classList.toggle('active')
    };
    list.innerHTML = notes.map((note) => `
        <li class="note-item" data-id="${note.id}">
            <div class="note-item-info">
                <p>${dateToFormat(note.date)}</p>
                ${note.page ? `<span class="note-item-page">стор. ${note.page}</span>` : ''}
            </div>
            <p class="note-item-text">${note.text}</p>
            <button type="button" class="note-delete">Видалити</button>
        </li>`).join('');
};

textField.addEventListener('input', () => {
    counter.textContent = `${textField.value.length} / 1000`;
    error.classList.remove('active');
});

noteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = textField.value.trim();
    if (text === '') {
        error.classList.add('active');
        return;
    }
    storage.addNote({
        id: storage.token,
        token: book.token,
        title: book.title,
        text: text,
        page: pageField.value,
        date: storage.getDateKey(),
    });
    formModal.classList.remove('active');
    renderList();
    renderLatest();
});

document.addEventListener('click', (event) => {

    const act = event.target.dataset.noteActs;
    
    
    if (act === 'open' || act === 'add') {
        
        book = getBook();
        
        if (!book) return;
    }

    if (act === 'open') {
        renderList();
        listModal.classList.add('active');
    }

    if (act === 'add') {
        noteForm.reset();
        counter.textContent = '0 / 1000';
        error.classList.remove('active');
        bookName.textContent = book.title;
        noteDate.textContent = dateToFormat(storage.getDateKey());
        formModal.classList.add('active');
        textField.focus();
    }

    if (event.target.dataset.noteActs === "close" || act === 'close' || act === 'cancel' || event.target.classList.contains('note-modal')) {
        event.target.closest('.note-modal').classList.remove('active');
    }

    if (event.target.classList.contains('note-delete')) {
        if (event.target.dataset.confirm === 'true') {
            const item = event.target.closest('.note-item');
            storage.deleteBookNotes(item.dataset.id);
            item.remove();
            empty.classList.toggle('active', list.children.length === 0);
            renderLatest();
        } else {
            event.target.dataset.confirm = 'true';
            event.target.textContent = 'Точно видалити?';
        }
    }
});

renderLatest();
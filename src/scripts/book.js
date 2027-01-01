import { deleteBookRemote, getBooksFromSource } from "./get-books-from-api.js";
import { renderCurrentBooks } from "./current.js";
import { refs } from "./refs.js";
import { getQueueInfo,renderBooks } from "./render-functions.js";
import { updateBookRemote, fetchBooksRemote } from "./get-books-from-api.js";
import { log } from "firebase/crashlytics";
import {Book, renderBookItem} from "./book-class.js"
import { closeActions } from "./book-shelf.js";


let suggestionsList = [];


export async function deleteBook(elem, event) {
        const id = elem.dataset.id;
        if (event.target.classList.contains('menu__item--danger')) {
        if (event.target.dataset.confirm === 'true') {
            const item = event.target.closest('.book-item');
            try {
                await deleteBookRemote(id); 
            } catch (err) {
                    console.error('Не вдалось видалити книгу:', err);
                    return;
            }
            
            
            elem.remove();
            const allBooks = document.querySelectorAll('.book-item');
            allBooks.forEach((item) => {
                if (item.dataset.id === id) {
                    item.remove();
                }
            });
            refs.collectionPlansItem.forEach((item) => {
                if (item.dataset.id === id) {
                    item.remove();
                }
            });
            closeActions();
            
        } else {            
            event.target.dataset.confirm = 'true';
            event.target.textContent = 'Точно видалити?';
        }
        
    }
        
        //removeCurrent(id);
    }
export async function setParams(
    book,
    elem,
    locale,
    key,
    collectionKey,
    data) {
    
        book[key] = true; 
        if (key === 'current') {
            await updateBookRemote({ id: book.id, [key]: true, queue: false, currentPage: 0, percent: 0 });
            getQueueInfo(await fetchBooksRemote());
            await renderCurrentBooks();

        } else {
            await updateBookRemote({ id: book.id, [key]: true });
        }
        await renderBooks();
        
    }
export async function removeParams(
    book,
    elem,
    locale,
    key,
    collectionKey,
    data) {
    
        book[key] = false;
        await updateBookRemote({ id: book.id, [key]: false });
        
        await renderBooks();
        
        
    }
    export async function addToQueue(book) {
        if (book.queue) return;
        await updateBookRemote({ id: book.id, queue: true, current: false });
        const books = await fetchBooksRemote();
        await getQueueInfo(books);
        await renderBooks();

    }
export async function removeFromQueue(book) {        
        await updateBookRemote({ id: book.id, queue: false });
        await getQueueInfo(await fetchBooksRemote());
        await renderBooks();
        
    }

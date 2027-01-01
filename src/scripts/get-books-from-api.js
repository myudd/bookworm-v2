import axios from 'axios';

import { db, ensureAuth } from './firebase-config.js';
import {
    collection,
    doc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
} from 'firebase/firestore';

let searchLimit = null;

export function getSearchLimit() {
    if (!searchLimit) {
        searchLimit = (async () => {
            const books = await fetchBooksRemote();
            return books.length >= 10 ? books.length : 10;

        })
    }
    return searchLimit;
}

export const protocolChange = (url) => {
    return url ? url.replace(/^http:\/\//, 'https://') : url;
}

const timeout = 5000;


export const getBooksFromSource = async (source, params, sourceName) => { 
   
    const { data } = await axios.get(
        source, 
        {
            params: params,
            // timeout: sourceName === 'openLibrary' ? 15000 : timeout,
        }
    ); return { data, source, sourceName }
    
}
export const sourceChecker = (books) => {
    let key = 'items';
    let afterKey = 'volumeInfo';
    
    if (books.sourceName === 'openLibrary') {
        key = 'docs';
        afterKey = 'docs'
    };
    return {key, afterKey}
}
export const defineSourceOnRender = (books, foo, Book) => {
    
    const key = sourceChecker(books).key;
    const afterKey = sourceChecker(books).afterKey;

    
    books.data[key].map((book) => {
        const bookItem = new Book(book[afterKey]);
            if (bookItem.title) {
                foo(books.data[key], book[afterKey]);
            }
    })
}
const placeholder = './public/img/placeholder.png'
export function normalizeBookData(rawBook, sourceName) {
    if (sourceName === 'google') {
        return {
            title: rawBook.title || "Без назви",
            authors: Array.isArray(rawBook.authors)
                ? rawBook.authors.join(', ')
                : (rawBook.authors || "Невідомий автор"),
            pages: +rawBook.pageCount || 0,
            imageLinks: {
                thumbnail: protocolChange(rawBook.imageLinks?.thumbnail)
                    || placeholder,
            },
            category: Array.isArray(rawBook.categories)
                ? rawBook.categories.join(', ')
                : (rawBook.categories || "Невідома категорія"),
            publisher: rawBook.publisher || "",
            publishedDate: rawBook.publishedDate || "",
        };
    }

    if (sourceName === 'openLibrary') {
        return {
            title: rawBook.title || "Без назви",
            authors: Array.isArray(rawBook.author_name)
                ? rawBook.author_name.join(', ')
                : "Невідомий автор",
            pages: +rawBook.number_of_pages_median || 0,
            imageLinks: {
                thumbnail: rawBook.cover_i
                    ? `https://covers.openlibrary.org/b/id/${rawBook.cover_i}-M.jpg`
                    : placeholder,
            },
            category: Array.isArray(rawBook.subject)
                ? rawBook.subject.slice(0, 3).join(', ')
                : "Невідома категорія",
            publisher: Array.isArray(rawBook.publisher)
                ? rawBook.publisher[0]
                : "",
            publishedDate: rawBook.first_publish_year?.toString() || "",
        };
    }

    return rawBook;
}


export async function fetchBooksRemote() {
    const user = await ensureAuth();
    const booksRef = collection(db, 'users', user.uid, 'books');
    const snapshot = await getDocs(booksRef);
    return snapshot.docs.map((doc) => doc.data());
}

function getUserBooksCollection(uid) {
    return collection(db, 'users', uid, 'books');
}


export async function createBookRemote(bookData) {
    const user = await ensureAuth();
    const booksRef = collection(db, 'users', user.uid, 'books');
    
    const snapshot = await getDocs(booksRef);
    const isExists = snapshot.docs.some((doc) => doc.id === bookData.id);


    if (isExists) {
        return { added: false, books: snapshot.docs.map((d) => d.data()) };
    }

    await setDoc(doc(booksRef, bookData.id), bookData);
    const { refreshBooks } = await import('./new-book-storage.js');
    await refreshBooks();
    const updated = await getDocs(booksRef);
    return { added: true, books: updated.docs.map((d) => d.data()) };
}

export async function deleteBookRemote(id) {
    const user = await ensureAuth();
    const booksRef = getUserBooksCollection(user.uid);
    await deleteDoc(doc(booksRef, id));
    const { refreshBooks } = await import('./new-book-storage.js');
    await refreshBooks();
}

export async function updateBookRemote(updatedFields) {
    const user = await ensureAuth();
    const booksRef = getUserBooksCollection(user.uid);

    await updateDoc(doc(booksRef, updatedFields.id), updatedFields);
    const { refreshBooks } = await import('./new-book-storage.js');
    await refreshBooks();
    const snapshot = await getDocs(booksRef);
    return snapshot.docs.map((d) => d.data());
}
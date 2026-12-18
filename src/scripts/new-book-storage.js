import {
    fetchBooksRemote,
} from "./get-books-from-api.js";

let cachedBooks = null;
const listeners = [];

export async function getBooks() {
    if (cachedBooks === null) {
        cachedBooks = await fetchBooksRemote();
    }
    return cachedBooks;
}

export async function refreshBooks() {
    cachedBooks = await fetchBooksRemote();
    return cachedBooks;
}

export function invalidateBooksCache() {
    cachedBooks = null;
}
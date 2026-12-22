import { refs } from "./refs.js";
import {Book, renderBookItem} from "./book-class.js"

import { storage } from "./storage.js";

import { getSearchLimit, getBooksFromSource, sourceChecker, fetchBooksRemote, normalizeBookData } from "./get-books-from-api.js";
import { openLibraryApi } from "./books-open-library-api.js";
import { googleBooksApi } from "./book-google-api.js";
import iziToast from "izitoast";
import "izitoast/dist/css/iziToast.min.css";
import { log } from "firebase/crashlytics";
import { getTargetRemote } from "./user-info.js";
import { initAnalyticsCharts, updateAnalyticsCharts } from "./current-diagram.js";
import { makeActive, makeUnactive, showLoader, hideLoader,  } from "./helpers.js";
import { bookItemSkeleton, showSkeletonOverlay, hideSkeletonOverlay } from './skeleton.js';

export const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;
const limit = await getSearchLimit();



export let recomendBooks = [];
let recomendPool = [];

export async function makeRecomends() {
    const { source, params, sourceName } = openLibraryApi('language:ukr');
    params.sort = 'readinglog';
    params.lang = 'uk';
    params.limit = 40;
    params.fields = 'key,title,author_name,cover_i,number_of_pages_median,subject,first_publish_year,publisher,editions,editions.title';
    const books = await getBooksFromSource(source, params, sourceName);
    return books.data.docs.map((rec) => {
        const edition = rec.editions?.docs[0];
        const book = normalizeBookData(rec, 'openLibrary');
        return {
            ...book,
            id: rec.key.replace('/works/', ''),
            sourceName: 'openLibrary',
            title: edition?.title || book.title,
        };
    });
}

export async function renderRecomends() {
    const block = document.querySelector('.recomends-block');
    const shelf = block.querySelector('.recomends-shelf');
    showSkeletonOverlay(block, bookItemSkeleton(6));
    try {
        const books = await fetchBooksRemote();
        if (recomendPool.length === 0) recomendPool = await makeRecomends();
        const ids = books.map((book) => book.id);
        const titles = books.map((book) => book.title.toLowerCase());
        recomendBooks = recomendPool
            .filter((rec) => !ids.includes(rec.id) && !titles.includes(rec.title.toLowerCase()))
            .slice(0, 10);
        shelf.innerHTML = '';
        recomendBooks.forEach((book) => renderBookItem(book, shelf));
    } catch (error) {
        iziToast.error({ position: "topRight", message: `Рекомендації: ${error.message}` });
    }
    hideSkeletonOverlay(block);
}
export async function renderBooks() {
    showSkeletonOverlay(refs.targetShelf('already'), bookItemSkeleton(6));
    showSkeletonOverlay(refs.targetShelf('fav'), bookItemSkeleton(3));
    showSkeletonOverlay(refs.targetShelf('current'), bookItemSkeleton(2));
    showSkeletonOverlay(refs.queueList, bookItemSkeleton(3));
    
        const books = await fetchBooksRemote();
       
        if (books.length > 0) {
            refs.targetShelf('already').innerHTML = '';
            refs.queueList.innerHTML = '';
            refs.targetShelf('fav').innerHTML = '';
            await updateAnalyticsCharts();
            
            refs.targetShelf('current').innerHTML = '';
            books.forEach((book) =>
            {
                
                renderBookItem(book, refs.targetShelf('already'));
                if (book.favorite) {
                    renderBookItem(book, refs.targetShelf('fav'));
                }
                if (book.current) {
                    renderBookItem(book, refs.targetShelf('current'));
                }
                if (book.queue) {
                    renderBookItem(book, refs.queueList);
                    renderBookItem(book, refs.targetShelf('want-to'));
                }
            }
        );
        
    }
    renderRecomends();
}
export async function getQueueInfo(books) {
    if (books.length > 0) {
        const queueBooks = books.filter((b) => b.queue) || 'None';
        const totalPages = +queueBooks.reduce((sum, b) => sum + (+b.pages || 0), 0);
        const target = await getTargetRemote();
        const speed = +target.speed;
        
        const queueAllMarkup = queueBooks.length > 0 ?
            `Залишилось прочитати ${+totalPages} сторінок, завершите приблизно через
                <span class="end-date">
                    ${+totalPages ? Math.round(+totalPages / +speed) : 0} днів
                </span>
            ` : `Схоже, Ви не вказали чергу читання`;
        refs.plansEnd.innerHTML = queueAllMarkup;
    }
}

export async function fetchBooks(request) {

    showLoader(refs.shelvesWrapper);
    try {
        let books = [];

        showLoader(refs.shelvesWrapper);
        try {
            const { source: source, params, sourceName } = googleBooksApi(request);
            books = await getBooksFromSource(source, params, sourceName);
            
        }
        catch {
            const { source: source, params, sourceName } = openLibraryApi(request);
            books = await getBooksFromSource(source, params, sourceName);
        }
        
        return books;

    } catch (error) {
        iziToast.error({ position: "topRight", message: error.message })
        hideLoader(refs.shelvesWrapper);

    }
}
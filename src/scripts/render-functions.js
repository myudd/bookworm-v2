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

export const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;
const limit = await getSearchLimit();



export let recomendBooks = [];
export async function makeRecomends() {
    const currentContainer = document.querySelector('.book-for-now');
    
    showLoader(currentContainer);
    try {
        const { source: source, params, sourceName } = openLibraryApi('language:ukr');
        params.sort = 'readinglog';
        params.lang = 'uk';
        params.limit = 20;
        params.fields = 'key,title,author_name,cover_i,number_of_pages_median,subject,first_publish_year,publisher,editions,editions.title';
        const books = await getBooksFromSource(source, params, sourceName);
        //if (books) hideLoader(currentContainer);
        return books;
        
    } catch (error) {
        iziToast.error({position: "topRight", message: `Render ${error.message}`})
        hideLoader(currentContainer);
        
    }
}
export async function renderRecomends() {
    const shelf = document.querySelector('.book-for-now');
    const recomends = await makeRecomends();
    
    if (!recomends) return;
    hideLoader(shelf);
    if (shelf) {
        const swiperElem = shelf.querySelector('.swiper-wrapper');
        shelf.querySelector('h2').textContent = 'Популярні книги';
        if (swiperElem) {
            // currentSwipers.forEach(swiper => swiper.destroy(true,true))
            swiperElem.remove();
        }
        
    }
        const ul = document.createElement('ul');
        shelf.append(ul);
        ul.classList.add('book-items', 'recomends-shelf', 'current-items')
        recomendBooks = recomends.data.docs.map((rec) => {
            const edition = rec.editions?.docs[0];
            const book = normalizeBookData(rec, 'openLibrary');
            return {
                ...book,
                id: rec.key.replace('/works/', ''),
                sourceName: 'openLibrary',
                title: edition?.title || book.title,
            };
        });
    
    recomendBooks.forEach((book) => renderBookItem(book, ul));

}

export async function renderBooks() {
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
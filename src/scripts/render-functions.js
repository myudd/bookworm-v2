import { refs } from "./refs.js";
import {Book, renderBookItem} from "./book-class.js"
import pagination from '@lucasmogari/pagination';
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
const limit = getSearchLimit();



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

let recomendPage = +storage.getRecsSlide() || 1;
let currentRecomendPage = +storage.getCurrentRecsSlide() || 1;
export async function renderRecomends(shelfArg) {
    const block = document.querySelector('.recomends-block');
    let shelf;
    if (!shelfArg) {
        shelf = block.querySelector('.recomends-shelf')
    } else {
        shelf = shelfArg;
        
    }

    const itemsPerPage = shelfArg ? 7 : 5;
    let page = shelfArg ? currentRecomendPage : recomendPage;
    showSkeletonOverlay(block, bookItemSkeleton(itemsPerPage));
    try {
        const books = await fetchBooksRemote();
        if (recomendPool.length === 0) recomendPool = await makeRecomends();
        
        const ids = books.map((book) => book.id);
        const titles = books.map((book) => book.title.toLowerCase());
        recomendBooks = recomendPool
            .filter((rec) => !ids.includes(rec.id) && !titles.includes(rec.title.toLowerCase()))
        
        const max = Math.ceil(recomendBooks.length / itemsPerPage) || 1;
        page = Math.max(1, Math.min(page, max))
        
        //recomendPage = Math.min(recomendPage, Math.ceil(recomendBooks.length / itemsPerPage))
        const start = (page - 1) * itemsPerPage;
        const pageBooks = recomendBooks.slice(start, start + itemsPerPage);
        
        shelf.innerHTML = '';
        if (shelfArg) {
            
            shelfArg.innerHTML =
            `<h2 class="current-item-name">Зараз читаю</h2>
                <p class="current-empty">Поки що нічого не читаєте. Оберіть книгу серед популярних нижче</p>
                <br>
                <ul class="book-items recomends-shelf current-items">
                    
                </ul>
                <div class="recomends-pagination current-slides-btns form-btns ">
                            
                </div>
                `;
            shelf = shelfArg.querySelector('.recomends-shelf');
            
        }
    
        pageBooks.forEach((book) => renderBookItem(book, shelf));
        let nav = (shelfArg || block).querySelector('.recomends-pagination');
        const items = pagination(
            page,
            recomendBooks.length,
            (item) => item,
            {
                itemsPerPage: itemsPerPage,
                maxPageItems: itemsPerPage,
                arrows: true,
            }
        );
        nav.innerHTML =
        `<button type="button" data-page="prev" 
         class="current-prev-slide ${page > 1 ? '' : 'is-disabled'}">
            <svg width="15" height="15">
                <use href="${iconsUrl}#icon-chevron-left"></use>
            </svg>   
        </button>
        <button type="button" data-page="next" 
         class="current-next-slide ${page < max ? '' : 'is-disabled'}">
            <svg width="15" height="15">
                <use href="${iconsUrl}#icon-chevron-right"></use>
            </svg>
        </button>
        `;
        nav.onclick = (event) => {
            if (event.target.closest('.current-next-slide') && page < max) {
                    page++;
                    

            } else if (event.target.closest('.current-prev-slide') && page > 1) {
                    page--;
                    
                } else {
                    return;
                }
            if (shelfArg) {
                currentRecomendPage = page;
                storage.setCurrentRecsSlide(currentRecomendPage);
                renderRecomends(shelfArg)
            } else {
                recomendPage = page;
                storage.setRecsSlide(recomendPage);
                renderRecomends();
            }
        }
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
            refs.targetShelf('current').innerHTML = '';
            refs.targetShelf('want-to').innerHTML = '';

            const favBooks = books.filter(b => b.favorite);
            const currentBooks = books.filter(b => b.current);
            const queueBooks = books.filter(b => b.queue);
            
            
            books.forEach((book) => renderBookItem(book, refs.targetShelf('already')));

            if (favBooks.length > 0) {
                favBooks.forEach((book) => renderBookItem(book, refs.targetShelf('fav')));
            } else {
                refs.targetShelf('fav').innerHTML = "Тут будуть Ваші улюблені книжки... Спробуйте додати!"
            }
            if (currentBooks.length > 0) {
                currentBooks.forEach((book) => renderBookItem(book, refs.targetShelf('current')));
            } else {
                refs.targetShelf('current').innerHTML = 'Тут будуть зберігатися Ваші поточні книжки. Спробуйте обрати книгу як поточну!';
            }
            if (queueBooks.length > 0) {  
                queueBooks.forEach((book) =>
                {
                    // renderBookItem(book, refs.targetShelf('want-to'))
                    renderBookItem(book, refs.queueList)
                    
                    });
                
                } else {
                    refs.queueList.innerHTML = "А тут будуть зберігатися Ваші книжкові плани. Спробуйте додати!";
                    refs.targetShelf('want-to').innerHTML = "А тут будуть зберігатися Ваші книжкові плани. Спробуйте додати!";
                }
            updateAnalyticsCharts();
        
        } else {
            refs.targetShelf('already').innerHTML = 'Тут будуть зберігатися Ваші книжки. Спробуйте додати!<br><br>';
            refs.targetShelf('fav').innerHTML = "Тут будуть Ваші улюблені книжки... Спробуйте додати!"
            refs.queueList.innerHTML = "А тут будуть зберігатися Ваші книжкові плани. Спробуйте додати!";
            
            refs.targetShelf('want-to').innerHTML = "А тут будуть зберігатися Ваші книжкові плани. Спробуйте додати!";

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
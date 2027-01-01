import { storage } from "./storage.js";
import {
    setParams,
    removeParams,
    deleteBook,
    addToQueue,
    removeFromQueue,
} from "./book.js";
import {Book, renderBookItem} from "./book-class.js"
import {makeActive, makeUnactive} from "./helpers.js"
import { refs } from "./refs.js";
import { renderCurrentBooks } from "./current.js";
import { recomendBooks, renderBooks } from "./render-functions.js";
import { getBooks } from './new-book-storage.js';
import { log } from "firebase/crashlytics";
import { createBookRemote, updateBookRemote, fetchBooksRemote } from "./get-books-from-api.js";
import { renderFullAnalytics, updInfoAnalytics } from "./analytic.js";
import { updateAnalyticsCharts } from "./current-diagram.js";
import { getDateKey } from "./user-info.js";
const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;


let activeBook = null; 


const addActions = async (card, item) => {
    const books = await fetchBooksRemote();
    const inQueue = books.filter(book => book.queue);    
    activeBook = { item: item, card: card };
    
    const actionsMarkup = `
            <p class="current-item-name">
                Що бажаєте зробити?
            </p>
            <ul class="menu__panel" data-title="${card.dataset.title}">

                <li class="actions-preview">
                    <p class="menu__title">${card.dataset.title}</p>
                    <img class="actions-preview" 
                    src="${item.imageLinks.thumbnail}" alt="${item.title}">
                    <p class="pages-in-menu">Прочитано: <br>${item.currentPage ? item.currentPage : item.pages} з ${item.pages}</p>    
        

                </li>
                <li class="actions-btns">
                    <button class="menu__item menu__item--add" type="button"
                    data-action="queue-add" ${inQueue.find(b => b.id === item.id) ? "disabled" : ""} >
                    <svg class="icon">
                        <use href="${iconsUrl}#icon-plus" />
                    </svg>Додати в чергу
                </button>
        
                <button class="menu__item menu__item--unqueue" type="button" 
                data-action="queue-remove" ${inQueue.find(b => b.id === item.id) ? "" : "disabled"})}>
                        
                <svg class="icon">
                        <use href="${iconsUrl}#icon-minus" />
                    </svg>Видалити з черги
                </button>
        
                <hr class="menu__sep">
        
                <button class="menu__item menu__item--danger" type="button" data-action="delete">
                    <svg class="icon">
                        <use href="${iconsUrl}#icon-trash" />
                    </svg>Видалити
                </button>

                </li>
            </ul>
    `;
    refs.actions.querySelector('.menu').innerHTML = actionsMarkup;
    
}
export const closeActions = () => {
    makeUnactive(refs.actions);    
    activeBook = null;
};
export const shelfSlider = async (event) => {
    
    let currentList = storage.getSlides('currentList') || 0;

    
            refs.allShelves.forEach((list, i) => {
            
            if (event) { 
                if (list.dataset.shelf === event.target.dataset.shelf) {
                    currentList = i;
                }
                
            }
        })         
    makeActive(refs.allShelves, currentList);
    makeActive(refs.shelfMenu.children, currentList);
    storage.setSlides(currentList, 'currentList');
}

export async function doAction(event) {
     if (event.target === refs.actions || event.target.classList.contains('container')) {
         closeActions();
            
    }    
            const btn = event.target.closest('[data-action]');
            if (!btn) {
                return;
            }
            if (btn.disabled) return;
            if (event.target.closest(".menu__item")) {
                event.target.closest(".menu").open = true
            };
                    
            if (activeBook) {
                const item = activeBook.item,
                    card = activeBook.card;
                switch (btn.dataset.action) {
                    case 'queue-add':
                        await addToQueue(item);
                        closeActions();
                        break;
                    case 'queue-remove':
                        await removeFromQueue(item);
                        closeActions();
                        break;
                    case 'delete':
                        deleteBook(card, event);
                        
                        break;
                }
            }
    // closeActions();
 }

export async function booksDefined(event) {
    
   if (event.target.closest('.book-item')) {
        const card = event.target.closest('.book-item');
        const books = await getBooks();
       
        books.map(async (book) => {
            if (book.id === card.dataset.id) {
               if (event.type === "click") {
                    if (event.target.closest('.book-heart') || event.target.closest('.book-clock')) {
                        return;
                    } else {                        
                        await addActions(card, book);
                        makeActive(refs.actions)
                    }
                    
                
                } else if (event.type === "change") {
                    if (event.target.closest('.book-heart')) {
                        if (event.target.closest('.heart-check').checked === true) {
                            
                            await setParams(book, card,
                                refs.targetShelf('fav'),
                                'favorite', 'favorites', 'favorite'
                            )
                            
                        } else if (event.target.closest('.heart-check').checked === false) {
                            await removeParams(book, card,
                                refs.targetShelf('fav'),
                                'favorite', 'favorites', 'favorite'
                            )
                            
                        }
                        } else if (event.target.closest('.book-clock')) {
                        if (event.target.closest('.clock-check').checked === true) {
                            
                            await setParams(book, card,
                                refs.targetShelf('current'),
                                'current', 'currents', 'current'
                            )
                        } else if (event.target.closest('.clock-check').checked === false) {
                            await removeParams(book, card,
                                refs.targetShelf('current'),
                                'current', 'currents', 'current'
                            );

                        }
                    }
                    
                    
                }
            }
        })
    }   
}

let chosenRecomend = null;

export const openRecomend = (event) => {
    const card = event.target.closest('.book-item');
    if (!card) return;
    chosenRecomend = recomendBooks.find((book) => book.id === card.dataset.id);
    refs.recomendModal.querySelector('.recomend-title').textContent = chosenRecomend.title;
    refs.recomendModal.querySelector('.recomend-cover').src = chosenRecomend.imageLinks.thumbnail;
    refs.recomendModal.querySelector('.recomend-info').textContent = `${chosenRecomend.authors}, ${chosenRecomend.pages} стор.`;
    makeActive(refs.recomendModal);
};

refs.recomendModal.addEventListener('click', async (event) => {
    const action = event.target.dataset.recomend;
    if (event.target === refs.recomendModal || event.target.classList.contains('container') || action === 'cancel') {
        makeUnactive(refs.recomendModal);
    }
    if (action === 'done' || action === 'reading') {
        makeUnactive(refs.recomendModal);
        const done = action === 'done';
        const date = getDateKey();
        const dates = []
        await createBookRemote(chosenRecomend);
        
        await updateBookRemote({
            id: chosenRecomend.id,
            done: done,
            current: !done,
            dates: done ? date : '',
            currentPage: done ? chosenRecomend.pages : 0,
            percent: done ? 100 : 0,
        });
        await renderBooks();
        await renderCurrentBooks();
        await renderFullAnalytics();
        await updInfoAnalytics();
    }
});
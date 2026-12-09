import { storage } from "./storage.js";
import { Book } from "./add-new.js";
import { getAllCurrents } from "./current.js";

const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;


export const queueList = document.querySelector('.collection-plans-list');

export const shelf = document.querySelector('.full-collection');
export const shelfMenu = document.querySelector('.menu-shelves-list');
export const shelves = [
    document.querySelector('.already-book-items'),
    document.querySelector('.current-book-items'),
    document.querySelector('.want-to-read-book-items'),
    document.querySelector('.favorites-shelf')
];
export const allShelves = Array.from(shelf.querySelectorAll('.shelves-item'));

export const listsWrap = document.querySelectorAll('.shelves-item');
const actions = document.querySelector('.what-to-do');
let activeBook = null; 

const addActions = (book, card, item) => {
    const inQueue = storage.queue.some((queue) => queue.title === book.title);
    activeBook = { item: item, book: book, card: card };
    const actionsMarkup = `
            <p class="current-item-name">
                Що бажаєте зробити?
            </p>
            <div class="menu__panel" data-title="${book.title}">
                <p class="menu__title">${book.title}</p>
        
                <button class="menu__item menu__item--add" type="button" data-action="queue-add" ${inQueue ? "disabled" : ""} >
                    <svg class="icon">
                        <use href="${iconsUrl}#icon-plus" />
                    </svg>Додати в чергу
                </button>
        
                <button class="menu__item menu__item--unqueue" type="button" 
                data-action="queue-remove" ${inQueue ? "" : "disabled"})}>
                        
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
            </div>
    `;
    actions.querySelector('.menu').innerHTML = actionsMarkup;
    
}
const closeActions = () => {
    actions.classList.remove('active');
    activeBook = null; 
    
};
export const shelfSlider = async (event) => {
    
    let currentList = storage.getSlides('currentList') || 0;
    
            allShelves.forEach((list, i) => {
            
            list.classList.remove('active');
            shelfMenu.children[i].classList.remove('active')
            if (event) { 
                if (list.dataset.shelf === event.target.dataset.shelf) {
                    currentList = i;
                }
                
            }
        }) 
        
    allShelves[currentList].classList.add('active');
    shelfMenu.children[currentList].classList.add('active');
    storage.setSlides(currentList, 'currentList');
}
export const targetShelf = (key) => {
    
    return shelves.find(elem => elem.classList.value.includes(key));
    
    
}

actions.addEventListener('click', (event) => {
            if (event.target === actions || event.target.classList.contains('container')) {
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
                        item.addToQueue(item);
                        break;
                    case 'queue-remove':
                        item.removeFromQueue(item);
                        break;
                    case 'delete':
                        if (confirm('Видалити книжку?'))
                        item.deleteBook(item, card);
                        break;
                }
            }
    closeActions();
})

export const booksActions = (event) => {
    if (event.target.closest('.menu-shelves-item')) {
        shelfSlider(event);
    }

    if (event.target.closest('.collection-plans-item')) {
        
        const card = event.target.closest('.collection-plans-item');
        
        storage.queue.map((book) => {
            if (book.title === card.dataset.title) {
                actions.classList.add('active');
                const item = new Book(book);
                addActions(book, card, item);
                
            }
        })
    }
    if (event.target.closest('.book-item')) {
        const card = event.target.closest('.book-item');
        storage.books.map((book) => {

        
            if (book.title === card.dataset.title) {
                const item = new Book(book);
                
                if (event.type === "click") {
                    if (event.target.closest('.book-heart') || event.target.closest('.book-clock')) {
                        return;
                    } else {
                        addActions(book, card, item);
                        actions.classList.add('active');
                    }
                    
                
                } else if (event.type === "change") {
                    
                    if (event.target.closest('.book-heart')) {
                        if (event.target.closest('.heart-check').checked === true) {
                            item.setParams(item, card,
                                targetShelf('fav'),
                                'favorite', 'favorites', 'isFavorite'
                            )
                            
                        } else if (event.target.closest('.heart-check').checked === false) {
                            item.removeParams(item, card,
                                targetShelf('fav'),
                                'favorite', 'favorites', 'isFavorite'
                            )
                            
                        }
                    } else if (event.target.closest('.book-clock')) {
                        if (event.target.closest('.clock-check').checked === true) {
                            book.currentPage = 0;
                            book.percent = 0;
                            storage.update(book);
                            const current = new Book(book);
                            current.setParams(current, card,
                                targetShelf('current'),
                                'current', 'currents', 'is-current'
                            )
                        } else if (event.target.closest('.clock-check').checked === false) {
                            item.removeParams(item, card,
                                targetShelf('current'),
                                'current', 'currents', 'is-current'
                            );

                        }
                    }
                    
                    
                }
            }
        })
    }    
}
shelf.addEventListener('click', (event) => {
    
    booksActions(event);
    
        
    
})

queueList.addEventListener('click', (event) => {
    
    booksActions(event);
        
    
})
shelf.addEventListener('change', (event) => {
    
    booksActions(event);
})

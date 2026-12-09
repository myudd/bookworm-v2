import { booksAPI, limit } from "./books-api.js";
import LocalStorage, { storage, books } from "./storage.js";
import { shelf, shelves, targetShelf, queueList } from "./book-shelf.js";
import { addDetails, searchSuggestions } from "./form-details.js";
import { addCurrent, removeCurrent } from "./current.js";
const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;

export const nowBlocks = document.querySelectorAll('.book-for-now');
export const queueWantto = document.querySelector('.want-to-read-shelf');
export const queueWrap = document.querySelector('.plans-to-read');

let suggestionsList = [];

export class Book {
    constructor(book) {
        this.title = book.title;
        this.current = false;
        this.done = false;
        this.currentSpeed = storage.getTarget().speed || 0;
        this.pages = book.pages || 0;
        this.doneMonth = 0;
        this.rating = 0;
        this.currentPage = book.currentPage || 0;
        this.percent = Math.round(this.currentPage / +this.pages * 100) || 0;
        if (book.authors) {
            this.author = book.authors;
        } else {
            this.author = "Unknown";
        };
        if (book.publisher) {
            this.publisher = book.publisher;
        }
        this.year = book.year;
        if (book.cover) {
            this.src = book.cover;
            this.alt = book.title
        }
        else {
            this.src = "";
            this.alt = "Зображення відсутнє";
        };
        this.category = book.category || "";
        this.bookMain = this.title + " " + this.author;
        this.markup = `<li class="book-item" data-pages=${this.pages} data-is-current="${this.current}" data-is-done="${this.done}" data-done-month="${this.doneMonth}" data-title="${this.title}" data-category="${this.category}">
        <label for="${this.title}-book-heart" class="book-heart">
            <svg width="20" height="20">
                <use href="${iconsUrl}#icon-heart"></use>
            </svg> 
            <input type="checkbox" class="heart-check" id="${this.title}-book-heart" >
        </label> 
        <label for="${this.title}-book-clock" class="book-clock" title="Читаю зараз">
            <svg width="20" height="20">
                <use href="${iconsUrl}#icon-clock"></use>
            </svg> 
            <input type="checkbox" class="clock-check" id="${this.title}-book-clock" >
        </label>   
        
                       
            <img alt="${this.alt}" src="${this.src}">
            <p>${this.bookMain.length > 70 ? this.bookMain.slice(0, 70) + "[...]" : this.bookMain}</p>
        </li>`;
        this.currentMarkup = `
            <ul class="current-book-info" data-title="${this.title}">
                    <li class="book-preview" data-is-current="true">
                        <img class="current-book-preview" alt="${this.alt}" src="${this.src}">
                    </li>
                    <ul class="all-info-block">
                        <li>
                            <span class="current-cat">${this.category}</span>
                        </li>
                        <li>
                            <h3 class="current-title">${this.title}</h3>
                        </li>
                        <li>
                            <p class="current-author">${this.author}</p>
                        </li>
                        <li class="progress-block">
                            <span class="current-book-page">Сторінка ${this.currentPage} з ${this.pages}</span>
                            <output class="current-book-percent" for="percents-readed">${this.percent}</output>
                            <input class="range-fill" value="${this.percent}" disabled type="range" name="current-book-percent" id="percents-readed">
            
                        </li>
                        <div class="current-book-btns form-btns">
                            <button type="button" class="btn-unactive-color" data-note-acts="open">Переглянути нотатки</button>
                            <button type="button" class="new-pages-count" data-progress-acts="open">Оновити прогрес</button>
                        </div>
                    </ul>
                </ul>
            `;
        this.queueMarkup = `
            
                    <li class="collection-plans-item" data-title="${this.title}" data-pages="${this.pages}" data-is-done"${this.done}">
                        <p class="plan-name">${this.title.length > 30 ? this.title.slice(0, 30) + "[...]" : this.title}</p>
                        <p class="plan-analytics">Завершите приблизно за ${Math.round(+this.pages / +this.currentSpeed)} днів</p>
                    </li>
                
            `;
    }
    
    addNew(book) {
        if (!book) return;
        if (!storage.create(book)) return;
        const shelfItem = targetShelf('already');
        
        shelfItem.insertAdjacentHTML("beforeend", this.markup);
        addDetails(book);
            //modalAddNew.classList.toggle("active");
    }
    renderSuggestions(list) {
        suggestionsList = list;
        searchSuggestions.innerHTML = list.map((b) => {
        const category = Array.isArray(b.category) ? b.category.join(",") : (b.category || "");
        const authors = Array.isArray(b.authors) ? b.authors.join(", ") : (b.authors || "");
        const text = `${b.title}, ${authors}`;

        return `<li class="search-book-item"
                    data-title="${b.title}"
                    data-category="${category}">
                    <img alt="${b.title}" src="${b.cover || ''}">
                    <p>${text.length > 70 ? text.slice(0, 70) + "[...]" : text}</p>
                </li>`;
        }).join("");

        searchSuggestions.classList.toggle("active", list.length > 0);
    }
    makeSuggestions(suggestions) {
        const seen = new Set();
        suggestionsList =
            suggestions.filter(i => !seen.has(i.title) && seen.add(i.title))
                .slice(0, limit);
        
        this.renderSuggestions(suggestionsList);
        
    }

    deleteBook(book, elem) {
        const title = elem.dataset.title;
        const stored = storage.books.find((item) => item.title === title);
        elem.remove();
        storage.deleteBookNotes(stored.token);
        storage.removeFromQueue(stored);
        ['favorites', 'currents', 'done'].forEach((key) => storage.removeCollection(stored, key));
        storage.delete(stored);
    
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.title === title) {
                item.remove();
            }
        });
        document.querySelectorAll('.collection-plans-item').forEach((item) => {
            if (item.dataset.title === title) {
                item.remove();
            }
        });
        removeCurrent(title);
    }
    setParams(book, elem, locale, key, collectionKey, data) {
        const isExist = storage[collectionKey].find((books) => books.title === book.title);
        if (isExist) return;
        this[key] = true;        
        locale.insertAdjacentHTML("beforeend", book.markup);
        storage.setCollection(book, collectionKey);
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.title !== this.title) return;
            item.setAttribute(`data-${data}`, true);
            if (key === 'current') {
                addCurrent(book);
                item.querySelector('.clock-check').checked = true;
            } else if (key === 'favorite') {
                item.querySelector('.heart-check').checked = true;
            }
        });
        
    }
    removeParams(book, elem, locale, key, collectionKey, data) {
        this[key] = false;
        elem.setAttribute(`data-${data}`, this[key]);
        Array.from(locale.children).map((item) => {
            if (item.dataset.title === book.title) {
                item.remove();
            }
        })
        storage[collectionKey].map((item) => {
            if (item.title === book.title) {
                storage.removeCollection(item, collectionKey);
            }
        })
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.title !== this.title) return;
            item.setAttribute(`data-${data}`, false);
            if (key === 'current') {
                removeCurrent(book.title);
                item.querySelector('.clock-check').checked = false;
            } else if (key === 'favorite') {
                item.querySelector('.heart-check').checked = false;
            }
        });
        
        
    }
    addToQueue(book) {
        const isExist = storage.queue.find((books) => books.title === book.title);  
        storage.setQueue(book);
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.title === book.title) {
                item.querySelector('.clock-check').classList.add('queue');
            }
        });
        queueList.insertAdjacentHTML("beforeend", book.queueMarkup);
        targetShelf('want').insertAdjacentHTML("beforeend", book.markup);
            
    }
    removeFromQueue(book) {
        const title = book.title;
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.title !== book.title) return;
            if (item.closest('.want-to-read-book-items')) {
                item.remove();
            } else {
                item.querySelector('.clock-check').classList.remove('queue');
            }
        });
        Array.from(queueList.children).forEach((item) => {
            if (item.dataset.title === book.title) {
                item.remove();
            }
        });
        
        storage.queue.map((book) => {
            if (book.title === title) {
                storage.removeFromQueue(book);
            }
        })
    }

}
searchSuggestions.addEventListener('click', (event) => {
    const elem = event.target.closest('.search-book-item');
    if (!elem) return;
    const item = suggestionsList.find(b => b.title === elem.dataset.title);
    if (!item) return;
    const alreadyOnShelf = Array.from(document.querySelectorAll('.book-item'))
        .find((li) => li.dataset.title === item.title);
    if (alreadyOnShelf || storage.books.find((b) => b.title === item.title)) {
        alert('Така книга уже є на полиці');
        return;
    } else {
        new Book(item).addNew(item);
    }
})

// shelf.addEventListener('click', (event) => {
//     if (event.target.parentNode.classList.contains('book-item')) {
//         if (confirm('Бажаєте видалити?')) {
//             deleteBook(event.target.parentNode);
//         }
//     }
// })
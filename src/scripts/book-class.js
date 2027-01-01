import { getTargetRemote } from "./user-info.js";
import { refs } from "./refs.js";
const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;
const target = await getTargetRemote();
export class Book {
    constructor(book) {        
        this.title = book.title || "Без назви";
        this.current = false;
        this.done = false;
        this.currentSpeed = target.speed || 0;
        this.pages = +book.pages || 0;
        this.doneMonth = 0;
        this.rating = 0;
        this.currentPage = +book.currentPage || 0;
        this.percent = +this.pages > 0
        ? Math.round(+this.currentPage / +this.pages * 100)
        : 0;
        if (book.authors) {
            this.author = book.authors;
        } else {
            this.author = "Невідомий автор";
        };
        if (book.publisher) {
            this.publisher = book.publisher;
        }
        this.year = book.publishedDate;
        if (book.imageLinks) {
            this.src = book.imageLinks.thumbnail;
            this.alt = book.title;    
        }
        else {
            this.src = "";
            this.alt = "Зображення відсутнє";
        };
        this.category = book.category || "Невідома категорія";
    }
    

}

export async function renderBookItem(book, shelf) {
    const b = new Book(book);
    let markup = "";
    if (shelf === refs.queueList) { 
        
        const target = await getTargetRemote();
        const speed = +target.speed;        
        markup = `
            
        <li class="collection-plans-item" 
        data-title="${b.title}" 
        data-id="${book.id}" 
        data-pages="${b.pages}" 
        data-is-done"${b.done}">
            <p class="plan-name">
            ${b.title.length > 30 ?
            b.title.slice(0, 30) + "[...]" :
            b.title}</p>
            <p class="plan-analytics">
            Завершите приблизно за ${Math.round(+b.pages / speed)} днів</p>
        </li>
    `
    } else {
        markup = `<li class="book-item" 
        data-id="${book.id}" 
        data-pages=${b.pages} 
        data-is-current="${b.current}" 
        data-is-done="${b.done}" 
        data-done-month="${b.doneMonth}" 
        data-title="${b.title}" 
        data-category="${b.category}">
        <label for="${b.title}-book-heart" class="book-heart">
            <svg width="20" height="20">
                <use href="${iconsUrl}#icon-heart"></use>
            </svg>
            <input type="checkbox"
            class="heart-check" id="${b.title}-book-heart"
            ${book.favorite ? "checked" : ""}>
        </label>
        <label for="${b.title}-book-clock" class="book-clock" title="Читаю зараз">
            <svg width="20" height="20">
                <use href="${iconsUrl}#icon-clock"></use>
            </svg>
            <input type="checkbox" 
            ${book.current ? "checked" : ""}
            class="clock-check
            ${book.queue && !book.current ? "queue" : ""}" id="${b.title}-book-clock">
        </label>

        <img alt="${b.alt}" src="${b.src}">
        <p>
        ${(b.title + ", " + b.author).length > 70
            ? (b.title + " " + b.author).slice(0, 70) + "[...]"
            : (b.title + " " + b.author)}
        </p>
    </li>`;
;    
    }
    shelf.insertAdjacentHTML('beforeend', markup)
}
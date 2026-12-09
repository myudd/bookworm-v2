import { storage } from "./storage.js";
import { Book} from "./add-new.js";
import { uploadCurrentBooks } from "./main-slider.js";
import { targetShelf } from "./book-shelf.js";
import { getBook, renderLatest } from "./notes.js";
export const currentContainer = document.querySelectorAll('.book-for-now');

const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;

const progressWrapper = document.querySelector('.progress-modal'),
    progressForm = progressWrapper.querySelector('.progress-form'),
    pageInput = progressForm.elements.page,
    progressBook = progressForm.querySelector('.progress-this-book'),
    progressTotal = progressForm.querySelector('.progress-total'),
    doneShelf = targetShelf('already');

export const prognosesBlock = document.querySelector('.reading-prognoses'),
    dateEndPrognose = prognosesBlock.querySelector('.now-reading-end'),
    titlePrognose = prognosesBlock.querySelector('.subheadline-highlight'),
    pagesPerDay = prognosesBlock.querySelector('.current-pages-per-day'),
    dateAmount = prognosesBlock.querySelector('.now-reading-small-highlights');


export const showProgress = (item) => {
    for (const container of currentContainer) {
        container.querySelectorAll('.current-book-info').forEach((card) => {
            if (card.dataset.title === item.title) {
                card.querySelector('.current-book-page').textContent = `Сторінка ${item.currentPage} з ${item.pages}`;
                card.querySelector('.current-book-percent').textContent = item.percent;
                card.querySelector('.range-fill').value = item.percent;
            }
        });
    }
}

export const getAllCurrents = () => {
    const cards = storage.currents;
    for (const container of currentContainer) {
        cards.forEach((item) => {
            container.insertAdjacentHTML("beforeend", item.currentMarkup);
            if (item.currentPage) {
                showProgress(item);
            }
        });
        if (cards.length > 1) {
            container.insertAdjacentHTML('afterbegin', 
                `<div class="current-slides-btns form-btns">
                    <button type="button" class="current-prev-slide">
                        <svg width="15" height="15">
                            <use href="${iconsUrl}#icon-chevron-left"></use>
                        </svg>   
                    </button>
                    <button type="button" class="current-next-slide">
                        <svg width="15" height="15">
                            <use href="${iconsUrl}#icon-chevron-right"></use>
                        </svg>
                    </button>
                </div>`
            )
        }
    }
    if (cards.length > 1) {
        const saved = +storage.getSlides('currentItem');
        if (!saved) return;
        currentBook = saved < cards.length ? saved : 0;
        uploadCurrentBooks(currentBook);
        storage.setSlides(currentBook, 'currentItem');
    }
}

export const addCurrent = (book) => {
    book.currentPage = 0;
    for (const container of currentContainer) {
        container.insertAdjacentHTML("beforeend", book.currentMarkup);
    }
    currentBook = storage.currents.findIndex((item) => item.title === book.title);
    uploadCurrentBooks(currentBook);
    
    
    if (storage.currents.length > 1) {
        storage.setSlides(currentBook, 'currentItem');
    }
}

export const removeCurrent = (title) => {
    for (const container of currentContainer) {
        container.querySelectorAll('.current-book-info').forEach((card) => {
            if (card.dataset.title === title) {
                card.remove();
            }
        });
    }
    const totalCurrents = storage.currents.length;
    if (totalCurrents > 1) {
        currentBook = currentBook < totalCurrents ? currentBook : 0;
        uploadCurrentBooks(currentBook);
        storage.setSlides(currentBook, 'currentItem');
    }
}


export let currentBook = 0;

for (const container of currentContainer) {
    container.addEventListener('click', (event) => {
        const next = event.target.closest('.current-next-slide');
        const prev = event.target.closest('.current-prev-slide');
        if (next) {
            currentBook = currentBook < storage.currents.length - 1 ? currentBook + 1 : 0;
        }
        if (prev) {
            currentBook = currentBook > 0 ? currentBook - 1 : storage.currents.length - 1;
        }
        if (next || prev) {
            uploadCurrentBooks(currentBook);
            storage.setSlides(currentBook, 'currentItem');
        }

        if (event.target.dataset.progressActs === 'open') {
            const title = event.target.closest('.current-book-info').dataset.title;
            const book = storage.currents.find((item) => item.title === title);
            progressForm.reset();
            pageInput.max = book.pages;
            pageInput.value = book.currentPage || 0;
            progressBook.textContent = book.title;
            progressTotal.textContent = book.pages;
            progressWrapper.classList.add('active');
            pageInput.focus();
        }

    })
}




progressForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const page = +pageInput.value;
    const book = getBook();
    storage.setProgress(book.token, page);
    progressWrapper.classList.remove('active');

    if (page === +book.pages) {
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.title === book.title) {
                item.querySelector('.clock-check').checked = false;
                if (item.closest('.current-book-items')) {
                    item.remove();
                }
            }
        });
        doneShelf.insertAdjacentHTML('beforeend', book.markup);
        removeCurrent(book.title);
    } else {
        showProgress(book);
    }
});


import { Calendar, motion, time, weeks } from 'vanilla-calendar-pro';
import 'vanilla-calendar-pro/styles/core.css';
import 'vanilla-calendar-pro/styles/motion.css';
import 'vanilla-calendar-pro/styles/time.css';
import 'vanilla-calendar-pro/styles/weeks.css';
import iziToast from "izitoast";

import { defineSourceOnRender, sourceChecker, normalizeBookData, createBookRemote, fetchBooksRemote } from './get-books-from-api.js';
import { setParams } from './book.js';
import { storage } from './storage.js';
import {Book, renderBookItem} from "./book-class.js"

import {
    fetchBooks,  
    renderBooks
} from './render-functions.js';
import {makeActive, hideLoader, makeUnactive} from "./helpers.js"

import { updateBookRemote } from './get-books-from-api.js';
import { refs } from './refs.js';
import { log } from 'firebase/firestore/pipelines';
import { updateAnalyticsCharts } from './current-diagram.js';
import { doneshelf, renderFullAnalytics, updInfoAnalytics } from './analytic.js';
import { getDateKey } from './user-info.js';
import { renderCurrentBooks } from './current.js';


const keepDate = { dates: false, month: false, year: false, time: false };
let selectedDates = [];
let suggestionsList = [];
let searchedBooks = [];
const data = new FormData();
const calendar = new Calendar('#calendar', 
    {
        locale: 'uk-UA',
        selectedTheme: 'light',
        extensions: [motion, time, weeks],
        animation: true,
        theme: 'light',
        enableSwipe: true,
        selectionDatesMode: 'multiple-ranged',
        enableEdgeDatesOnly: true,
        enableCollapse: true,
        enableJumpToSelectedDate: true,
        dateMax: getDateKey(),
        onClickDate(self) {
            selectedDates = [...self.context.selectedDates];
            refs.dateHidden.value = selectedDates.join(', ');
            data.dates = refs.dateHidden.value;
        },
        onDestroy(self) {
            selectedDates = [];
            refs.dateHidden.value = '';
            if(data.dates) data.delete('dates')
        }
    }
);
calendar.init();




function extractBookId(book, sourceName) {
    if (sourceName === 'google') {
        return book.id;
    }
    if (sourceName === 'openLibrary') {
        return book.key;
    }
    return book.id || book.key;
}
export async function firstFormSearch(event){
    const titleInput = event.currentTarget.elements.title;
    let request = titleInput.value.toLowerCase();
    if (event.target === titleInput) {
        if (request.length > 2) {
            searchedBooks = await fetchBooks(request);
            defineSourceOnRender(searchedBooks, makeSuggestions, Book)
            
        }
        if (request.length < 2) {
            refs.searchSuggestions.innerHTML = "";
        }
    }
    return searchedBooks;
}

export async function searchRender(request) {
    const key = sourceChecker(searchedBooks).key;
    const afterKey = sourceChecker(searchedBooks).afterKey;
    const books = searchedBooks;
        
    if (books.data[key].length > 0) {
        const match = books.data[key].find((book) =>
            extractBookId(book, books.sourceName) === request
        );

        if (match) {
            const matchId = extractBookId(match, books.sourceName);
            const normalized = normalizeBookData(match[afterKey] ?? match, books.sourceName);
            const bookData = {
                id: matchId,
                sourceName: books.sourceName,
                ...normalized,
            };

            const { added } = await createBookRemote(bookData);

            if (!added) {
                alert('Схоже, така книга уже є на поличці!');
                return;
            }
            await renderBooks();
            addDetails(match, normalized, matchId);
        }
    }
        
}

export function renderSuggestions(list) {
    suggestionsList = list;
    const afterKey = sourceChecker(list).afterKey;
    refs.searchSuggestions.innerHTML = list.map((item) => {
        const b = item[afterKey];        
        const itemId = extractBookId(item, searchedBooks.sourceName);
        const category = Array.isArray(b.category) ? b.category.join(",") : (b.category || "");
        const authors = Array.isArray(b.authors) ? b.authors.join(", ") : (b.authors || "");
        const text = `${b.title}, ${authors}`;

        return `<li class="search-book-item"
                    data-title="${b.title}"
                    data-id="${itemId}"
                    data-category="${category}">
                    <img alt="${b.title}" src="${b.imageLinks?.thumbnail || './public/img/placeholder.png' }">
                    <p>${text.length > 70 ? text.slice(0, 70) + "[...]" : text}</p>
                </li>`;
        }).join("");

        refs.searchSuggestions.classList.toggle("active", list.length > 0);
    }
export function makeSuggestions(suggestions) {
    const seen = new Set();
        suggestionsList =
            suggestions.filter(i => !seen.has(i.title) && seen.add(i.title))
                .slice(0, 20);        
        renderSuggestions(suggestions);
}


export const addDetails = async (bookDetails, book, id) => {
    
    makeUnactive(refs.addForm);
    makeUnactive(refs.searchSuggestions);
    refs.additionalForm.classList.add('active');

    const elem = new Book(book);
    
    refs.title.value = book.title;
    refs.author.value = book.authors;
    data.id = id;
    data.pages = +book.pages; 
    book.done = false;

    if (!refs.additionalForm.elements.reading.checked) {
        refs.pages.value = +book.pages;
        refs.pages.setAttribute('disabled', true);
        const pagesCount = book.pages.toString();
        book.done = true;
        refs.allBookPages.textContent = `Прочитано всю книжку: ${pagesCount} 
        ${pagesCount.endsWith("1") ? "сторінку" : pagesCount.padEnd(1) >= 2 && +pagesCount.padEnd(1) <= 4 ? "сторінки" : "сторінок"
    }`
    } 
    
    if (refs.favHeart.checked) { 
        
        await setParams(book, elem,
            refs.targetShelf('fav'),
            'favorite', 'favorites', 'favorite'
        )
    }
    if (refs.reading.checked) { 
        await setParams(book, elem,
            refs.targetShelf('current'),
            'current', 'currents', 'current'
        )
    }
    
        
}



const formClose = () => {
    makeUnactive(refs.modalAddNew);
    refs.additionalForm.classList.remove('active');
    hideLoader(targetShelf('already'));
}
const formReset = () => {
    refs.additionalForm.reset();
    refs.addForm.reset();
    refs.dateHidden.value = "";

    if (data.dates.length > 0) {
        calendar.destroy();
    };
    for (const key of Object.keys(data)) {
        data.delete(key);
    };
    
    formClose();
}






refs.additionalForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    let pagesNotEnd = refs.additionalForm.pages.value.trim();
    if (pagesNotEnd === "") {
        alert("Будь ласка, введіть кількість сторінок");
        return;
    }
    if (data) {
        try {
            const currentBooks = await fetchBooksRemote();
            const currentStored = currentBooks.find((item) => item.id === data.id);
            const pagesValue = refs.additionalForm.elements.reading.checked
            ? +refs.pages.value
            : +(data.pages || stored?.pageCount || 0);
            const updatedFields = {
                id: data.id,
                dates: data.dates?.length > 0 ? data.dates : refs.dateHidden.value,
                rating: +data.rating,
                pages: pagesValue > 0 ?
                    pagesValue :
                    +data.pages || currentStored?.pageCount || 0,
                done: !refs.additionalForm.elements.reading.checked,
                current: refs.additionalForm.elements.reading.checked,
                currentPage: data.currentPage,
            };

            const books = await updateBookRemote(updatedFields);
            const stored = books.find((item) => item.id === data.id);
            if (refs.additionalForm.elements.newfav.checked) {
                await setParams(stored,
                    stored,
                    refs.targetShelf('fav'),
                    'favorite',
                    'favorites',
                    'favorite');
            }
            if (refs.reading.checked) {
                await renderCurrentBooks();
            }
            await renderBooks();
        } catch (error) {
            iziToast.error({position: "topRight", message: "Помилка при обробці."})
           
        }
        
    }
    await renderFullAnalytics();
    await updateAnalyticsCharts();
    makeUnactive(refs.modalAddNew);
    makeUnactive(refs.addForm);
    makeUnactive(refs.additionalForm);
    hideLoader(refs.shelvesWrapper);
    refs.additionalForm.reset();
    refs.addForm.reset();
    refs.dateHidden.value = '';

})
refs.additionalForm.addEventListener('change', (event) => {

    if (event.target === refs.reading){
        if (refs.additionalForm.elements.reading.checked) {
            calendar.set({ disableAllDates: true }, keepDate);
            refs.pages.removeAttribute('disabled');
            refs.pages.value = 0;
            data.done = false;
            data.current = true;

        } else {
            calendar.set({ disableAllDates: false }, keepDate);
            data.done = true;
            data.current = false;
            
        }
    }
    if (refs.additionalForm.elements.progress.value === "part"){
        refs.pages.removeAttribute('disabled');
        refs.allBookPages.textContent = "";
    }
    if (refs.additionalForm.elements.like.value === "like" && +refs.rating.value >= 3) {
        refs.favHeart.classList.add('active')
    } else {
        refs.favHeart.classList.remove('active')

    }    data.title = refs.title.value;
    data.author = refs.author.value;
    data.rating = +refs.rating.value;
    data.currentPage = +refs.pages.value || 0;


})
refs.addBookFormClose.addEventListener('click', formClose);
refs.formResetBtn.addEventListener('click', formReset);
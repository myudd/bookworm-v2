import {
    getBooksFromSource,
    defineSourceOnRender,
    sourceChecker,
    fetchBooksRemote,
    updateBookRemote
} from "./scripts/get-books-from-api.js";
import {
    setParams,
    deleteBook
} from "./scripts/book.js";
import { storage } from "./scripts/storage.js";
import {swiper, updateCounter} from "./scripts/main-slider.js";
import { shelfSlider, booksDefined, doAction, openRecomend } from "./scripts/book-shelf.js";
import { renderCurrentBooks,renderLatest } from "./scripts/current.js";
import * as targets from "./scripts/targets.js";
import {
    readedOrNot,
    rythmOfReading,
    updInfoAnalytics,
    doneshelf,
    renderFullAnalytics
} from "./scripts/analytic.js";
import {stopwatch} from "./scripts/stopwatch.js";
import {
    addDetails,
    renderSuggestions,
    firstFormSearch,
    searchRender
} from "./scripts/form-details.js";
import { 
    getBook, 
    renderNotesList, 
    dateToFormat,
    setNoteID,
} from "./scripts/notes.js";
import { error } from "izitoast";
import { googleBooksApi } from "./scripts/book-google-api.js";
import { openLibraryApi } from "./scripts/books-open-library-api.js";
import {refs} from "./scripts/refs.js";
import {getTargetRemote,
setTargetRemote,
getReadingLogRemote,
    addReadingTimeRemote, getDateKey
} from "./scripts/user-info.js"
import { initAnalyticsCharts } from "./scripts/current-diagram.js";

import iziToast from "izitoast";
import "izitoast/dist/css/iziToast.min.css";
import {
    
    renderBooks,
    getQueueInfo,
    renderRecomends
} from "./scripts/render-functions.js";
import { makeSuggestions } from "./scripts/form-details.js";
import { ensureAuth } from './scripts/firebase-config.js';
import {
    themeUpload,
    showLoader,
    makeActive,
    firstVisit,
    makeUnactive,
    keyboardModal,
    hideLoader
} from "./scripts/helpers.js";
import 'sync-skeleton/skeleton.css';
import { hideSkeletonOverlay, showSkeletonOverlay } from "./scripts/skeleton.js";
import { log } from "firebase/crashlytics";

let request = "";

async function initApp() {
    let books = null;

    try {
        await ensureAuth();
        books = await fetchBooksRemote();
    } catch (error) {
        console.error('Помилка автентифікації/завантаження книг:', error);
        iziToast.error({ position: "topRight", message: "Не вдалося завантажити дані." });
        return;
    }

    try {
        firstVisit();
    } catch (error) {
        console.error('firstVisit:', error);
    }

    try {
        themeUpload();
    } catch (error) {
        console.error('themeUpload:', error);
    }

    try {
        updateCounter(swiper);
        swiper.on('slideChange', updateCounter);
    } catch (error) {
        console.error('updateCounter/swiper:', error);
    }

    if (!books) return;

    try {
        await shelfSlider();
    } catch (error) {
        console.error('shelfSlider:', error);
    }

    try {
        await getQueueInfo(books);
    } catch (error) {
        console.error('getQueueInfo:', error);
    }

    try {
        await renderBooks();
    } catch (error) {
        console.error('renderBooks:', error);
    }

    try {
        await renderFullAnalytics();
    } catch (error) {
        console.error('renderFullAnalytics:', error);
    }

    try {
        await renderCurrentBooks(); 
    } catch (error) {
        console.error('renderCurrentBooks:', error);
    }

    if (books) {
        try {            
            await initAnalyticsCharts(books);
        } catch (error) {
            console.error('initAnalyticsCharts:', error);
        }
    }
}
initApp().finally(() => {
    makeUnactive(document.querySelector('.page-skeleton'));
});
let book = null;


document.addEventListener('click', async (event) => {

    const act = event.target.dataset.noteActs;
    
    if (act === 'open' || act === 'add') {
        
        book = await getBook();        
        if (!book) return;
    }

    if (act === 'open') {
        makeActive(refs.listModal);
        renderNotesList();

    }

    if (act === 'add') {
        makeUnactive(refs.listModal);

        refs.noteForm.reset();
        refs.counter.textContent = '0 / 1000';
        refs.error.classList.remove('active');
        refs.bookName.textContent = book.title;
        refs.noteDate.textContent = dateToFormat(getDateKey());
        makeActive(refs.formModal)
        refs.textField.focus();
    }

    if (event.target.dataset.noteActs === "close" || act === 'close' || act === 'cancel' || event.target.classList.contains('note-modal')) {
        makeUnactive(event.target.closest('.note-modal'));
    }
    if (event.target.classList.contains('note-delete')) {
        if (event.target.dataset.confirm === 'true') {
            const item = event.target.closest('.note-item');
            updateBookRemote({id: book.id, notes: book.notes.filter(note => item.id === note.id)})
            item.remove();
            renderLatest(book.id);
            refs.list.children.length === 0 ? makeActive(refs.empty) : "";
        } else {
            event.target.dataset.confirm = 'true';
            event.target.textContent = 'Точно видалити?';
        }
    }

    
    if (event.target.closest('.recomends-shelf')) {
        openRecomend(event);
    }
});

await renderLatest();

refs.analyticBtn.addEventListener('click', (event) => {
    makeActive(refs.targets);
})

document.addEventListener('keydown', event => {
    if (refs.targets.classList.contains('active')) {
        keyboardModal({
            event: event,
            modal: refs.targets,
            form: refs.targetForm,
        })
    } else if (refs.modalAddNew.classList.contains('active')) {
        keyboardModal({
            event: event,
            modal: refs.modalAddNew,
            form: refs.formNew,
        })
    } else if (refs.listModal.classList.contains('active')) {
        keyboardModal({
            event: event,
            modal: refs.listModal,
            form: refs.noteForm,
        })
    }else if (refs.formModal.classList.contains('active')) {
        keyboardModal({
            event: event,
            modal: refs.formModal,
            form: refs.noteForm,
        })
    } else if (refs.progressWrapper.classList.contains('active')) {
        keyboardModal({
            event: event,
            modal: refs.progressWrapper,
            form: refs.progressForm
        })
    }
});


refs.formNew.addEventListener('input', async (event) => {
    try {
        await firstFormSearch(event);
    }
    catch (error){
        iziToast.error({position: "topRight", message: "Помилка при обробці."})
    }
})
refs.modalAddNew.addEventListener('click', async (event) => {
    
    const li = event.target.closest('.search-book-item');
    if (event.target == refs.modalAddNew) { 
        makeUnactive(refs.modalAddNew);
    } else if (!li) {
        return;
    } 
    else {
        request = li.dataset.id;
        try {
            searchRender(request);
        } catch {
            iziToast.error({position: "topRight", message: "Помилка при додаванні."})

        }
        
    }
})
refs.addBookBtn.addEventListener('click', (event) => {
    makeActive(refs.formNew);
    makeActive(refs.modalAddNew);    
})

refs.themeToggler.addEventListener('click', (event) => {
    storage.setTheme();
})

refs.timerBtn.addEventListener('click', () => {
    makeActive(refs.stopwatcher);
})

const isNoResults = (books) => {
    
    if (books.length === 0) {
        throw new Error("Схоже, такої книжки не знайдено.");
    } else {
        hideLoader(refs.targetShelf('already'));
    }
}

document.addEventListener('click', (event) => {
    
    if (refs.totalSlides[2].classList.contains('swiper-slide-active')) {
        shelfSlider(event);
        booksDefined(event);
        doAction(event);
    }
    if (event.target === refs.forecastItem) {        
        swiper.slideTo(3);
        
    }
})
document.addEventListener('change', (event) => {
    if (refs.totalSlides[2].classList.contains('swiper-slide-active')) {
        booksDefined(event);
    }
})
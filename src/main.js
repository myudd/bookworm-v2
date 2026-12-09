import { booksAPI } from "./scripts/books-api.js";
import { Book, queueWantto } from "./scripts/add-new.js";
import { storage } from "./scripts/storage.js";
import { slider, totalSlides, uploadCurrentSlides, uploadCurrentBooks } from "./scripts/main-slider.js";
import { shelfSlider, shelves,  queueList } from "./scripts/book-shelf.js";
import { getAllCurrents } from "./scripts/current.js";
import { genres } from "./scripts/current-diagram.js";
import * as targets from "./scripts/targets.js";
import {readedOrNot,} from "./scripts/analytic.js";
import {stopwatch, stopwatcher} from "./scripts/stopwatch.js";
import { addDetails, modalAddNew, searchSuggestions  } from "./scripts/form-details.js";
import { getBook, renderList, renderLatest } from "./scripts/notes.js";


const formNew = document.querySelector('.form-add-new');



let request = "";

document.addEventListener('DOMContentLoaded', (event) => {
    
    if (!storage.target.target) {
        document.querySelector('.targets').classList.add('active');
    }

    shelves.forEach((elem) => {
        if (elem.classList.value.includes('already')) {
            storage.upload(elem);
        } else if (elem.classList.value.includes('current')) {
            storage.uploadCurrents(elem);
        } else if (elem.classList.value.includes('want-to')) {
            storage.uploadQueue(elem);
        } else if (elem.classList.value.includes('fav')) {
            storage.uploadFavs(elem);
        }
        
        
    })
    
    storage.uploadQueue(queueList);
    shelfSlider();
    uploadCurrentSlides(storage.getSlides('slide'));
    getAllCurrents();

    const book = storage.currentList;
    if (storage.currents.length > 0) uploadCurrentBooks(book);

    if (+storage.getTheme() === 1) {
        document.querySelector('.toggle').checked = true;
    }
    readedOrNot();
})


document.querySelector('.user-analytics').addEventListener('click', (event) => {
    document.querySelector('.targets').classList.toggle('active');
})

formNew.addEventListener('input', async (event) => {
    const titleInput = formNew.elements.title;
    let request = titleInput.value.trim().toLowerCase();
    if (event.target === titleInput) {
        if (request.length > 3) {
            try {
                let books = await booksAPI(request);
                books = books.books;
                books.map((book) => {
                    try {
                        const bookItem = new Book(book);
                        if (bookItem.title) {
                            bookItem.makeSuggestions(books, book);
                        
                        }
                        
                    } catch (error) {
                        console.error(error);
                    }
                    
                })
                
                
                
            } catch (error){
                console.error(error)
            }
            
            
        }
        if (request.length < 2) {
            searchSuggestions.innerHTML = "";
        }
    }
})
modalAddNew.addEventListener('click', async (event) => {
    
    const li = event.target.closest('.search-book-item');
    if (event.target == modalAddNew) { 
        modalAddNew.classList.remove('active');
    } else if (!li) {
        return;
    } 
    else {
        request = li.dataset.title;
        try {
            const books = await booksAPI(request);
            books.books.map((book) => {
                try {
                    const bookItem = new Book(book);
                    if (book.title === request) {
                        bookItem.addNew(book);
                        
                    }
                }
                catch (error) {
                    console.error(error);
                }
            })
         }
        catch (error) {
            console.error(error);
            
        }
        
    }
})
document.querySelector('.add-book').addEventListener('click', (event) => {
    modalAddNew.classList.toggle('active');
    document.querySelector('.form-add-new').classList.toggle('active');
})

document.querySelector('body').addEventListener('click', (event) => {
    slider(event, storage.getSlides('slide'));
    if (event.target.closest('.toggle')) {
        storage.setTheme();
    }
})

document.querySelector('.main-timer').addEventListener('click', () => {
    stopwatcher.classList.add('active')
})




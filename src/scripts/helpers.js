import { storage } from "./storage";
import { fetchBooksRemote } from "./get-books-from-api";
import { getTargetRemote } from "./user-info";
import { refs } from "./refs";
export function showLoader(parent) {   
    parent.querySelector('.loader').classList.add('load');    
}

export function hideLoader(parent){
    parent.querySelector('.loader').classList.remove('load');  
}

export async function firstVisit() {
    const books = await fetchBooksRemote();
    const target = await getTargetRemote();
    if (books.length === 0) {
        refs.addBookBtn.classList.add('pulse');
    }
    if (!target.target) {
        makeActive(refs.targetForm)
    }
}

export function makeUnactive(elems) {   
    if (elems.length > 1) {

        elems = Array.isArray(elems) ? elems : Array.from(elems);
        elems.forEach((elem) => {
            elem.classList.remove('active');
        });
    }
     else if (elems.length === undefined){
        elems.classList.remove('active');
    }
}

export function makeActive(elems, i) {
    makeUnactive(elems); 
    if (elems.length > 1) {        
        elems[i].classList.add('active');
    } else if (elems.length === 1 || elems.length === undefined){
        elems.classList.add('active');
    }
    
}

export function themeUpload() {
    if (+storage.getTheme() === 1) {
        refs.themeToggler.checked = true;
    }
}
export function hideModal(modal) {
    modal.classList.remove('active');
}

export function keyboardModal({event, modal, form, storageAct, key}) {
    if (event.key === "Escape") {
        if (form) {
            form.reset();
            hideModal(modal);

        }
    }
    if (event.key === "Enter") {
        hideModal(modal);
    }
}
function delayRender(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
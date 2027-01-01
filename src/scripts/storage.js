
import { refs } from "./refs.js";

export default class LocalStorage {
   
    constructor() {
        this.currentList = +localStorage.getItem('currentList') || 0;
        this.currentItem = +localStorage.getItem('currentItem') || 0;
        this.target = JSON.parse(localStorage.getItem('target')) || {};
        this.theme = localStorage.getItem('theme') || 0;
        this.time = localStorage.getItem('time') || 0;
        
    }


    setSlides(slide, key) {
        localStorage.setItem(key, slide);
    }
    getSlides(key) {
        return localStorage.getItem(key) || 0;
    }

    getTheme() {
        return localStorage.getItem('theme');
    }
    setTheme() {
        if (refs.themeToggler.checked) {
            this.theme = 1;
        } else {
            this.theme = 0;
        }
        localStorage.setItem('theme', this.theme);
    }
    setTime(timer) {
        localStorage.setItem('time', timer);
    }
    getTime() {
        return localStorage.getItem('time');
    }
    setRecsSlide(slide) {
        localStorage.setItem('recsSlide', slide)
    }
    getRecsSlide(){
        return localStorage.getItem('recsSlide')
    }
    setCurrentRecsSlide(slide) {
        localStorage.setItem('currentRecsSlide', slide)
    }
    getCurrentRecsSlide(){
        return localStorage.getItem('currentRecsSlide')
    }
}
export const storage = new LocalStorage();


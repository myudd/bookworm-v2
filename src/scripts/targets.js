import { storage } from "./storage.js";
import { refs } from "./refs.js";
import { getTargetRemote, setTargetRemote } from "./user-info.js";
import { updInfoAnalytics } from "./analytic.js";
import { makeUnactive } from "./helpers.js";

export const date = new Date();

const yearNum = date.getFullYear();
refs.currentYear.innerHTML = yearNum;

refs.targetForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const target = +refs.targetCount.value.trim();
        const speed = +refs.speedCount.value.trim();
        if (target > 0 && speed > 0) {
            
            if (target > 2000 || speed > 1000) {
                alert('Схоже, Ваша ціль нереальна');
            } else {
                setTargetRemote(target, speed);
                refs.targets.classList.toggle('active');
                refs.targetForm.reset();
                updInfoAnalytics();
            }
            
        } else {
            alert('Введіть кількість');
        }
        
})

refs.targets.addEventListener('click', async (event) => {
    
    if (event.target.closest('.add-book-close') || event.target === event.currentTarget) {
        const target = await getTargetRemote();

        if (target.target) {
            makeUnactive(refs.targets);
        } else {
            alert('Упс! Схоже Ви не вказали ціль')
        }
    } 
    
})

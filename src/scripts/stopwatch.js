import { isStrike, readedOrNot, renderFullAnalytics, renderReadingStats, rythmOfReading } from "./analytic.js";
import { refs } from "./refs.js";
import { makeActive, makeUnactive } from "./helpers.js";
import { storage } from "./storage.js";
import { date } from "./targets.js";
import { addReadingTimeRemote } from "./user-info.js";




let timer = null;
let milliseconds = 0;
let seconds = 0;
let minutes = 0;
let hours = 0;
let displayedSeconds = 0;
let displayedMinutes = 0;
let displayedHours = 0;
let clicked = false;

export const stopwatch = () => {
  ++milliseconds;
  increaseMilliseconds();
  increaseSeconds();
  increaseHours();
  if (seconds < 10) {
    displayedSeconds = "0" + seconds.toString();
  } else {
    displayedSeconds = seconds;
  }
  if (minutes < 10) {
    displayedMinutes = "0" + minutes.toString();
  } else {
    displayedMinutes = minutes;
  }
  if (hours < 10) {
    displayedHours = "0" + hours.toString();
  } else {
    displayedHours = hours;
  }

  refs.displayTime.innerHTML =
    displayedHours +
    ":" +
    displayedMinutes +
    ":" +
    displayedSeconds;
  if (refs.timeContinue.classList.contains('active')) {
      refs.timeContinue.textContent = 
        displayedHours +
      ":" +
      displayedMinutes +
      ":" +
      displayedSeconds;
  }
}
let readingTime = 0;

const increaseMilliseconds = () => {
  if (milliseconds / 100 == 1) {
    milliseconds -= 100;
    ++seconds;
  }
}

const increaseSeconds = () => {
  if (seconds / 60 == 1) {
    seconds -= 60;
    minutes += 1;
  }
}

const increaseHours = () => {
  if (minutes / 60 == 1) {
    minutes -= 60;
    hours += 1;
  }
}

const start = () => {
  if (clicked == false) {
    timer = window.setInterval(stopwatch, 10);
    clicked = true;
  }
}

const stop = () => {
  
  readingTime = hours ? ((hours * 60 + minutes) * 60 + seconds) : minutes && !hours ? (minutes * 60 + seconds) : seconds;
  
  if (clicked == true) {
    if (clicked == true) {
      window.clearInterval(timer);
      clicked = false;
    }
    return readingTime;
  }
}
  const stopManual = () => {
    readingTime = (+refs.hoursField.value * 60 +
      +refs.minutesField.value) * 60;
    
    if (clicked == true) {
      window.clearInterval(timer);
      clicked = false;
    }
    return readingTime;
  }
  const reset = () => {
    seconds = 0;
    minutes = 0;
    hours = 0;
    refs.displayTime.innerHTML = "00:00:00";
    window.clearInterval(timer);
    clicked = false;
}
  

const today = new Date().getDay();


refs.stopwatchForm.weakday.value = today;
for (let i = 0; i <= 6; i++){
  if (i > today) {
    refs.stopwatchForm.elements.weakday[i].setAttribute('disabled', true)
  }
}



const stopwatcherEvents = async (event) => {
    
    if (event.type === "click") {
      
      if (!event.target.closest('.container')) {
        makeUnactive(refs.stopwatcher)
        reset()
      }
      
      if (event.target.closest('#start')) {
        makeUnactive(refs.resetBtn);
        if (!refs.startBtn.classList.contains('active')) {
          makeActive(refs.startBtn);
          makeUnactive(refs.stopBtn);
          start();
        } else {
          makeActive(refs.stopBtn);
          makeUnactive(refs.startBtn);
          stop();
        }
        
      } else if (event.target.closest('#stop')) {
        
        
        makeUnactive(refs.resetBtn);

        if (!refs.stopBtn.classList.contains('active')) {
          stop();
          makeActive(refs.stopBtn);
          makeUnactive(refs.startBtn);
        } else {
          makeActive(refs.startBtn);
          makeUnactive(refs.stopBtn);
          start();
        }

      } else if (event.target.closest('#reset')) {
        reset();
        makeUnactive(refs.startBtn);
        makeUnactive(refs.stopBtn);
        makeActive(refs.resetBtn);


      } else if (event.target.closest('.minimize-timer')) {
        makeUnactive(refs.stopwatcher);
        makeActive(refs.timeContinue);
      } else if (event.target.closest('.add-book-close')) {
        if (confirm('Ви впевнені, що хочете зупинити таймер?')) {
          stop();
          makeUnactive(refs.stopwatcher);
          makeUnactive(refs.timeContinue);
        }

      }
      else if (!event.target.closest('.container')) {
        makeUnactive(refs.stopwatcher);
        reset();
    }
    } else if (event.type === "change") {
      if (refs.manualTime.checked) {
        refs.hoursField.removeAttribute('disabled');
        refs.minutesField.removeAttribute('disabled');
      } else if (!document.querySelector('#manual-time').checked) {
        refs.hoursField.setAttribute('disabled', true);
        refs.minutesField.setAttribute('disabled', true);
      }
    } else if (event.type === "submit") {
      event.preventDefault();
      
      
      const day = refs.stopwatchForm.weakday.value;

      if (refs.minutesField.value || refs.hoursField.value) {
        stopManual();

      } else {
        stop();
      }
      
      await addReadingTimeRemote(readingTime, day);
      await renderFullAnalytics();
      refs.stopwatchForm.reset();
      makeUnactive(refs.stopwatcher);
      makeUnactive(refs.timeContinue);
    }
  }
  refs.stopwatchForm.addEventListener('submit', (event) => {
    stopwatcherEvents(event);
  })
  refs.stopwatchForm.addEventListener('change', (event) => {
    stopwatcherEvents(event);
  })
  refs.stopwatcher.addEventListener('click', (event) => {
    stopwatcherEvents(event);
  })

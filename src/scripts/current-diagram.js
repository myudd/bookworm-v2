import Chart from 'chart.js/auto'
import { storage } from './storage';
import { date } from './targets';


export const categories = storage.books.reduce((acc, book) => {
    const category = book.category[0];
    acc[category] = (acc[category] || 0) + 1;
    return acc;
}, {})
const labels = Object.keys(categories);
const values = Object.values(categories); 

const months = storage.books.reduce((acc, book) => {
  let monthDone = book.done ? book.dates : 1;

  if (monthDone !== 1) { 
    monthDone = monthDone.split(",")[1].split("-")[1];   
  }
    acc[monthDone] = (acc[monthDone] || 0) + 1;
    return acc;
}, {})


const labelsByMonths = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'];
const valuesByMonths = Object.values(months); 


export async function genres() {
      
  new Chart(
      document.getElementById('acquisitions-genres'),
    {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Книги за жанрами',
            data: values,
          },
        ]
      },
      options: {
        indexAxis: 'y',
        fill: false,
        backgroundColor: [
          '#D2653B',
          '#2D6A50',
          '#101914',
          '#22314A',
          '#4A6C8C',
          '#7A2E3E',
          '#D9962B'
        ],
        borderColor: [
          '#D2653B',
          '#2D6A50',
          '#101914',
          '#22314A',
          '#4A6C8C',
          '#7A2E3E',
          '#D9962B'
        ],
        borderWidth: 1,
        barPercentage: 1,
        maxBarThickness: 10,
        minBarLength: 5,
        skipNull: true,
        legend: {
          title: {
            display: false,
          }
        },
        x: {
          grid: {
            display: false,
          },
          min: 0,
          ticks: {
            stepSize: 1,
          },
          lineWidth: 0,
          labels: {
            enabled: true
          },
        },
        y: {
          title: {
            text: ''
          },
          grid: {
            display: false,
          },
          gridLineWidth: 0,
          lineWidth: 0,
        },
        legend: {
          enabled: false,
        },
      },
        theme: {
          labels: {
            style: {
              fontFamily: "Nunito",
              fontSize: "12px",
            }
          },
          title: {
            style: {
              fontFamily: "Nunito"
            }
          }
        }
      },
  );
}
genres();

const valuesArr = [];
const getBooksbyMonths = () => {
  let currentMonth = 0;
  for (let i = 1; i <= 12; i++){
    let currentVal = 0;
    if (months[i]) {
      currentMonth = months[i+1];
      currentVal = months[i];
      for (const month in months[i]) {
        const currentVal = month;        
      }      
    }
    valuesArr.push(currentVal);
    
  }
}
getBooksbyMonths();
const currentMonth = new Date().getMonth();

async function readedByMonths() {
  new Chart(
      document.getElementById('acquisitions-month'),
    {
      type: 'bar',
      data: {
        labels: labelsByMonths,
        datasets: [
          {
            label: 'Прочитано за місяцями',
            spanGaps: true,
            data: valuesArr,
            minBarLength: 4,
            height: 200,
            backgroundColor: valuesArr.map((value, i) => {
                if (value === 0) return '#ece5d5';
                if (i === currentMonth) return '#B44A24';
                return '#2D6A50';
            }), 
          }
        ]
      },
      options: {
        indexAxis: 'x',
        fill: true,
        borderColor: [
          '#cfc6b0',
        ],
        borderWidth: 1,
        borderRadius: 8,
        barPercentage: 5,
        maxBarThickness: 30,
        maintainAspectRatio: false,
        x: {
          grid: {
            display: false,
          },
        },
        y: {
          grid: {
            display: false,
          },
          beginAtZero: true,
          min: 0,
          ticks: {
            stepSize: 1,
          }
        },
        plugins: {
          legend: {
            display: false,
          }
        }
      },
    }
  );
}
readedByMonths()
import Chart from 'chart.js/auto'
import { storage } from './storage';
import { date } from './targets';
import { fetchBooksRemote } from './get-books-from-api';
import { refs } from './refs';



 

export async function updateChartMonths() {
  const books = await fetchBooksRemote();
  const valuesByMonths = Object.values(months); 
}
const genresCount = (books) => {
  const categories = books.reduce((acc, book) => {
    const category = book.category;
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {})
  const labels = Object.keys(categories);
  const values = Object.values(categories); 
  return {
        labels: Object.keys(categories),
        values: Object.values(categories),
    };
}
const valuesArr = [];
const getBooksbyMonths = (books) => {
  const months = books.reduce((acc, book) => {
    let parts,
    endDate;
    
    if (book.dates) {
      parts = book.dates.split(',');
      endDate = (parts[1] ?? parts[0])?.trim();
      if (!endDate) return acc;
      const month = endDate.split('-')[1];
      acc[month] = (acc[month] || 0) + 1;

    }
    
    return acc;
  }, {});
  
  let currentMonth = new Date().getMonth();

 const valuesArr = [];
    for (let i = 1; i <= 12; i++) {
        const key = String(i).padStart(2, '0');
        valuesArr.push(months[key] || 0);
    }      
  return valuesArr;
}
const labelsByMonths = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'];

let genresChart = null;
let readedByMonthsChart = null;

export async function initAnalyticsCharts(books) {
  const oldGenres = Chart.getChart('acquisitions-genres');
  if (oldGenres) oldGenres.destroy();

  const oldMonths = Chart.getChart('acquisitions-month');
  if (oldMonths) oldMonths.destroy();

  
  const { labels, values } = genresCount(books);
  const valuesByMonths = getBooksbyMonths(books);

  const currentMonth = new Date().getMonth();

  genresChart = new Chart (document.getElementById('acquisitions-genres'), {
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
  });

  readedByMonthsChart = new Chart(document.getElementById('acquisitions-month'), {
    type: 'bar',
    data: {
      labels: labelsByMonths,
      datasets: [{
        label: 'Прочитано за місяцями',
        data: valuesByMonths,
        backgroundColor: valuesByMonths.map((value, i) => {
          if (value === 0) return '#ece5d5';
          if (i === currentMonth) return '#B44A24';
          return '#2D6A50';
        }),
      }],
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
  })
}

export async function updateAnalyticsCharts() {
    if (!genresChart || !readedByMonthsChart) return;

    const books = await fetchBooksRemote();
    const { labels, values } = genresCount(books);
    const valuesByMonths = getBooksbyMonths(books);
    const currentMonth = new Date().getMonth();

    genresChart.data.labels = labels;
    genresChart.data.datasets[0].data = values;
    genresChart.update();

    readedByMonthsChart.data.datasets[0].data = valuesByMonths;
    readedByMonthsChart.data.datasets[0].backgroundColor = valuesByMonths.map((value, i) => {
        if (value === 0) return '#ece5d5';
        if (i === currentMonth) return '#B44A24';
        return '#2D6A50';
    });
    readedByMonthsChart.update();
}
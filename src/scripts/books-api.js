import axios from 'axios';

const myApiKey = "AIzaSyCT6ezwqvlDlaa5lbd3glF9AwbcUr-m0Ls";
export const limit = 20;
export const protocolChange = (url) => {
    return url ? url.replace(/^http:\/\//, 'https://') : url;
}
const sources = [
  {
    name: 'api1',
    url: `https://www.googleapis.com/books/v1/volumes?q=`,
    validate: (data) => data && Array.isArray(data.items) && data.items.length > 0,
    map: (data) => data.items,
  },
  {
    name: 'api2',
    url: `https://openlibrary.org/search.json?q=`,
    validate: (data) => data && Array.isArray(data.results) && data.results.length > 0,
    map: (data) => data.results,
  },
];

export const booksAPI = async (searchTerms) => {
    // let searchData = [];
    // let APInum = 0;
    try {
        const { data } = await axios.get('https://www.googleapis.com/books/v1/volumes', {
            params: {
                q: searchTerms,
                maxResults: limit,
                key: myApiKey,
            },
            timeout: 10000,
        });
        if (data?.items?.length > 0) {
            
            return {
                source: 'google',
                books: data.items.map(({ volumeInfo }) => ({
                title: volumeInfo.title,
                category: volumeInfo.categories ?? [],
                publisher: volumeInfo.publisher ?? "Невідомий видавець",
                authors: volumeInfo.authors ?? "Невідомий автор",
                year: volumeInfo.publishedDate?.slice(0, 4),
                cover: protocolChange(volumeInfo.imageLinks?.thumbnail) ?? "",
                pages: volumeInfo.pageCount ?? 0,
                })),
            };
        }
    } catch (error) {
        console.error('Основний API недоступний:', error.message);
    }
    try {
        const { data } = await axios.get('https://openlibrary.org/search.json', {
        params: {
            q: searchTerms,
                limit,
                lang: 'uk',
        },
        timeout: 10000,
        });
        if (data?.docs?.length > 0) {            
        return {
            source: 'openlibrary',
            books: data.docs.map((doc) => ({
            title: doc.title,
            authors: doc.author_name,
            category: doc.category ?? [],
            year: doc.year,
            publisher: doc.publisher ?? "Невідомий видавець",
            pages: doc.pages ?? 0,
            cover: doc.cover_i
                ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
                : "",
            })), 
        };
    }
    } catch (error) {
        console.error('Додатковий API недоступний:', error.message);
    }
    
    return { source: null, books: [] };  
    
}

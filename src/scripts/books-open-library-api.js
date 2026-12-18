import { getSearchLimit } from "./get-books-from-api";

const limit = await getSearchLimit();
export const openLibraryApi = (searchTerms, ifID) => {
    let query = searchTerms;
    const formQueryIfID = () => {
        if (ifID) {
            if (searchTerms.endsWith('W')) {
                query = `key:/works/${searchTerms}`
            } else if (searchTerms.endsWith('M')) {
                query = `key:/books/${searchTerms}`;
            }
            return query;
        }
    }
    formQueryIfID();
    return {
        sourceName: 'openLibrary',
        source: 'https://openlibrary.org/search.json',
            params: {
            q: query,
                sort: 'trending',
                limit: limit,
            }
        }
}
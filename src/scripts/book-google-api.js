
import { getSearchLimit } from "./get-books-from-api";

const limit = await getSearchLimit();

const myApiKey = "AIzaSyAc0GicgzzpuouuAtIYrEtEW9t8fVYaC_k";
export const googleBooksApi = (searchTerms) => {
    return {
        sourceName: 'google',
        source: 'https://www.googleapis.com/books/v1/volumes',
        params: {
            q: searchTerms,
            maxResults: limit,
            key: myApiKey,
        }
    }
}
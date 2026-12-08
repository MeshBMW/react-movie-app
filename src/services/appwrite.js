import { Client, Databases, TablesDB, Account, Query, ID, Permission, Role } from 'appwrite';

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;
const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT

const client = new Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export const tablesDB = new TablesDB(client);
export { ID, Permission, Role, Query };

export const updateSearchCount = async (searchTerm, movie, mediaType) => {
  console.log(`updateSearchCount:`, searchTerm, movie);
  try {
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
        Query.equal('searchTerm', searchTerm),
    ])
    if(result.documents.length > 0) {
      const doc = result.documents[0];
      await databases.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
        count: doc.count + 1,
        media_type: mediaType ?? movie.media_type ?? "movie",
      })
    } else {
      await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        searchTerm,
        movie_id: movie.id,
        poster_url: `https://image.tmdb.org/t/p/w500/${movie.poster_path}`,
        count: 1,
        media_type: mediaType ?? movie.media_type ?? "movie",
      })
    }
  } catch (error) {
    console.error('-[Appwrite]-Error updating search count:', error);
  }
}

export const getTrendingMovies = async () => {
  try {
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
        Query.limit(10),
        Query.orderDesc("count")
    ])
    return result.documents;
  } catch (error) {
    console.error('-[Appwrite]-Error fetching trending movies:', error);
  }
}

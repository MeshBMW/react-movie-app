import { ID, Permission, Query, Role, tablesDB } from "./appwrite.js";

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const TABLE_ID = import.meta.env.VITE_APPWRITE_WATCHLIST_TABLE_ID;
const PAGE_SIZE = 100;

function assertWatchlistConfigured() {
  if (!DATABASE_ID || !TABLE_ID) {
    throw new Error("Appwrite watchlist table is not configured.");
  }
}

export async function listWatchlistRows(userId) {
  assertWatchlistConfigured();

  const rows = [];
  let offset = 0;

  while (true) {
    const result = await tablesDB.listRows({
      databaseId: DATABASE_ID,
      tableId: TABLE_ID,
      queries: [
        Query.equal("user_id", userId),
        Query.limit(PAGE_SIZE),
        Query.offset(offset),
      ],
      total: false,
      ttl: 0,
    });

    rows.push(...result.rows);
    if (result.rows.length < PAGE_SIZE) break;
    offset += result.rows.length;
  }

  return rows;
}

export async function createWatchlistRow(userId, media, mediaType) {
  assertWatchlistConfigured();

  const type = mediaType ?? media.media_type ?? (media.title ? "movie" : "tv");
  const title = media.title ?? media.name;
  if (!Number.isInteger(media.id) || !title || !["movie", "tv"].includes(type)) {
    throw new Error("This title is missing information required for the watchlist.");
  }

  const data = {
    user_id: userId,
    media_id: media.id,
    media_type: type,
    title,
  };
  const posterPath = media.poster_path;
  const backdropPath = media.backdrop_path;
  const releaseDate = media.release_date ?? media.first_air_date;

  if (typeof posterPath === "string") data.poster_path = posterPath;
  if (typeof backdropPath === "string") data.backdrop_path = backdropPath;
  if (typeof media.vote_average === "number" && Number.isFinite(media.vote_average)) {
    data.vote_average = media.vote_average;
  }
  if (typeof releaseDate === "string") data.release_date = releaseDate.slice(0, 10);

  return tablesDB.createRow({
    databaseId: DATABASE_ID,
    tableId: TABLE_ID,
    rowId: ID.unique(),
    data,
    permissions: [
      Permission.read(Role.user(userId)),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
}

export async function deleteWatchlistRow(rowId) {
  assertWatchlistConfigured();
  return tablesDB.deleteRow({
    databaseId: DATABASE_ID,
    tableId: TABLE_ID,
    rowId,
  });
}

export function watchlistRowToMedia(row) {
  const isTv = row.media_type === "tv";

  return {
    id: row.media_id,
    media_type: row.media_type,
    title: isTv ? undefined : row.title,
    name: isTv ? row.title : undefined,
    poster_path: row.poster_path || null,
    backdrop_path: row.backdrop_path || null,
    vote_average: row.vote_average ?? 0,
    release_date: isTv ? undefined : row.release_date,
    first_air_date: isTv ? row.release_date : undefined,
    $id: row.$id,
  };
}

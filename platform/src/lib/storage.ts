import path from "node:path";
/** Where rendered campaign files are kept. Back this folder up; it is not in the database. */
export const storageDir = () => path.resolve(process.env.STORAGE_DIR ?? "storage");

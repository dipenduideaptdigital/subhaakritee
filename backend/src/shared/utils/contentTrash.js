import { AppError } from "../errors/AppError.js";

export const originalTrashValue = (value) => value.replace(/__deleted__\d+$/, "");

export const rethrowTrashConflict = (error) => {
  if (error.code === "P2002") {
    throw new AppError("The original URL is already in use. Free that URL before restoring.", 409);
  }
  if (error.code === "P2025" || error.code === "P2034") {
    throw new AppError("The item changed in another request. Refresh and try again.", 409);
  }
  throw error;
};
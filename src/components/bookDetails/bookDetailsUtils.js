import { resolveMediaUrl } from "../../utils/mediaUrl.js";

const FALLBACK_COVER = "/assets/images/books/placeholder.svg";

export function getBookCoverSrc(image) {
  if (!image || typeof image !== "string") return FALLBACK_COVER;
  if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("data:")) return image;
  if (image.startsWith("/uploads/")) return resolveMediaUrl(image);
  return image;
}

export function formatUploadDate(createdAt) {
  if (!createdAt) return "—";
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(createdAt));
  } catch {
    return "—";
  }
}

export function ownerIdFromBook(book) {
  const o = book?.owner;
  if (o && typeof o === "object" && o._id) return String(o._id);
  if (o) return String(o);
  return "";
}

export function isOwnListing(book, currentUserId) {
  if (!currentUserId) return false;
  const oid = ownerIdFromBook(book);
  return Boolean(oid && String(currentUserId) === oid);
}

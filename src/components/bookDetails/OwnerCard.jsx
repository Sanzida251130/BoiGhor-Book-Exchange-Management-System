import { useState } from "react";
import { resolveMediaUrl } from "../../utils/mediaUrl.js";

function avatarSrc(owner) {
  const pic = owner?.profilePicture;
  if (!pic || typeof pic !== "string") return "";
  if (pic.startsWith("http://") || pic.startsWith("https://")) return pic;
  if (pic.startsWith("/uploads/")) return resolveMediaUrl(pic);
  return pic;
}

export default function OwnerCard({ owner }) {
  if (!owner || typeof owner !== "object") {
    return (
      <div className="book-details__owner book-details__reveal">
        <h2 className="book-details__section-title">Owner</h2>
        <p className="book-details__owner-fallback">Owner information unavailable.</p>
      </div>
    );
  }

  const name = owner.name?.trim() || "Member";
  const initial = name.charAt(0).toUpperCase();
  const src = avatarSrc(owner);
  const [avatarFailed, setAvatarFailed] = useState(!src);

  return (
    <div className="book-details__owner book-details__reveal">
      <h2 className="book-details__section-title">Listed by</h2>
      <div className="book-details__owner-card">
        <div className="book-details__owner-avatar-wrap">
          {!avatarFailed && src ? (
            <img
              className="book-details__owner-avatar"
              src={src}
              alt=""
              width="64"
              height="64"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span className="book-details__owner-initial" aria-hidden="true">
              {initial}
            </span>
          )}
        </div>
        <div className="book-details__owner-text">
          <p className="book-details__owner-name">{name}</p>
          {owner.institution ? <p className="book-details__owner-line">{owner.institution}</p> : null}
          {owner.area ? <p className="book-details__owner-line book-details__owner-area">{owner.area}</p> : null}
        </div>
      </div>
    </div>
  );
}

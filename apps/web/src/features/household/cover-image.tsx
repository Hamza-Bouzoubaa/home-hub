import { PlaceholderScene } from "./placeholder-scene";

/** Fills its positioned parent with the household's cover photo, or the drawn house without one. */
export function CoverImage({ coverImage }: { coverImage: string | null }) {
  if (!coverImage) return <PlaceholderScene className="absolute inset-0 size-full" />;
  return (
    <img
      // The file name changes with every upload, so the query string skips any cached old photo.
      src={`/api/household/cover?v=${coverImage}`}
      alt=""
      className="absolute inset-0 size-full object-cover dark:brightness-[.82]"
    />
  );
}

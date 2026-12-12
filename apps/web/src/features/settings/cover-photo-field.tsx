import { errorMessage } from "../../lib/error-message";
import { CoverImage } from "../household/cover-image";
import { useRemoveCover, useUploadCover } from "../household/use-household";

const glassButton =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/40 bg-stone-900/40 px-3 text-sm font-medium text-white backdrop-blur hover:bg-stone-900/55";

/** Preview of the Home cover, with upload, replace and remove. */
export function CoverPhotoField({ coverImage }: { coverImage: string | null }) {
  const upload = useUploadCover();
  const remove = useRemoveCover();
  const failed = upload.error ?? remove.error;

  return (
    <div className="pb-3">
      <div className="relative h-40 overflow-hidden rounded-xl bg-stone-200 md:h-44 dark:bg-stone-800">
        <CoverImage coverImage={coverImage} />
        <div className="absolute top-2.5 right-2.5 flex gap-2">
          <label className={glassButton}>
            📷 {upload.isPending ? "Uploading…" : coverImage ? "Replace" : "Upload photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={upload.isPending}
              onChange={(event) => {
                const file = event.target.files?.[0];
                // Only the latest action's error is relevant.
                remove.reset();
                if (file) upload.mutate(file);
                // Lets the same file be picked again after an error.
                event.target.value = "";
              }}
              className="sr-only"
            />
          </label>
          {coverImage && (
            <button
              type="button"
              onClick={() => {
                upload.reset();
                remove.mutate();
              }}
              disabled={remove.isPending}
              className={glassButton}
            >
              Remove
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-xs text-stone-500">JPEG, PNG or WebP, up to 10 MB.</p>
      {failed && (
        <p className="mt-1 text-sm text-rose-600 dark:text-rose-400">{errorMessage(failed)}</p>
      )}
    </div>
  );
}

import { cn } from "@/lib/utils";

/** The "la" monogram. Fills follow `currentColor`. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-8", className)}
      fill="currentColor"
      aria-hidden
    >
      <g transform="translate(2.781 26.458) scale(0.03155 -0.03155)">
        <path d="M66 0V715H208V0Z" />
        <g transform="translate(236 0)">
          <path d="M189 -14Q123 -14 81.0 24.5Q39 63 39 136Q39 193 68.0 226.0Q97 259 153.5 276.5Q210 294 290 306Q338 313 360.5 322.0Q383 331 383 361Q383 389 363.0 409.0Q343 429 300 429Q257 429 223.5 406.5Q190 384 179 338L52 377Q76 458 141.0 498.5Q206 539 303 539Q417 539 471.0 482.5Q525 426 525 306V216Q525 108 536 0H409Q405 25 401.5 57.0Q398 89 396 123H378Q357 66 308.5 26.0Q260 -14 189 -14ZM250 90Q288 90 327.0 116.0Q366 142 386 191L385 257Q355 244 319.5 238.0Q284 232 251.5 225.5Q219 219 198.5 204.0Q178 189 178 157Q178 126 198.0 108.0Q218 90 250 90Z" />
        </g>
      </g>
    </svg>
  );
}

import Link from "next/link";
import { Sprite } from "./pixel-art";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="f* with bureaucracy, home">
      <span
        aria-hidden
        className="card-pixel relative grid size-10 place-items-center bg-rot font-pixel text-2xl font-bold leading-none text-paper transition-transform group-hover:-rotate-6"
      >
        f
        <span className="absolute -right-2.5 -top-2.5">
          <Sprite name="star" size={2} />
        </span>
      </span>
      <span className="whitespace-nowrap font-pixel text-base font-semibold leading-none tracking-tight sm:text-lg">
        with bureaucracy
      </span>
    </Link>
  );
}

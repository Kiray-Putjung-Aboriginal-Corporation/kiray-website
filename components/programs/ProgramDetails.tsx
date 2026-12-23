import Image from "next/image";
import {urlForImage} from "@/sanity/lib/image";
import type {Program} from "@/sanity/types/program";

function isWebAddress(value: string) {
  try {
    const {protocol} = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

export function ProgramDetails({program}: {program: Program}) {
  const images = (program.images ?? []).filter((image) => image.asset?._ref && image.alt?.trim());
  const links = (program.links ?? []).filter((link) => link.label?.trim() && isWebAddress(link.url));

  return (
    <div className="min-w-0 break-words text-pretty leading-7 text-textSecondary">
      {program.description.split(/\r?\n\s*\n/).map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line [&+p]:mt-4">{paragraph}</p>
      ))}
      {images.length > 0 && (
        <div className={`mt-5 grid gap-4 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {images.map((image) => (
            <div key={image._key} className="relative aspect-[16/10] overflow-hidden rounded-2xl">
              <Image
                src={urlForImage(image).width(1280).url()}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>
      )}
      {links.length > 0 && (
        <ul className="mt-6 space-y-3">
          {links.map((link) => (
            <li key={link._key}>
              <a
                href={link.url}
                className="font-semibold text-primary-button underline underline-offset-4 hover:text-primary-button-hover focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

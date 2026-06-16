"use client";

import { useState } from "react";
import Image from "next/image";

export function ImageGallery({
  images,
  fallbackEmoji,
}: {
  images: { id: string; url: string }[];
  fallbackEmoji: string;
}) {
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="mx-5 mb-4 flex h-56 items-center justify-center rounded-3xl bg-flesh-soft/30 text-7xl shadow-inner">
        {fallbackEmoji}
      </div>
    );
  }

  return (
    <div className="mx-5 mb-4">
      <div className="relative h-56 overflow-hidden rounded-3xl bg-flesh-soft/30 shadow-inner">
        <Image
          src={images[index].url}
          alt="상품 사진"
          fill
          sizes="(max-width: 640px) 100vw, 512px"
          className="object-cover"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white"
              aria-label="이전 사진"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % images.length)}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white"
              aria-label="다음 사진"
            >
              ›
            </button>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
              {images.map((image, i) => (
                <span
                  key={image.id}
                  className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-white" : "bg-white/50"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

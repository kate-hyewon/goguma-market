"use client";

import { useState } from "react";
import Image from "next/image";

export type ExistingImage = { id: string; url: string };

const MAX_IMAGES = 5;

export function ImagePicker({
  existingImages = [],
}: {
  existingImages?: ExistingImage[];
}) {
  const [keptImages, setKeptImages] = useState(existingImages);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const totalCount = keptImages.length + newFiles.length;

  function handleRemoveExisting(image: ExistingImage) {
    setKeptImages((prev) => prev.filter((img) => img.id !== image.id));
    setRemovedIds((prev) => [...prev, image.id]);
  }

  function handleAddFiles(fileList: FileList | null) {
    if (!fileList) return;
    const picked = Array.from(fileList).slice(0, MAX_IMAGES - totalCount);
    setNewFiles((prev) => [...prev, ...picked]);
  }

  function handleRemoveNewFile(index: number) {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-soil">
        사진 <span className="font-normal text-soil-soft">(최대 {MAX_IMAGES}장, 첫 사진이 대표 사진이에요)</span>
      </span>

      <div className="flex flex-wrap gap-3">
        {/* 기존 사진 (수정 화면에서만) */}
        {keptImages.map((image, index) => (
          <div
            key={image.id}
            className="relative h-24 w-24 overflow-hidden rounded-xl border border-flesh-soft bg-flesh-soft/20"
          >
            <Image src={image.url} alt="등록된 사진" fill sizes="96px" className="object-cover" />
            {index === 0 && (
              <span className="absolute left-1 top-1 rounded-full bg-goguma px-1.5 py-0.5 text-[10px] font-semibold text-cream">
                대표
              </span>
            )}
            <button
              type="button"
              onClick={() => handleRemoveExisting(image)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
              aria-label="사진 삭제"
            >
              ✕
            </button>
          </div>
        ))}

        {/* 새로 추가한 사진 미리보기 */}
        {newFiles.map((file, index) => (
          <NewImagePreview key={index} file={file} onRemove={() => handleRemoveNewFile(index)} />
        ))}

        {/* 사진 추가 버튼 */}
        {totalCount < MAX_IMAGES && (
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-flesh-soft bg-white/60 text-soil-soft transition hover:bg-flesh-soft/20">
            <span className="text-2xl">＋</span>
            <span className="text-xs">사진 추가</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleAddFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>

      {/* 삭제된 기존 사진 id, 실제 새 파일은 서버 액션으로 전달 */}
      {removedIds.map((id) => (
        <input key={id} type="hidden" name="deleteImageIds" value={id} />
      ))}
      <HiddenFileInputs files={newFiles} />
    </div>
  );
}

function NewImagePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [url] = useState(() => URL.createObjectURL(file));

  return (
    <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-flesh-soft bg-flesh-soft/20">
      <Image src={url} alt="추가할 사진" fill sizes="96px" className="object-cover" />
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
        aria-label="사진 삭제"
      >
        ✕
      </button>
    </div>
  );
}

// 같은 name="images" 의 file input 여러 개를 만들어서, 폼 제출 시 formData.getAll("images")로 모든 새 파일이 전달되게 한다.
function HiddenFileInputs({ files }: { files: File[] }) {
  return (
    <div className="hidden">
      {files.map((file, index) => (
        <SingleFileInput key={index} file={file} />
      ))}
    </div>
  );
}

function SingleFileInput({ file }: { file: File }) {
  return (
    <input
      type="file"
      name="images"
      ref={(el) => {
        if (!el) return;
        const dt = new DataTransfer();
        dt.items.add(file);
        el.files = dt.files;
      }}
    />
  );
}

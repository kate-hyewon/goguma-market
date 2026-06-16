import Image from "next/image";

export function Avatar({
  url,
  nickname,
  size = 36,
}: {
  url?: string | null;
  nickname: string;
  size?: number;
}) {
  if (url) {
    return (
      <Image
        src={url}
        alt={nickname}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      className="flex flex-shrink-0 items-center justify-center rounded-full bg-flesh-soft/60"
    >
      🧑‍🌾
    </div>
  );
}

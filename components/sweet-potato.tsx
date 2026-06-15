// 🍠 고구마 마스코트 (인라인 SVG)
export function SweetPotato({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {/* 잎사귀 */}
      <path
        d="M78 26c10-12 24-12 30-6-2 12-14 20-26 18"
        fill="var(--color-leaf)"
      />
      <path
        d="M70 24c2-12 12-20 22-20-2 12-8 22-18 26"
        fill="var(--color-leaf-soft)"
      />
      {/* 고구마 몸통 */}
      <path
        d="M40 40c18-14 44-8 52 12 8 20-6 46-30 54-22 7-46-4-52-26-5-20 12-28 30-40z"
        fill="var(--color-goguma)"
      />
      {/* 속살 하이라이트 */}
      <path
        d="M52 58c12-8 26-4 30 8 4 12-4 26-18 30-12 3-24-3-27-14-3-12 5-18 15-24z"
        fill="var(--color-flesh)"
        opacity="0.55"
      />
      {/* 껍질 점무늬 */}
      <circle cx="58" cy="58" r="2.2" fill="var(--color-goguma-deep)" />
      <circle cx="74" cy="70" r="2" fill="var(--color-goguma-deep)" />
      <circle cx="62" cy="82" r="1.8" fill="var(--color-goguma-deep)" />
      {/* 눈 */}
      <circle cx="60" cy="74" r="3.2" fill="#3d2a1e" />
      <circle cx="82" cy="74" r="3.2" fill="#3d2a1e" />
      <circle cx="61" cy="73" r="1" fill="#fff" />
      <circle cx="83" cy="73" r="1" fill="#fff" />
      {/* 볼터치 */}
      <circle cx="52" cy="82" r="3" fill="#ff8fae" opacity="0.6" />
      <circle cx="90" cy="82" r="3" fill="#ff8fae" opacity="0.6" />
      {/* 입 */}
      <path d="M68 82c2 3 6 3 8 0" stroke="#3d2a1e" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

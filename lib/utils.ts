export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const min = Math.floor(diff / 60000);
  const hour = Math.floor(diff / 3600000);
  const day = Math.floor(diff / 86400000);
  if (day >= 1) return `${day}일 전`;
  if (hour >= 1) return `${hour}시간 전`;
  if (min >= 1) return `${min}분 전`;
  return "방금 전";
}

export function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

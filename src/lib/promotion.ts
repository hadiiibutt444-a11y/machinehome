export type PromotionCountdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getPromotionCountdown(deadlinePakistanTime: string, now = Date.now()): PromotionCountdown | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(deadlinePakistanTime)) return null;

  const deadline = Date.parse(`${deadlinePakistanTime}:00+05:00`);
  if (!Number.isFinite(deadline) || deadline <= now) return null;

  let secondsRemaining = Math.floor((deadline - now) / 1000);
  const days = Math.floor(secondsRemaining / 86_400);
  secondsRemaining %= 86_400;
  const hours = Math.floor(secondsRemaining / 3_600);
  secondsRemaining %= 3_600;
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;

  return { days, hours, minutes, seconds };
}
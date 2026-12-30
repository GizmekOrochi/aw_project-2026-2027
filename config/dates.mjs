// Le bot et le site basculent de jour à la même heure.
const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' });
export function today() {
  return calendar.format(new Date());
}

import { DateTime } from 'luxon';

const APP_TIMEZONE = process.env.TZ || 'Asia/Taipei';

export function nowTz() {
  return DateTime.now().setZone(APP_TIMEZONE);
}

export function workDateString(dateTime = nowTz()) {
  return dateTime.toFormat('yyyy-LL-dd');
}

export function monthString(dateTime = nowTz()) {
  return dateTime.toFormat('yyyy-LL');
}

export function parseIso(value) {
  return DateTime.fromISO(value, { zone: APP_TIMEZONE });
}

export { APP_TIMEZONE };

import { ReverseCalendarTask } from '../types/beekeeping';

/**
 * Inserts a beekeeping reverse-calculation task or queen-rearing milestone into Google Calendar.
 */
export async function addEventToGoogleCalendar(accessToken: string, task: ReverseCalendarTask): Promise<string> {
  const event = {
    summary: `[양봉] ${task.title}`,
    description: `${task.description}\n\n📌 농진청 표준 근거: ${task.rdaReference}\n중요도: ${task.importance}\n카테고리: ${task.category}`,
    start: {
      date: task.targetDate, // All-day event
    },
    end: {
      date: task.targetDate,
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'popup', minutes: 24 * 60 }, // 1 day before
        { method: 'popup', minutes: 9 * 60 }, // 9 AM day of
      ],
    },
  };

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Google Calendar 이벤트 추가 실패: ${err.error?.message || res.statusText}`);
  }

  const data = await res.json();
  return data.id;
}

/**
 * Batch synchronizes all active reverse-calculation tasks to the user's primary Google Calendar.
 */
export async function syncAllTasksToCalendar(accessToken: string, tasks: ReverseCalendarTask[]): Promise<number> {
  let count = 0;
  for (const task of tasks) {
    try {
      await addEventToGoogleCalendar(accessToken, task);
      count++;
    } catch (e) {
      console.warn(`Failed to sync task: ${task.title}`, e);
    }
  }
  return count;
}

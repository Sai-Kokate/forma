export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function scheduleReminder(title: string, body: string, delayMs: number): number {
  const id = window.setTimeout(() => {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/icons/icon-192.png' })
    }
  }, delayMs)
  return id
}

export function cancelReminder(id: number) {
  window.clearTimeout(id)
}

// Schedule daily workout reminder (call once on app load if enabled)
export function scheduleDailyReminder(hour: number, minute: number): number {
  const now = new Date()
  const target = new Date()
  target.setHours(hour, minute, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  const delay = target.getTime() - now.getTime()
  return scheduleReminder('Time to train! 💪', 'Your gym session is waiting.', delay)
}

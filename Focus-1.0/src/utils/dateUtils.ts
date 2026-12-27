export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'Good morning';
  } else if (hour >= 12 && hour < 17) {
    return 'Good afternoon';
  } else if (hour >= 17 && hour < 22) {
    return 'Good evening';
  } else {
    return 'Good night';
  }
}

export function formatDueDateDisplay(dueDate?: string, dueTime?: string): {
  label: string;
  status: 'today' | 'tomorrow' | 'upcoming' | 'overdue' | 'none';
} {
  if (!dueDate) return { label: '', status: 'none' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dueDate.split('-').map(Number);
  const targetDate = new Date(year, month - 1, day);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const timeString = dueTime ? `, ${formatTime12Hour(dueTime)}` : '';

  if (diffDays < 0) {
    return {
      label: `Overdue (${Math.abs(diffDays)}d ago${timeString})`,
      status: 'overdue',
    };
  } else if (diffDays === 0) {
    return {
      label: `Due Today${timeString ? ' • ' + formatTime12Hour(dueTime!) : ''}`,
      status: 'today',
    };
  } else if (diffDays === 1) {
    return {
      label: `Tomorrow${timeString ? ', ' + formatTime12Hour(dueTime!) : ''}`,
      status: 'tomorrow',
    };
  } else if (diffDays < 7) {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return {
      label: `${dayNames[targetDate.getDay()]}${timeString ? ', ' + formatTime12Hour(dueTime!) : ''}`,
      status: 'upcoming',
    };
  } else {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return {
      label: `${monthNames[targetDate.getMonth()]} ${targetDate.getDate()}${timeString ? ', ' + formatTime12Hour(dueTime!) : ''}`,
      status: 'upcoming',
    };
  }
}

export function formatTime12Hour(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // 0 becomes 12
  return `${h}:${m} ${ampm}`;
}

export function formatSecondsToTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

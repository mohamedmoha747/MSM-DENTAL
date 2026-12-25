export const doctorAvailability = {
  sameer: {
    branches: ['Adirampattinam', 'Pattukkottai'],
    schedule: [
      {
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
        branches: ['Pattukkottai'],
        intervals: [{ start: '09:30', end: '13:00' }],
      },
      {
        days: ['Friday', 'Sunday'],
        branches: ['Adirampattinam'],
        intervals: [{ start: '09:30', end: '13:00' }],
      },
      {
        days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        branches: ['Adirampattinam'],
        intervals: [{ start: '17:00', end: '20:15' }],
      },
    ],
  },
  fahmitha: {
    branches: ['Adirampattinam'],
    schedule: [
      {
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        branches: ['Adirampattinam'],
        intervals: [{ start: '10:00', end: '13:00' }],
      },
    ],
  },
};

const getWeekDayName = (date) => date.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Kolkata' });

const generateTimeSlots = (interval, intervalMinutes = 20) => {
  if (!interval) return [];

  const [startHours, startMins] = interval.start.split(':').map(Number);
  const [endHours, endMins] = interval.end.split(':').map(Number);
  const start = startHours * 60 + startMins;
  const end = endHours * 60 + endMins;
  const slots = [];

  for (let minutes = start; minutes < end; minutes += intervalMinutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    slots.push(`${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`);
  }

  return slots;
};

export function slotsFor(doctor, branch, date) {
  const docConfig = doctorAvailability[doctor];
  if (!docConfig) return [];

  const weekday = getWeekDayName(date);
  return docConfig.schedule
    .filter((entry) => entry.branches.includes(branch) && entry.days.includes(weekday))
    .flatMap((entry) => entry.intervals || [])
    .flatMap((interval) => generateTimeSlots(interval, 20))
    .filter((slot) => slot !== '12:50');
}

import mongoose from 'mongoose';
import { connectDB } from './db';
import Appointment from './models/Appointment';
import { doctorAvailability, slotsFor } from './availability';
import { sendAppointmentConfirmation, sendWhatsAppNotification } from './email';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const dayRange = (dateValue) => {
  const selectedDate = new Date(dateValue);
  if (Number.isNaN(selectedDate.getTime())) return null;
  const start = new Date(selectedDate);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCHours(23, 59, 59, 999);
  return { start, end, selectedDate: start };
};

export async function listAppointments(query) {
  await connectDB();
  const page = Math.max(parseInt(query.page || '1', 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit || '10', 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const filter = {};

  if (query.search) {
    const search = escapeRegex(String(query.search));
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  if (query.status && query.status !== 'All') filter.status = query.status;
  if (query.branch && query.branch !== 'All') filter.branch = query.branch;

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) filter.date.$gte = new Date(query.startDate);
    if (query.endDate) {
      const end = new Date(query.endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  const total = await Appointment.countDocuments(filter);
  const appointments = await Appointment.find(filter).sort({ date: -1 }).skip(skip).limit(limit);

  return {
    appointments,
    pagination: {
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      limit,
    },
  };
}

export async function getDashboardStats() {
  await connectDB();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [totalAppointments, todayAppointments, pendingAppointments, completedAppointments] = await Promise.all([
    Appointment.countDocuments(),
    Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
    Appointment.countDocuments({ status: 'Pending' }),
    Appointment.countDocuments({ status: 'Completed' }),
  ]);

  return { totalAppointments, todayAppointments, pendingAppointments, completedAppointments };
}

export async function createAppointment(body) {
  await connectDB();
  const { name, phone, email, branch, doctor, date, time, message, notes } = body || {};
  const appointmentMessage = message || notes || '';

  if (!name || !phone || !email || !branch || !doctor || !date || !time) {
    return { status: 400, body: { message: 'All required fields must be provided' } };
  }
  if (!['Pattukkottai', 'Adirampattinam'].includes(branch)) {
    return { status: 400, body: { message: 'Invalid branch selected' } };
  }
  if (!['sameer', 'fahmitha'].includes(doctor)) {
    return { status: 400, body: { message: 'Invalid doctor selected' } };
  }

  const range = dayRange(date);
  if (!range) {
    return { status: 400, body: { message: 'Invalid date selected' } };
  }

  const existingAppointment = await Appointment.findOne({
    date: { $gte: range.start, $lte: range.end },
    time,
    doctor,
    branch,
    status: { $in: ['Pending', 'Confirmed'] },
  });

  if (existingAppointment) {
    return { status: 409, body: { message: 'This time slot is already booked. Please choose another time.' } };
  }

  const savedAppointment = await Appointment.create({
    name,
    phone,
    email,
    branch,
    doctor,
    date: range.start,
    time,
    message: appointmentMessage,
    status: 'Pending',
    notes: notes || '',
  });

  await sendAppointmentConfirmation(savedAppointment);
  await sendWhatsAppNotification(savedAppointment);

  return {
    status: 201,
    body: {
      appointment: savedAppointment,
      message: 'Appointment created. Email and WhatsApp notification are queued.',
    },
  };
}

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

export async function updateAppointmentStatus(id, status) {
  await connectDB();
  if (!['Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(status)) {
    return { status: 400, body: { message: 'Invalid status' } };
  }
  if (!validId(id)) return { status: 404, body: { message: 'Appointment not found' } };

  const appointment = await Appointment.findByIdAndUpdate(id, { status, updatedAt: Date.now() }, { new: true });
  if (!appointment) return { status: 404, body: { message: 'Appointment not found' } };
  return { status: 200, body: appointment };
}

export async function updateAppointmentNotes(id, notes) {
  await connectDB();
  if (!validId(id)) return { status: 404, body: { message: 'Appointment not found' } };

  const appointment = await Appointment.findByIdAndUpdate(id, { notes, updatedAt: Date.now() }, { new: true });
  if (!appointment) return { status: 404, body: { message: 'Appointment not found' } };
  return { status: 200, body: appointment };
}

export async function deleteAppointment(id) {
  await connectDB();
  if (!validId(id)) return { status: 404, body: { message: 'Appointment not found' } };

  const appointment = await Appointment.findByIdAndDelete(id);
  if (!appointment) return { status: 404, body: { message: 'Appointment not found' } };
  return { status: 200, body: { message: 'Appointment deleted successfully' } };
}

export async function getAvailableSlots({ date, branch, doctor }) {
  await connectDB();

  if (!date || !branch || !doctor) {
    return { status: 400, body: { message: 'Date, branch, and doctor are required' } };
  }
  if (!doctorAvailability[doctor]) {
    return { status: 400, body: { message: 'Invalid doctor selected' } };
  }
  if (!doctorAvailability[doctor].branches.includes(branch)) {
    return { status: 400, body: { message: 'Invalid branch for selected doctor' } };
  }

  const range = dayRange(date);
  if (!range) return { status: 400, body: { message: 'Invalid date selected' } };

  const allSlots = slotsFor(doctor, branch, range.start);
  if (!allSlots.length) {
    return {
      status: 200,
      body: {
        date,
        branch,
        doctor,
        slots: [],
        bookedSlots: [],
        message: 'Doctor not available on this date for the selected branch',
      },
    };
  }

  const bookedAppointments = await Appointment.find({
    date: { $gte: range.start, $lte: range.end },
    branch,
    doctor,
    status: { $ne: 'Cancelled' },
  }).select('time');

  const bookedSlots = bookedAppointments.map((item) => item.time);
  const slots = allSlots.filter((slot) => !bookedSlots.includes(slot));

  return { status: 200, body: { date, branch, doctor, slots, bookedSlots } };
}

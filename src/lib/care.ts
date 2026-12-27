import { supabase } from './supabase';
import type { Med } from '../screens/MedicationScreens';
import type { Booking } from '../screens/ScheduleScreen';
import type { Task } from '../screens/MoreScreens';

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export async function loadCare() {
  const [meds, doses, appointments, tasks] = await Promise.all([
    supabase.from('medications').select('id, data').order('id'),
    supabase.from('dose_logs').select('medication_id').eq('day', today()),
    supabase.from('appointments').select('id, data').order('id', { ascending: false }),
    supabase.from('tasks').select('id, data').order('id'),
  ]);
  const error = meds.error ?? doses.error ?? appointments.error ?? tasks.error;
  if (error) throw new Error(error.message);
  return {
    meds: meds.data!.map((r) => ({ ...r.data, id: r.id, taken: doses.data!.some((d) => d.medication_id === r.id) }) as Med),
    // Dates are stored as text, so turn them back into dates
    bookings: appointments.data!.map((r) => ({
      ...r.data, id: r.id, details: { ...r.data.details, date: new Date(r.data.details.date) },
    }) as Booking),
    tasks: tasks.data!.map((r) => ({ ...r.data, id: r.id }) as Task),
  };
}

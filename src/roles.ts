export const roles = ['Admin', 'Family', 'Primary caregiver', 'Caregiver', 'Care recipient'] as const;
export type Role = (typeof roles)[number];
export const invitable: Role[] = ['Family', 'Primary caregiver', 'Caregiver'];

// Screens each role cannot open. This is for the demo only: the real app must enforce it in the database.
const blocked: Record<Role, string[]> = {
  Admin: [],
  Family: ['addMember', 'addMed'],
  'Primary caregiver': ['addMember', 'addMed', 'appointment', 'review'],
  Caregiver: ['addMember', 'addMed', 'appointment', 'review', 'location', 'reports', 'visit', 'uploadDocument'],
  'Care recipient': [],
};
export const canOpen = (role: Role, screen: string) =>
  role === 'Care recipient' ? ['careHome', 'sosChoice'].includes(screen) : !blocked[role].includes(screen);

export const canEditAppointments = (role: Role) => role === 'Admin' || role === 'Family';
export const canMarkTaken = (role: Role) => role !== 'Family';

export const summary: Record<string, { can: string[]; cannot: string[] }> = {
  Family: {
    can: ['See the daily recap and medication', 'Add and edit appointments and tasks', 'View reports and location'],
    cannot: ['Change medication', 'Invite or remove members'],
  },
  'Primary caregiver': {
    can: ['Mark medication as taken', 'View appointments and complete tasks', 'Add notes, view reports and location'],
    cannot: ['Change medication or appointments', 'Invite or remove members'],
  },
  Caregiver: {
    can: ['Mark medication as taken', 'View appointments and complete tasks', 'Add notes and chat with the circle'],
    cannot: ['Change medication or appointments', 'View reports or location', 'Invite or remove members'],
  },
};

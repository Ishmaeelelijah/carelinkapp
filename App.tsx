import { useEffect, useState } from 'react';
import { Alert, BackHandler, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import VerifyScreen from './src/screens/VerifyScreen';
import AllSetScreen from './src/screens/AllSetScreen';
import SetupScreen from './src/screens/SetupScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AddMemberScreen from './src/screens/AddMemberScreen';
import HomeScreen from './src/screens/HomeScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import AddUpdateScreen from './src/screens/AddUpdateScreen';
import UploadScreen from './src/screens/UploadScreen';
import AppointmentScreen, { Appointment, emptyAppointment } from './src/screens/AppointmentScreen';
import ReviewScreen from './src/screens/ReviewScreen';
import ScheduleScreen, { Booking, sampleBookings } from './src/screens/ScheduleScreen';
import LocationScreen from './src/screens/LocationScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import ReminderScreen from './src/screens/ReminderScreen';
import { NavBar } from './src/components/Kit';
import { AddMedication, Med, Medications, sampleMeds } from './src/screens/MedicationScreens';
import { AddNote, AddTask, Forgot, Recap, Reports, VisitSummary } from './src/screens/CareScreens';
import {
  CareHome, Chat, ChatList, EmergencyAlert, InviteCode, InviteJoin, NewPassword,
  ResetCode, Settings, SosChoice, SosHold, Task, Tasks, sampleTasks,
} from './src/screens/MoreScreens';
import { EditProfile, MemberDetails, People, Profile, Who, samplePeople } from './src/screens/ProfileScreens';
import { LanguageProvider } from './src/i18n';
import { Role, canEditAppointments, canMarkTaken, canOpen, roles } from './src/roles';
import EventAddedScreen from './src/screens/EventAddedScreen';
import MembersScreen, { Member, sampleMembers } from './src/screens/MembersScreen';

type Route = 'onboarding' | 'login' | 'signup' | 'verify' | 'allSet' | 'setup' | 'profile' | 'addMember' | 'members' | 'home' | 'notifications' | 'addUpdate' | 'uploadDocument' | 'uploadImage' | 'appointment' | 'review' | 'eventAdded' | 'schedule' | 'details' | 'location' | 'calendar' | 'reminder' | 'medications' | 'addMed' | 'addNote' | 'addTask' | 'reports' | 'visit' | 'recap' | 'profileTab' | 'forgot' | 'careHome' | 'sosChoice' | 'sosHold' | 'alert' | 'inviteCode' | 'inviteJoin' | 'chatList' | 'chat' | 'settings' | 'editProfile' | 'tasks' | 'resetCode' | 'newPass' | 'member';

const notBuilt = (what: string) => Alert.alert(`${what} is not built yet`);

export default function App() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const [history, setHistory] = useState<Route[]>(['onboarding']);
  const [members, setMembers] = useState<Member[]>(sampleMembers);
  const [appointment, setAppointment] = useState<Appointment>(emptyAppointment);
  const [bookings, setBookings] = useState<Booking[]>(sampleBookings);
  const [viewing, setViewing] = useState<Booking>(sampleBookings[0]);
  const [editingId, setEditingId] = useState<number>();
  const [meds, setMeds] = useState<Med[]>(sampleMeds);
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [people, setPeople] = useState<People>(samplePeople);
  const [editing, setEditing] = useState<Who>('me');
  const [memberIndex, setMemberIndex] = useState(-1);
  // One entry per unread notification
  const [unread, setUnread] = useState(['Alex Collins', 'Leslie Collins']);
  const screen = history[history.length - 1];
  // The signed-in person's role. Demo only until there are real accounts.
  const [role, setRole] = useState<Role>('Admin');
  const denied = () => Alert.alert('Not available', `The ${role} role cannot do this.`);
  const go = (route: Route) => (canOpen(role, route) ? setHistory((h) => [...h, route]) : denied());
  const asEditor = (action: () => void) => (canEditAppointments(role) ? action() : denied());
  const viewAs = (next: Role) => {
    setRole(next);
    setHistory([next === 'Care recipient' ? 'careHome' : 'home']);
  };
  const chooseRole = () => {
    const next = roles[(roles.indexOf(role) + 1) % roles.length];
    viewAs(next);
  };
  const back = () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));

  // Clears the history so Back doesn't return to sign up
  const goHome = () => setHistory(['home']);
  const addMember = (member: Member) => {
    setMembers((list) => [...list, member]);
    // Return to the team list if we came from it, otherwise move on to it
    setHistory((h) =>
      h[h.length - 2] === 'members' || h[h.length - 2] === 'profileTab' ? h.slice(0, -1) : [...h.slice(0, -1), 'members'],
    );
  };

  // Android back button goes to the previous screen
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (history.length === 1) return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [history.length]);

  // Screens that show the navbar, and which tab is lit on each
  const tabFor: Partial<Record<Route, string>> = {
    home: 'Home', medications: 'Home', recap: 'Home', reports: 'Home', visit: 'Home',
    schedule: 'Calendar', calendar: 'Calendar', profileTab: 'Profile', member: 'Profile', chatList: 'Chat', tasks: 'Home',
  };
  const tab = tabFor[screen];
  const selectTab = (name: string) => {
    if (name === 'Home') goHome();
    else if (name === 'Calendar') setHistory(['home', 'calendar']);
    else if (name === 'Profile') setHistory(['home', 'profileTab']);
    else setHistory(['home', 'chatList']);
  };

  if (!loaded && !error) return null;

  return (
    <LanguageProvider>
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
      {screen === 'onboarding' && (
        <OnboardingScreen onGetStarted={() => go('signup')} onLogIn={() => go('login')} />
      )}
      {screen === 'login' && <LoginScreen onAction={(what) =>
          what === 'Sign in' ? goHome() : what === 'Password reset' ? go('forgot') : notBuilt(what)
        } onSignUp={() => go('signup')} />}
      {screen === 'signup' && (
        <SignUpScreen
          onAction={(what) => (what === 'Account creation' ? go('verify') : notBuilt(what))}
          onLogIn={() => go('login')}
        />
      )}
      {screen === 'verify' && <VerifyScreen onVerified={() => go('allSet')} />}
      {screen === 'allSet' && <AllSetScreen onContinue={() => go('setup')} />}
      {screen === 'setup' && (
        <SetupScreen
          onBack={back}
          onContinue={(option) => {
            if (option === 2) return viewAs('Care recipient');
            setRole('Admin');
            setHistory((h) => [...h, option === 0 ? 'profile' : 'inviteCode']);
          }}
        />
      )}
      {screen === 'profile' && <ProfileScreen onBack={back} onContinue={() => go('addMember')} />}
      {screen === 'addMember' && <AddMemberScreen onBack={back} onSave={addMember} />}
      {screen === 'members' && (
        <MembersScreen
          members={members}
          onBack={back}
          onAdd={() => go('addMember')}
          onContinue={goHome}
        />
      )}
      {screen === 'home' && <HomeScreen
          unread={unread.length}
          onNotifications={() => go('notifications')}
          onAction={(what) => {
            if (what === 'Location') go('location');
            else if (what === 'Calendar' || what === 'All Recent Activity') go('calendar');
            else if (what === 'Medication' || what === 'All Medication') go('medications');
            else if (what === 'Reports') go('reports');
            else if (what === 'The recap') go('recap');
            else if (what === 'Care Chat') go('chatList');
            else if (what === 'Tasks') go('tasks');
            else if (what === 'Add') go('addUpdate');
            else if (what === 'Language choice') go('settings');
            else if (what === 'Consultation' || what === 'All Today’s Activities') go('schedule');
            else notBuilt(what);
          }}
        />}
      {screen === 'notifications' && <NotificationsScreen unread={unread} onRead={(name) => setUnread((l) => l.filter((n) => n !== name))} onBack={back} onAdd={() => go('addUpdate')} />}
      {screen === 'addUpdate' && <AddUpdateScreen
          onBack={back}
          onContinue={(what) => {
            if (what === 'Photo') go('uploadImage');
            else if (what === 'Document') go('uploadDocument');
            else if (what === 'Note') go('addNote');
            else if (what === 'Tasks') go('addTask');
            else if (what === 'Medication') go('addMed');
            else if (what === 'Appointment') {
              setAppointment(emptyAppointment);
              setEditingId(undefined);
              go('appointment');
            }
            else notBuilt(`Adding a ${what.toLowerCase()}`);
          }}
        />}
      {screen === 'uploadDocument' && <UploadScreen key="document" kind="document" onBack={back} onDone={goHome} />}
      {screen === 'uploadImage' && <UploadScreen key="image" kind="image" onBack={back} onDone={goHome} />}
      {screen === 'appointment' && <AppointmentScreen value={appointment} onChange={setAppointment} onBack={back} onNext={() => go('review')} />}
      {screen === 'review' && (
        <ReviewScreen
          title="REVIEW APPOINTMENT"
          appointment={appointment}
          onBack={back}
          secondary={{ label: 'Edit Appointment', onPress: back }}
          primary={{
            label: editingId ? 'Save Changes' : 'Add to Schedule',
            onPress: () => {
              if (editingId) {
                setBookings((list) => list.map((b) => (b.id === editingId ? { ...b, details: appointment } : b)));
                setEditingId(undefined);
                setHistory(['home', 'schedule']);
              } else {
                setBookings((list) => [{ id: Date.now(), status: 'Upcoming', details: appointment }, ...list]);
                setHistory(['home', 'eventAdded']);
              }
            },
          }}
        />
      )}
      {screen === 'details' && (
        <ReviewScreen
          title="APPOINTMENT DETAILS"
          appointment={viewing.details}
          reason={viewing.reason}
          onBack={back}
          secondary={
            viewing.status === 'Cancelled'
              ? undefined
              : {
                  label: 'Edit Event',
                  onPress: () => {
                    setAppointment(viewing.details);
                    setEditingId(viewing.id);
                    go('appointment');
                  },
                }
          }
          primary={{
            label: 'Delete Event',
            color: '#EF4444',
            onPress: () =>
              !canEditAppointments(role) ? denied() : Alert.alert('Delete this event?', 'This cannot be undone.', [
                { text: 'Keep it', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    setBookings((list) => list.filter((b) => b.id !== viewing.id));
                    back();
                  },
                },
              ]),
          }}
        />
      )}
      {screen === 'calendar' && (
        <CalendarScreen
          bookings={bookings}
          onBack={back}
          onView={(booking) => {
            setViewing(booking);
            go('details');
          }}
        />
      )}
      {screen === 'reminder' && <ReminderScreen onDone={back} />}
      {screen === 'location' && <LocationScreen onBack={back} />}
      {screen === 'schedule' && (
        <ScheduleScreen
          bookings={bookings}
          onBack={back}
          onView={(booking) => {
            setViewing(booking);
            go('details');
          }}
          onCancel={(id, reason) =>
            asEditor(() => setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: 'Cancelled', reason } : b))))
          }
          onRebook={(details) => {
            setAppointment({ ...details, date: undefined, time: '' });
            setEditingId(undefined);
            go('appointment');
          }}
          onSummary={() => go('visit')}
        />
      )}
      {screen === 'eventAdded' && (
        <EventAddedScreen
          type={appointment.type}
          onView={() => setHistory(['home', 'schedule'])}
          onAddAnother={() => {
            setAppointment(emptyAppointment);
            setEditingId(undefined);
            setHistory(['home', 'appointment']);
          }}
        />
      )}
      {screen === 'medications' && (
        <Medications meds={meds}
          onTaken={canMarkTaken(role) ? (i) => setMeds((l) => l.map((m, n) => (n === i ? { ...m, taken: true } : m))) : undefined} onBack={back} onAdd={() => go('addMed')} onRemind={() => go('reminder')} />
      )}
      {screen === 'addMed' && <AddMedication onBack={back} onSave={(med) => { setMeds((l) => [...l, med]); back(); }} />}
      {screen === 'addNote' && <AddNote onBack={back} />}
      {screen === 'addTask' && <AddTask onBack={back} onSave={(task) => { setTasks((l) => [...l, task]); back(); }} />}
      {screen === 'reports' && <Reports onBack={back} onVisit={() => go('visit')} />}
      {screen === 'visit' && <VisitSummary onBack={back} />}
      {screen === 'recap' && <Recap onBack={back} />}
      {screen === 'profileTab' && (
        <Profile people={people} members={members} onBack={back}
          onEdit={() => { setEditing('me'); go('editProfile'); }}
          onOpen={(i) => { setMemberIndex(i); go('member'); }}
          onAdd={() => go('addMember')} onSettings={() => go('settings')}
          onLogOut={() => setHistory(['onboarding'])} />
      )}
      {screen === 'member' && (
        <MemberDetails people={people} member={members[memberIndex]} onBack={back}
          onEdit={() => { setEditing('recipient'); go('editProfile'); }}
          onRemove={() => { if (role !== 'Admin') return denied(); back(); setMembers((l) => l.filter((_, i) => i !== memberIndex)); }} />
      )}
      {screen === 'forgot' && <Forgot onBack={back} onSent={() => go('resetCode')} />}
      {screen === 'careHome' && <CareHome onBack={back} onHelp={() => go('sosChoice')} />}
      {screen === 'sosChoice' && <SosChoice onBack={back} />}
      {screen === 'sosHold' && <SosHold onBack={back} onSent={() => go('alert')} />}
      {screen === 'alert' && <EmergencyAlert onBack={back} />}
      {screen === 'inviteCode' && <InviteCode onBack={back} onNext={() => go('inviteJoin')} />}
      {screen === 'inviteJoin' && <InviteJoin role={members[members.length - 1]?.role ?? 'Caregiver'} onBack={back}
        onAccept={() => viewAs((members[members.length - 1]?.role ?? 'Caregiver') as Role)} onDecline={() => setHistory(['onboarding'])} />}
      {screen === 'chatList' && <ChatList onBack={back} onOpen={() => go('chat')} />}
      {screen === 'chat' && <Chat onBack={back} />}
      {screen === 'settings' && <Settings onBack={back} />}
      {screen === 'editProfile' && (
        <EditProfile people={people} start={editing} onBack={back} onSave={(p) => { setPeople(p); back(); }} />
      )}
      {screen === 'tasks' && (
        <Tasks tasks={tasks} onBack={back} onAdd={() => go('addTask')}
          onToggle={(i) => setTasks((l) => l.map((t, n) => (n === i ? { ...t, done: !t.done } : t)))} />
      )}
      {screen === 'resetCode' && <ResetCode onBack={back} onNext={() => go('newPass')} />}
      {screen === 'newPass' && <NewPassword onBack={back} onDone={() => setHistory(['onboarding', 'login'])} />}
      </View>
      {/* Demo switcher: tap to preview the next role */}
      {!['onboarding', 'login', 'signup'].includes(screen) && (
        <Text onPress={chooseRole} accessibilityRole="button"
          style={{ textAlign: 'center', paddingVertical: 6, backgroundColor: '#FEEBCD', color: '#7C4A03', fontSize: 12 }}>
          Demo view: {role} · tap to switch
        </Text>
      )}
      {tab && <NavBar active={tab} onSelect={selectTab} />}
    </SafeAreaProvider>
    </LanguageProvider>
  );
}

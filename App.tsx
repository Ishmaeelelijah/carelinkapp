import { useEffect, useState } from 'react';
import { Alert, BackHandler, Share, View } from 'react-native';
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
  CareHome, EmergencyAlert, InviteCode, InviteJoin, NewPassword,
  ResetCode, Settings, SosChoice, SosHold, Task, Tasks, sampleTasks,
} from './src/screens/MoreScreens';
import { EditProfile, MemberDetails, People, Profile, Who, samplePeople } from './src/screens/ProfileScreens';
import { LanguageProvider } from './src/i18n';
import { Role, canEditAppointments, canMarkTaken, canOpen } from './src/roles';
import { supabase } from './src/lib/supabase';
import { Invite, createInvite, loadCircle, removeMember, useCode } from './src/lib/circle';
import { withStatus } from './src/lib/appointments';
import * as Notifications from 'expo-notifications';
import { syncReminders } from './src/lib/reminders';
import SosBanner from './src/components/SosBanner';
import { loadCare, today } from './src/lib/care';
import { loadPhoto, savePhoto } from './src/lib/photos';
import { PeopleProvider } from './src/people';
import { Chat, ChatList } from './src/screens/ChatScreen';
import EventAddedScreen from './src/screens/EventAddedScreen';
import MembersScreen, { Member, sampleMembers } from './src/screens/MembersScreen';

type Route = 'onboarding' | 'login' | 'signup' | 'verify' | 'allSet' | 'setup' | 'profile' | 'addMember' | 'members' | 'home' | 'notifications' | 'addUpdate' | 'uploadDocument' | 'uploadImage' | 'appointment' | 'review' | 'eventAdded' | 'schedule' | 'details' | 'location' | 'calendar' | 'reminder' | 'medications' | 'addMed' | 'addNote' | 'addTask' | 'reports' | 'visit' | 'recap' | 'profileTab' | 'forgot' | 'careHome' | 'sosChoice' | 'sosHold' | 'alert' | 'inviteCode' | 'inviteJoin' | 'chatList' | 'chat' | 'settings' | 'editProfile' | 'tasks' | 'resetCode' | 'newPass' | 'pair' | 'member';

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
  const back = () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));

  // Clears the history so Back doesn't return to sign up
  const goHome = () => setHistory(['home']);
  const [invite, setInvite] = useState<Invite & { code: string }>();
  const addMember = async (member: Member) => {
    try {
      const code = await createInvite(member.name, member.role);
      await Share.share({ message: `Join our CareLink circle as ${member.role}. Your invite code is ${code}. It expires in 7 days.` });
      await loadAccount();
    } catch (e) {
      return Alert.alert('Could not invite', (e as Error).message);
    }
    // Return to the team list if we came from it, otherwise move on to it
    setHistory((h) =>
      h[h.length - 2] === 'members' || h[h.length - 2] === 'profileTab' ? h.slice(0, -1) : [...h.slice(0, -1), 'members'],
    );
  };

  // Copy the signed-in person's details into the app
  const loadAccount = async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return false;
    const { data: profile } = await supabase.from('profiles').select('full_name, phone').eq('id', user.id).maybeSingle();
    let circle;
    try {
      circle = await loadCircle(user.id);
    } catch (e) {
      Alert.alert('Could not load your care circle', (e as Error).message);
      return false;
    }
    setRole(circle.role);
    setMembers(circle.members);
    // Start from a blank recipient so sample details never show on a real account
    const blank = Object.fromEntries(Object.keys(samplePeople.recipient).map((k) => [k, ''])) as People['recipient'];
    const [myPhoto, theirPhoto] = await Promise.all([loadPhoto(user.id, 'me'), loadPhoto(circle.ownerId ?? user.id, 'recipient')]);
    setPeople((p) => ({ recipient: { ...blank, ...circle.recipient, photo: theirPhoto }, me: { ...p.me, photo: myPhoto, 'Full name': profile?.full_name ?? '', Phone: profile?.phone ?? '', Email: user.email ?? '' } }));
    return true;
  };
  const saveRecipient = async (recipient: People['recipient']) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return;
    const { error } = await supabase.rpc('save_recipient', { details: { ...recipient, photo: '' } });
    if (error) return Alert.alert('Could not save their details', error.message);
    const problem = await savePhoto(data.session.user.id, 'recipient', recipient.photo);
    if (problem) Alert.alert('Could not save their photo', problem);
  };
  const signedIn = async () => {
    await loadAccount();
    setHistory(['home']);
  };
  const logOut = async () => {
    await supabase.auth.signOut();
    await Notifications.cancelAllScheduledNotificationsAsync();
    setMeds(sampleMeds);
    setBookings(sampleBookings);
    setTasks(sampleTasks);
    setPeople(samplePeople);
    setHistory(['onboarding']);
  };

  // Fetch the circle's shared care records (only when signed in)
  const refresh = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return;
    try {
      const care = await loadCare();
      setMeds(care.meds);
      setBookings(care.bookings);
      setTasks(care.tasks);
    } catch (e) { Alert.alert('Could not load care records', (e as Error).message); }
  };
  // Save a change, report any problem, then reload
  const save = async (change: () => PromiseLike<{ error: { message: string } | null }>) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return;
    const { error } = await change();
    if (error) Alert.alert('Could not save', error.message);
    await refresh();
  };
  // Pick up other members' changes whenever Home opens
  useEffect(() => { if (['home', 'careHome'].includes(history[history.length - 1])) refresh(); }, [history]);

  // Re-check the clock every minute so finished appointments move to Completed
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const current = withStatus(bookings, now);
  const complete = (id: number) =>
    asEditor(() => {
      setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: 'Completed' } : b)));
      const details = bookings.find((b) => b.id === id)?.details;
      save(() => supabase.from('appointments').update({ data: { status: 'Completed', details } }).eq('id', id));
    });

  // The medicine shown on the reminder screen
  const [remindId, setRemindId] = useState<number>();
  const remindMed = meds.find((m) => m.id === remindId) ?? meds.find((m) => !m.taken);
  // Keep the phone's daily reminders in step with the medication list
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session && canMarkTaken(role)) syncReminders(meds).catch(() => {});
      else Notifications.cancelAllScheduledNotificationsAsync();
    });
  }, [meds.map((m) => `${m.id}${m.time}${m.note}`).join(), role]);
  // Tapping a reminder opens it
  const tapped = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const id = tapped?.notification.request.content.data?.medId;
    if (typeof id !== 'number') return;
    setRemindId(id);
    setHistory(['home', 'reminder']);
  }, [tapped]);

  // Whether someone is signed in, and a paired phone opens straight on its own home
  const [online, setOnline] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => setOnline(!!session));
    supabase.auth.getSession().then(async ({ data: s }) => {
      if (s.session?.user.is_anonymous && (await loadAccount())) setHistory(['careHome']);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const pair = async (code: string) => {
    try {
      if (!(await supabase.auth.getSession()).data.session) {
        const { error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
      }
      const invite = await useCode(code, false);
      if (invite.role !== 'Care recipient') throw new Error('That is not a phone pairing code.');
      await useCode(code, true);
      await loadAccount();
      setHistory(['careHome']);
    } catch (e) { Alert.alert('Could not pair', (e as Error).message); }
  };
  const pairingCode = async () => {
    try {
      const code = await createInvite('Care recipient phone', 'Care recipient');
      Alert.alert('Pairing code', `On their phone tap "Set up the care recipient’s phone" and enter ${code}`);
    } catch (e) { Alert.alert('Could not make a code', (e as Error).message); }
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
    <PeopleProvider people={people}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
      {screen === 'onboarding' && (
        <OnboardingScreen onPair={() => go('pair')} onGetStarted={() => go('signup')} onLogIn={async () => {
          // Already signed in on this phone: go straight to Home
          if (await loadAccount()) setHistory(['home']);
          else go('login');
        }} />
      )}
      {screen === 'login' && <LoginScreen onSignedIn={signedIn} onAction={(what) =>
          what === 'Password reset' ? go('forgot') : notBuilt(what)
        } onSignUp={() => go('signup')} />}
      {screen === 'signup' && (
        <SignUpScreen onSignedUp={async () => { await loadAccount(); setRole('Admin'); setHistory(['allSet']); }}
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
      {screen === 'profile' && <ProfileScreen onBack={back} onContinue={(details) => {
        const recipient = { ...people.recipient, ...details };
        setPeople((p) => ({ ...p, recipient }));
        saveRecipient(recipient);
        go('addMember');
      }} />}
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
          onComplete={complete}
          meds={meds}
          bookings={current}
          tasks={tasks}
          name={people.me['Full name']}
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
            else if (what === 'My profile') { setEditing('me'); go('editProfile'); }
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
                const status = bookings.find((b) => b.id === editingId)?.status;
                save(() => supabase.from('appointments').update({ data: { status, details: appointment } }).eq('id', editingId));
                setEditingId(undefined);
                setHistory(['home', 'schedule']);
              } else {
                setBookings((list) => [{ id: Date.now(), status: 'Upcoming', details: appointment }, ...list]);
                save(() => supabase.from('appointments').insert({ data: { status: 'Upcoming', details: appointment } }));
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
                    save(() => supabase.from('appointments').delete().eq('id', viewing.id));
                    back();
                  },
                },
              ]),
          }}
        />
      )}
      {screen === 'calendar' && (
        <CalendarScreen
          tasks={tasks}
          meds={meds}
          bookings={current}
          onBack={back}
          onView={(booking) => {
            setViewing(booking);
            go('details');
          }}
        />
      )}
      {screen === 'reminder' && <ReminderScreen med={remindMed} onDone={back}
          onTake={() => {
            const id = remindMed?.id;
            if (!canMarkTaken(role) || id === undefined || remindMed?.taken) return;
            setMeds((l) => l.map((m) => (m.id === id ? { ...m, taken: true } : m)));
            save(() => supabase.from('dose_logs').insert({ medication_id: id, day: today() }));
          }} />}
      {screen === 'location' && <LocationScreen onBack={back} />}
      {screen === 'schedule' && (
        <ScheduleScreen
          bookings={current}
          onComplete={complete}
          onBack={back}
          onView={(booking) => {
            setViewing(booking);
            go('details');
          }}
          onCancel={(id, reason) =>
            asEditor(() => {
              setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: 'Cancelled', reason } : b)));
              const details = bookings.find((b) => b.id === id)?.details;
              save(() => supabase.from('appointments').update({ data: { status: 'Cancelled', reason, details } }).eq('id', id));
            })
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
          onTaken={canMarkTaken(role) ? (i) => {
            setMeds((l) => l.map((m, n) => (n === i ? { ...m, taken: true } : m)));
            save(() => supabase.from('dose_logs').insert({ medication_id: meds[i].id, day: today() }));
          } : undefined} onBack={back} onAdd={() => go('addMed')} onRemind={(med) => { setRemindId(med.id); go('reminder'); }} />
      )}
      {screen === 'addMed' && <AddMedication onBack={back} onSave={(med) => { setMeds((l) => [...l, med]); back(); save(() => supabase.from('medications').insert({ data: med })); }} />}
      {screen === 'addNote' && <AddNote onBack={back} onSave={(note) => { back(); save(() => supabase.from('notes').insert({ data: note })); }} />}
      {screen === 'addTask' && <AddTask onBack={back} onSave={(task) => { setTasks((l) => [...l, task]); back(); save(() => supabase.from('tasks').insert({ data: task })); }} />}
      {screen === 'reports' && <Reports onBack={back} onVisit={() => go('visit')} />}
      {screen === 'visit' && <VisitSummary onBack={back} />}
      {screen === 'recap' && <Recap onBack={back} />}
      {screen === 'profileTab' && (
        <Profile people={people} members={members} onBack={back}
          onEdit={() => { setEditing('me'); go('editProfile'); }}
          onOpen={(i) => { setMemberIndex(i); go('member'); }}
          onAdd={() => go('addMember')} onSettings={() => go('settings')}
          onLogOut={logOut} />
      )}
      {screen === 'member' && (
        <MemberDetails people={people} member={members[memberIndex]} onBack={back}
          onEdit={() => { setEditing('recipient'); go('editProfile'); }}
          onRemove={async () => {
            if (role !== 'Admin') return denied();
            try {
              await removeMember(members[memberIndex]);
              back();
              await loadAccount();
            } catch (e) { Alert.alert('Could not remove', (e as Error).message); }
          }} />
      )}
      {screen === 'forgot' && <Forgot onBack={back} onSent={() => go('resetCode')} />}
      {screen === 'careHome' && <CareHome onBack={back} med={meds.find((m) => !m.taken)}
        onTake={() => {
          const id = meds.find((m) => !m.taken)?.id;
          setMeds((l) => l.map((m) => (m.id === id ? { ...m, taken: true } : m)));
          if (id !== undefined) save(() => supabase.from('dose_logs').insert({ medication_id: id, day: today() }));
        }} onHelp={() => go('sosChoice')} />}
      {screen === 'sosChoice' && <SosChoice onBack={back} />}
      {screen === 'sosHold' && <SosHold onBack={back} onSent={() => go('alert')} />}
      {screen === 'alert' && <EmergencyAlert onBack={back} />}
      {screen === 'pair' && <InviteCode onBack={back} onNext={pair} />}
      {screen === 'inviteCode' && (
        <InviteCode onBack={back} onNext={async (code) => {
          try {
            setInvite({ ...(await useCode(code, false)), code });
            go('inviteJoin');
          } catch (e) { Alert.alert('Could not check the code', (e as Error).message); }
        }} />
      )}
      {screen === 'inviteJoin' && invite && (
        <InviteJoin info={invite} onBack={back} onDecline={back}
          onAccept={async () => {
            try {
              await useCode(invite.code, true);
              await loadAccount();
              setHistory(['home']);
            } catch (e) { Alert.alert('Could not join', (e as Error).message); }
          }} />
      )}
      {screen === 'chatList' && <ChatList onBack={back} onOpen={() => go('chat')} />}
      {screen === 'chat' && <Chat onBack={back} />}
      {screen === 'settings' && <Settings onBack={back} onPair={role === 'Admin' ? pairingCode : undefined} />}
      {screen === 'editProfile' && (
        <EditProfile people={people} start={editing} onBack={back} onSave={async (p) => {
          setPeople(p);
          back();
          saveRecipient(p.recipient);
          const { data } = await supabase.auth.getSession();
          if (!data.session) return;
          const problem = await savePhoto(data.session.user.id, 'me', p.me.photo);
          if (problem) Alert.alert('Could not save your photo', problem);
          const { error } = await supabase.from('profiles')
            .update({ full_name: p.me['Full name'], phone: p.me.Phone }).eq('id', data.session.user.id);
          if (error) Alert.alert('Could not save your profile', error.message);
        }} />
      )}
      {screen === 'tasks' && (
        <Tasks tasks={tasks} onBack={back} onAdd={() => go('addTask')}
          onToggle={(i) => {
            const { id, ...task } = tasks[i];
            setTasks((l) => l.map((t, n) => (n === i ? { ...t, done: !t.done } : t)));
            save(() => supabase.from('tasks').update({ data: { ...task, done: !task.done } }).eq('id', id!));
          }} />
      )}
      {screen === 'resetCode' && <ResetCode onBack={back} onNext={() => go('newPass')} />}
      {screen === 'newPass' && <NewPassword onBack={back} onDone={() => setHistory(['onboarding', 'login'])} />}
      </View>
      {tab && <NavBar active={tab} onSelect={selectTab} />}
      {online && <SosBanner role={role} />}
    </PeopleProvider>
    </SafeAreaProvider>
    </LanguageProvider>
  );
}

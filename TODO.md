# CareLink status

## Done
- Roles demo: role on invite, Your role screen, role-based access, view switcher
- Language choice (English, Afrikaans, isiZulu, isiXhosa) on main menus and buttons; unread count on the bell
- Screen titles: uppercase, 18px, bold
- Fuller editable profiles, care member details, Add Care Member button on Profile
- Navbar calendar button opens the Calendar screen
- Floating + button on Home; SOS removed from the family Home
- Care recipient home, both SOS options, emergency alert, invite flow, chat, settings, edit profile, tasks, password reset
- Medications + popup, add medication, note, task, reports, visit summary, recap, profile, forgot password
- Floating navbar (Home, Visits, Chat, Profile)
- Calendar and medicine reminder screens
- Location tracker map, edit and delete appointments, cancellation reason
- Schedule screen (upcoming, completed, cancelled), appointment details, cancel and re-book
- Time slot picker (icons change colour), review appointment, event added
- Add appointment with calendar and time slots; upload loading spinner
- Document upload, image upload and upload details popup (files over 25 MB are rejected)
- 45 screens, now including home, notifications and add update
- Sign in or the team screen > home > bell > notifications > + > add update
- Notification tabs filter; "Mark as read" works

## Still to do
- Enforce roles in the database; remove the demo switcher before release
- Translate remaining screen text and have native speakers check it
- Roles: decide where caregivers reach the hold-to-send SOS screen
- Install: `npx expo install @expo/vector-icons`
- PDF export
- Reports, recap and visit summary use sample data; notes and tasks are not stored
- Add photos for Diana and Mike
- Real reminder notifications (expo-notifications) and saving taken or skipped doses
- Reminder design says "after lunch" at 09:00 AM: fix in Figma
- Install: `npx expo install react-native-maps`
- Location is a fixed demo point: real tracking needs consent, the care recipient’s device and a backend
- Phone number for the call button; Google Maps key before an Android release
- Install: `npx expo install expo-document-picker`
- Uploads are lost when you leave the screen: add storage and a backend
- Note, medication and task forms
- Appointments reset when the app restarts and do not show on Home
- Visit Summary screen
- Fix the calendar in Figma: 7 days a week, correct dates
- Test the new screens on your phone (not yet run)
- Screens behind quick actions, View All, the recap, location, language and each update type
- "I have an invite" and "This is my device" paths
- Pick one spelling for the names (Leslie / Lesile / Alice, Alex Collins / Collions) in Figma
- Fix in Figma: "Consolation", "Tabel", "Family Vist"
- Improve contrast of the green live status on blue
- Real data, saving, backend and authentication

## Before launch
- SOS does NOT alert anyone yet: build push + SMS alerts, live location and delivery confirmation
- Accounts, database, real chat, saved phone numbers
- POPIA review, privacy policy, consent for tracking
- Testing with older users and caregivers

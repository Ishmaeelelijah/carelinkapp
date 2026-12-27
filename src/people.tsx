import { createContext, ReactNode, useContext } from 'react';
import { samplePeople, type People } from './screens/ProfileScreens';

const Context = createContext<People>(samplePeople);
export const PeopleProvider = ({ people, children }: { people: People; children: ReactNode }) => (
  <Context.Provider value={people}>{children}</Context.Provider>
);

/** Real names and photos of the signed-in person and the person receiving care. */
export function usePeople() {
  const { me, recipient } = useContext(Context);
  const name = recipient['Full name'] || 'Your loved one';
  const myName = me['Full name'] || 'You';
  return {
    name, first: recipient['Full name'] ? name.split(' ')[0] : 'your loved one',
    myName, myFirst: myName.split(' ')[0], recipient,
    photo: recipient.photo ? { uri: recipient.photo } : undefined,
    myPhoto: me.photo ? { uri: me.photo } : undefined,
  };
}

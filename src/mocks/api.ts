import { connections, events, me, people, personById } from "./data";

/**
 * Fake API over the mock data (spec section 10). Every call waits 200–400ms so
 * loading states are real. Signatures are shaped to be swapped for real calls.
 */
const delay = () => new Promise((r) => setTimeout(r, 200 + Math.random() * 200));

export async function getMe() {
  await delay();
  return me;
}
export async function getPeople() {
  await delay();
  return people;
}
export async function getPerson(id: string) {
  await delay();
  return personById(id) ?? null;
}
export async function getEvents() {
  await delay();
  return events;
}
export async function getEvent(slug: string) {
  await delay();
  return events.find((e) => e.slug === slug) ?? null;
}
export async function getConnections() {
  await delay();
  return connections;
}

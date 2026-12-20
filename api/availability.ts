import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAvailabilityRequest } from '../server/airbnbCalendar.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  await handleAvailabilityRequest(req, res, process.env.AIRBNB_ICAL_URL);
}

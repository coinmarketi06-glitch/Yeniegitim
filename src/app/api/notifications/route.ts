import { handleNotificationRequest } from '@/features/notifications/api/route-handler';

// POST /api/notifications
export async function POST(request: Request) {
  return handleNotificationRequest(request);
}

import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
} from '../services/notification';
import { NotificationType } from '../types/enums';
import { notificationEvents } from '../services/notificationEvents';

const router = Router();

/**
 * Server-Sent Events (SSE) endpoint for real-time notifications.
 * Replaces polling with event-driven server pushes.
 */
router.get('/stream', authenticate, (req, res) => {
  const user = req.user!;

  // Set SSE Headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  // Initial handshake comment
  res.write(`: connected as user ${user.id}\n\n`);

  // Event listener for real-time notifications sent to this user
  const onNotification = (notification: unknown) => {
    res.write(`data: ${JSON.stringify(notification)}\n\n`);
  };

  const eventKey = `notification:${user.id}`;
  notificationEvents.on(eventKey, onNotification);

  // Keep-alive heartbeat every 20 seconds to prevent proxy / browser timeout
  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    notificationEvents.off(eventKey, onNotification);
    res.end();
  });
});

router.get('/', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    const type = req.query.type as string | undefined;
    const unreadOnly = req.query.unreadOnly === 'true';
    const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
    const offset = req.query.offset != null ? Number(req.query.offset) : undefined;
    const result = await listNotifications(user.id, {
      type: type && Object.values(NotificationType).includes(type as NotificationType) ? (type as NotificationType) : undefined,
      unreadOnly,
      limit,
      offset,
    });
    const unread = await getUnreadCount(user.id);
    res.json({ success: true, data: { ...result, unreadCount: unread } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to list notifications';
    res.status(500).json({ success: false, message: msg });
  }
});

router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    const updated = await markAsRead(req.params.id, req.user!.id);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update';
    res.status(500).json({ success: false, message: msg });
  }
});

router.post('/read-all', authenticate, async (req, res) => {
  try {
    const count = await markAllAsRead(req.user!.id);
    res.json({ success: true, data: { marked: count } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to mark all read';
    res.status(500).json({ success: false, message: msg });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const ok = await deleteNotification(req.params.id, req.user!.id);
    if (!ok) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete';
    res.status(500).json({ success: false, message: msg });
  }
});

export const notificationRoutes = router;

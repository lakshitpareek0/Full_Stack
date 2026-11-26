import mongoose from 'mongoose';
import { Notification, INotification, NotificationType } from './notification.model.js';

export class NotificationService {
  public static async createNotification(data: {
    userId: string | mongoose.Types.ObjectId;
    type: NotificationType;
    title: string;
    message: string;
    relatedResourceId?: string | mongoose.Types.ObjectId;
  }): Promise<INotification> {
    return Notification.create({
      userId: new mongoose.Types.ObjectId(data.userId),
      type: data.type,
      title: data.title,
      message: data.message,
      ...(data.relatedResourceId && {
        relatedResourceId: new mongoose.Types.ObjectId(data.relatedResourceId),
      }),
    });
  }

  public static async getUserNotifications(userId: string): Promise<INotification[]> {
    return Notification.find({ userId: new mongoose.Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(50);
  }

  public static async markAsRead(notificationId: string, userId: string): Promise<INotification | null> {
    return Notification.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(notificationId),
        userId: new mongoose.Types.ObjectId(userId),
      },
      { readAt: new Date() },
      { new: true },
    );
  }

  public static async markAllAsRead(userId: string): Promise<void> {
    await Notification.updateMany(
      { userId: new mongoose.Types.ObjectId(userId), readAt: null },
      { readAt: new Date() },
    );
  }
}

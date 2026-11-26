import mongoose, { Document, Model, Schema } from 'mongoose';

export type NotificationType =
  | 'NEW_MESSAGE'
  | 'CLAIM_SUBMISSION'
  | 'CLAIM_APPROVED'
  | 'CLAIM_REJECTED'
  | 'LISTING_STATUS'
  | 'MODERATION';

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  relatedResourceId?: mongoose.Types.ObjectId;
  readAt?: Date;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    type: {
      type: String,
      enum: [
        'NEW_MESSAGE',
        'CLAIM_SUBMISSION',
        'CLAIM_APPROVED',
        'CLAIM_REJECTED',
        'LISTING_STATUS',
        'MODERATION',
      ],
      required: [true, 'Notification type is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    message: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    relatedResourceId: {
      type: Schema.Types.ObjectId,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

// Indexes
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, readAt: 1 });

export const Notification: Model<INotification> = mongoose.model<INotification>(
  'Notification',
  notificationSchema,
);

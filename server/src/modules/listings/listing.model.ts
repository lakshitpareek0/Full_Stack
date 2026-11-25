import mongoose, { Document, Model, Schema } from 'mongoose';

export type ListingType = 'SELL' | 'LOST' | 'FOUND' | 'FREE';
export type ListingCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';
export type ListingStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'RESERVED' | 'COMPLETED' | 'REJECTED';

export interface IListing extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  price: number;
  type: ListingType;
  categoryId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  images: string[];
  condition: ListingCondition;
  status: ListingStatus;
  location: string;
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
  {
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Listing description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      default: 0,
    },
    type: {
      type: String,
      enum: {
        values: ['SELL', 'LOST', 'FOUND', 'FREE'],
        message: '{VALUE} is not a valid listing type',
      },
      required: [true, 'Listing type is required'],
      default: 'SELL',
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (v: string[]) => v.length <= 10,
        message: 'Cannot upload more than 10 images per listing',
      },
    },
    condition: {
      type: String,
      enum: {
        values: ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'],
        message: '{VALUE} is not a valid condition',
      },
      default: 'GOOD',
    },
    status: {
      type: String,
      enum: {
        values: ['DRAFT', 'PENDING', 'ACTIVE', 'RESERVED', 'COMPLETED', 'REJECTED'],
        message: '{VALUE} is not a valid listing status',
      },
      default: 'ACTIVE',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
      default: 'Campus Campus Ground',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Indexes
listingSchema.index({ status: 1 });
listingSchema.index({ type: 1 });
listingSchema.index({ categoryId: 1 });
listingSchema.index({ ownerId: 1 });
listingSchema.index({ createdAt: -1 });
listingSchema.index({ status: 1, type: 1, categoryId: 1, createdAt: -1 });

// Full-text search index on title and description
listingSchema.index({ title: 'text', description: 'text' });

export const Listing: Model<IListing> = mongoose.model<IListing>('Listing', listingSchema);

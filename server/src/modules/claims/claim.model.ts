import mongoose, { Document, Model, Schema } from 'mongoose';

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface IClaim extends Document {
  _id: mongoose.Types.ObjectId;
  listingId: mongoose.Types.ObjectId;
  claimantId: mongoose.Types.ObjectId;
  description: string;
  evidence: string[];
  status: ClaimStatus;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  feedback?: string;
  createdAt: Date;
  updatedAt: Date;
}

const claimSchema = new Schema<IClaim>(
  {
    listingId: {
      type: Schema.Types.ObjectId,
      ref: 'Listing',
      required: [true, 'Listing reference is required'],
    },
    claimantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Claimant reference is required'],
    },
    description: {
      type: String,
      required: [true, 'Claim description and proof of ownership are required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    evidence: {
      type: [String],
      default: [],
      validate: {
        validator: (v: string[]) => v.length <= 10,
        message: 'Cannot upload more than 10 evidence items',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['PENDING', 'APPROVED', 'REJECTED'],
        message: '{VALUE} is not a valid claim status',
      },
      default: 'PENDING',
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: [500, 'Feedback cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Indexes
claimSchema.index({ listingId: 1, status: 1 });
claimSchema.index({ claimantId: 1, createdAt: -1 });
claimSchema.index({ listingId: 1, claimantId: 1 });

export const Claim: Model<IClaim> = mongoose.model<IClaim>('Claim', claimSchema);

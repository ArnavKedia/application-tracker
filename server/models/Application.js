import mongoose from 'mongoose';

// Keep in sync with client/src/constants.js
export const STATUSES = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required.'],
      trim: true,
      maxlength: [100, 'Company must be 100 characters or fewer.'],
    },
    role: {
      type: String,
      required: [true, 'Role is required.'],
      trim: true,
      maxlength: [100, 'Role must be 100 characters or fewer.'],
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: `Status must be one of: ${STATUSES.join(', ')}.`,
      },
      default: 'Applied',
    },
    appliedDate: { type: Date, default: Date.now },
    deadline: { type: Date, default: null },
    link: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2048, 'Link is too long.'],
      validate: {
        // An empty link is allowed; anything else must be a web address.
        validator: (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
        message: 'Link must start with http:// or https://.',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Notes must be 500 characters or fewer.'],
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    versionKey: false, // hides the internal __v field
  }
);

// Indexes match the queries we run: filter by status, newest first, search by company.
applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ company: 1 });

export default mongoose.model('Application', applicationSchema);

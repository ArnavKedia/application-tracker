// Must match the status enum in the Mongoose model on the server.
export const STATUSES = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];

export const STATUS_LABELS = {
  Applied: 'Applied',
  OA: 'Online assessment',
  Interview: 'Interview',
  Offer: 'Offer',
  Rejected: 'Rejected',
};

// Deadlines only matter while an application is still in progress.
export const ACTIVE_STATUSES = ['Applied', 'OA', 'Interview'];

export const NOTES_MAX = 500;

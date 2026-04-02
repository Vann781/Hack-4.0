const { Schema, model } = require('mongoose');

const timelineEventSchema = new Schema({
  status:      String,
  description: String,
  date:        { type: Date, default: Date.now },
}, { _id: false });

const complaintSchema = new Schema({
  complaintId:  { type: String, unique: true },
  title:        { type: String, required: true },
  description:  { type: String, required: true },
  type:         { type: String,
    enum: ['road','drainage','water','sanitation','electricity','railway','pollution','other'],
    default: 'other' },

  location:     { type: String },
  coordinates:  {
    type:        { type: String, default: 'Point' },
    coordinates: [Number],
  },
  municipalityName: String,
  stateName:        String,
  countryName:      String,

  status: { type: String,
    enum: ['pending','inProgress','resolved','rejected','escalated'],
    default: 'pending' },
  escalationLevel: { type: Number, default: 0 },
  slaDeadline:     { type: Date },
  resolvedAt:      { type: Date },

  reporterId:  { type: Schema.Types.ObjectId, ref: 'User',     required: true },
  assignedTo:  { type: Schema.Types.ObjectId, ref: 'Official' },

  imageUrl:    String,
  proofUrl:    String,

  isFlagged:      { type: Boolean, default: false },
  isCorruption:   { type: Boolean, default: false },
  aiConfidence:   Number,

  timeline: [timelineEventSchema],
}, { timestamps: true });

complaintSchema.index({ coordinates: '2dsphere' });
complaintSchema.index({ reporterId: 1 });
complaintSchema.index({ municipalityName: 1, status: 1 });
complaintSchema.index({ stateName: 1, status: 1 });

complaintSchema.pre('save', async function(next) {
  if (!this.complaintId) {
    const count = await model('Complaint').countDocuments();
    this.complaintId = `SAM-${new Date().getFullYear()}-${String(count + 1).padStart(6,'0')}`;
  }
  next();
});

module.exports = model('Complaint', complaintSchema);

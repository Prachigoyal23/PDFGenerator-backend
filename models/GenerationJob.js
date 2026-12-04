const mongoose = require('mongoose');

// One document per download: who generated what, when.
const generationJobSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, unique: true },
    username: { type: String, index: true },
    templateId: { type: String, required: true },
    templateName: { type: String, required: true },
    format: { type: String, enum: ['docx', 'pdf'], default: 'docx' },
    mode: { type: String, enum: ['single', 'batch'], default: 'single' },
    totalRecords: { type: Number, required: true },
    records: [
      {
        name: String,
        reportNo: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('GenerationJob', generationJobSchema);

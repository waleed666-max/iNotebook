const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotesSchema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true,
  },
  tag: {
    type: String,
    default: "General"
  },
  color: {
    type: String,
    default: "default"
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  reminderAt: {
    type: Date,
    default: null
  },
  reminderTone: {
    type: String,
    default: "chime"
  },
  reminderFired: {
    type: Boolean,
    default: false
  },
  date: {
    type: Date,
    default: Date.now
  },
}, { timestamps: true });

module.exports = mongoose.model('notes', NotesSchema);
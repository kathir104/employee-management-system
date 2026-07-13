import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  departmentName: {
    type: String,
    required: [true, 'Department Name is required'],
    unique: true,
    trim: true
  },
  departmentHead: {
    type: String,
    required: [true, 'Department Head is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

departmentSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  }
});

const Department = mongoose.model('Department', departmentSchema);

export default Department;

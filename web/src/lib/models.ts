import mongoose, { Schema, Model, models, model } from 'mongoose';

const LocationSchema = new Schema(
  { city: String, region: String, country: String, latitude: Number, longitude: Number },
  { _id: false }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    location: { type: LocationSchema, required: true },
  },
  { timestamps: true }
);

const DiseaseSchema = new Schema(
  { name: { type: String, required: true }, symptoms: String, treatment: String },
  { _id: false }
);

const PlantSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    scientificName: String,
  imageUrl: { type: String, default: '' },
    category: { type: String, default: 'Other' },
    description: String,
    // Lower-case plant name the ML model uses (e.g. "tomato"). Empty = not supported by Plant Doctor.
    mlPlant: { type: String, default: '' },
    care: {
      watering: String,
      sunlight: String,
      soil: String,
      temperature: String,
      humidity: String,
      fertilizer: String,
      growthStages: [String],
      seasonalCare: String,
    },
    wateringIntervalDays: { type: Number, default: 3 },
    fertilizerIntervalDays: { type: Number, default: 0 },
    diseases: [DiseaseSchema],
  },
  { timestamps: true }
);
PlantSchema.index({ name: 'text', scientificName: 'text' });

const UserGardenSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plant: { type: Schema.Types.ObjectId, ref: 'Plant', required: true },
    nickname: { type: String, trim: true },
    plantedDate: Date,
    healthStatus: { type: String, enum: ['healthy', 'needs_attention', 'diseased', 'unknown'], default: 'unknown' },
    notes: String,
  },
  { timestamps: true }
);

const DiagnosisSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    garden: { type: Schema.Types.ObjectId, ref: 'UserGarden' },
    imagePath: String,
    plantPrediction: String,
    diseasePrediction: String,
    healthStatus: { type: String, enum: ['healthy', 'diseased', 'uncertain'], required: true },
    confidence: Number,
    alternatives: [{ plant: String, disease: String, confidence: Number, _id: false }],
    explanation: String,
    recommendation: String,
    weatherNotes: [String],
    demo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ReminderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    garden: { type: Schema.Types.ObjectId, ref: 'UserGarden', required: true },
    type: { type: String, enum: ['watering', 'fertilizer', 'pruning', 'other'], default: 'watering' },
    title: { type: String, required: true },
    dueDate: { type: Date, required: true },
    repeatEveryDays: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'done', 'skipped'], default: 'pending' },
    notes: String,
  },
  { timestamps: true }
);

const AssistantChatSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    mode: { type: String, enum: ['llm', 'knowledge-base'] },
  },
  { timestamps: true }
);

const KnowledgeEntrySchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    tags: [String],
  },
  { timestamps: true }
);

function get(name: string, schema: Schema): Model<any> {
  return (models[name] as Model<any>) || model(name, schema);
}

export const User = get('User', UserSchema);
export const Plant = get('Plant', PlantSchema);
export const UserGarden = get('UserGarden', UserGardenSchema);
export const Diagnosis = get('Diagnosis', DiagnosisSchema);
export const Reminder = get('Reminder', ReminderSchema);
export const AssistantChat = get('AssistantChat', AssistantChatSchema);
export const KnowledgeEntry = get('KnowledgeEntry', KnowledgeEntrySchema);

export const isId = (v: unknown): v is string => typeof v === 'string' && mongoose.isValidObjectId(v);


import mongoose, { Schema, InferSchemaType, models, model } from "mongoose";
import { CURRENCY_CODES, DEFAULT_CURRENCY } from "@/lib/currency";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    password: { type: String, required: true, select: false },
    currency: { type: String, enum: CURRENCY_CODES, default: DEFAULT_CURRENCY },
  },
  { timestamps: true },
);

export type UserDocument = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };
export const User = models.User || model("User", userSchema);

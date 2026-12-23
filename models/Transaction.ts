import mongoose, { Schema, InferSchemaType, models, model } from "mongoose";

const transactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 0.01 },
    type: { type: String, enum: ["income", "expense"], required: true, index: true },
    category: { type: String, required: true, trim: true, maxlength: 60, index: true },
    date: { type: Date, required: true, index: true },
    note: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: true },
);

transactionSchema.index({ userId: 1, date: -1 });
export type TransactionDocument = InferSchemaType<typeof transactionSchema> & { _id: mongoose.Types.ObjectId };
export const Transaction = models.Transaction || model("Transaction", transactionSchema);

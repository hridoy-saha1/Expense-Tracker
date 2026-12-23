import mongoose, { Schema, InferSchemaType, models, model } from "mongoose";

const budgetSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    month: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
    limit: { type: Number, required: true, min: 0.01 },
  },
  { timestamps: true },
);

budgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });
export type BudgetDocument = InferSchemaType<typeof budgetSchema> & { _id: mongoose.Types.ObjectId };
export const Budget = models.Budget || model("Budget", budgetSchema);

import { Schema, model, Types } from "mongoose";

export interface CounterProps {
	_id: Types.ObjectId;
	service: "paste" | "file";
	counter: number;
}

const counterSchema = new Schema<CounterProps>({
	service: {
		type: String,
		required: true,
		enum: ["paste", "file"],
	},
	counter: { type: Number, required: true, default: 0 },
});

const CounterModel = model<CounterProps>("counter", counterSchema);
export default CounterModel;

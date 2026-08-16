import { createSchema, Type, typedModel } from "ts-mongoose";

const counterSchema = createSchema({
	_id: Type.objectId({
		auto: true,
	}),
	service: Type.string({ required: true, enum: ["paste", "file"] }),
	counter: Type.number({
		required: true,
		default: 0,
	}),
});

const CounterModel = typedModel("counter", counterSchema);
export default CounterModel;

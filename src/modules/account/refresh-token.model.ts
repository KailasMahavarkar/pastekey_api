import { Schema, model, Types } from "mongoose";

export interface RefreshTokenProps {
	_id: Types.ObjectId;
	token: string;
}

const refreshTokenSchema = new Schema<RefreshTokenProps>({
	token: { type: String, required: true },
});

const RefreshTokenModel = model<RefreshTokenProps>(
	"refreshtoken",
	refreshTokenSchema
);
export default RefreshTokenModel;

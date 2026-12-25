import mongoose from "mongoose";

const ObjectId = mongoose.Schema.Types.ObjectId;

const chatSchema = new mongoose.Schema(
    {
        matchId: { type: String, ref: "Match", required: true }, // room
        userId: { type: ObjectId, ref: "User", required: true }, // author
        name: { type: String, required: true }, // no join for history
        text: { type: String, required: true, trim: true, maxlength: 280 } // only moderated-clean text is saved
    },
    { timestamps: true } // ordering
);
chatSchema.index({ matchId: 1, createdAt: -1 }); // latest messages


export default mongoose.model("ChatMessage", chatSchema);
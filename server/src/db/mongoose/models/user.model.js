import mongoose from "mongoose";


const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        }, // signup contract; shown in chat and leaderboard

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        }, // login identifier

        passwordHash: {
            type: String,
            required: true,
            select: false
        }, // never store or return raw passwords

        role: {
            type: String,
            enum: ["fan", "admin"],
            default: "fan"
        } // server-side access to /simulate
    },

    { timestamps: true } // audit
);


userSchema.index({ email: 1 }, { unique: true }); // one account per email


export default mongoose.model("User", userSchema);
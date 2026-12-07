import config from "../../../../config.js";
import mongoose from "mongoose";

export async function lutexDbConnect() {
    if (mongoose.connection.readyState !== 0) return;
    await mongoose.connect(config.database.lutex.link, {
        user: config.database.lutex.user,
        pass: config.database.lutex.pass
    })
}
mongoose.connection.on('connected', function () {
    console.log("[READY - MONGO] Mongoose is connected successfully");
});
import mongoose from "mongoose"

export const connectDB = async (req, res) => {

    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/rate-limit`);
        console.log("Database Connected");
        
    } catch (error) {
        console.log(error);
    }
}
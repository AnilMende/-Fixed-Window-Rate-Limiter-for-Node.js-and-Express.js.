import mongoose from "mongoose";

const userSchema = mongoose.Schema({

    username : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true,
        unique : true
    },
    refreshToken : {
        type : String,
    }

}, {timestamps : true})

const User = new mongoose.model("user", userSchema);

export default User;

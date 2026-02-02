import mongoose from "mongoose";
const userSchema=new mongoose.Schema({
    name:{
         type:String,
         required:true
    },
    username:{
        type:String,
        required:true,
        unique:true,
    },
    email:{
        type:String,
        required:true
    },
    active:{
        type:Boolean,
        default:true,
    },
    password:{
         type:String,
         required:true
    },
    createdAt:{
       type:Date,
       default:Date.now
    },
    profilePicture:{
        type:String,
        default:"default.jpg"
    },
    token:{
     type:String,
     default: ""
    }

});
const user=mongoose.model("user",userSchema);
export default user;
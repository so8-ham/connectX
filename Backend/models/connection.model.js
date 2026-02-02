import mongoose from "mongoose";
const connectionSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    connectionId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    status_accepted:{
        type:Boolean,
        default:null
    }
});
const connection=mongoose.model("connection",connectionSchema);
export default connection;
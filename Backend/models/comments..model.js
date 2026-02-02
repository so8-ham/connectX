import mongoose from "mongoose";
const CommentSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    postId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"post",
        required:true
    },
    body:{
        type:String,
        required:true
    },
});
const comment=mongoose.model("comment",CommentSchema);
export default comment;
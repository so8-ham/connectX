import mongoose from "mongoose";
const educationSchema=new mongoose.Schema({
    school:{
        type:String,
        default:"",
    },
    degree:{
        type:String,
        default:"",
    },
    fieldofStudy:{
        type:String,
        default:"",
    },
});

const workSchema=new mongoose.Schema({
    company:{
        type:String,
        default:"",
    },
    position:{
        type:String,
        default:"",
    },
    years:{
        type:String,
        default:"",
    },
});


const profileSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
    },
    bio:{
        type:String,
        default:"",
    },
    currentPost:{
        type:String,
        default:"",
    },
    pastWork:{
        type:[workSchema],
    default:[],
    },
    education:{
        type:[educationSchema],
        default:[],
    },
    skills: {
        type: [String],
        default: [],
    },
    cvFile: {
        type: String,
        default: "",
    },
    backgroundImage: {
        type: String,
        default: "",
    }
});
const profile=mongoose.model("profile",profileSchema);
export default profile;
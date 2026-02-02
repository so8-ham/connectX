import {Router} from "express";
import multer from "multer";
import { register, 
    login, 
    uploadProfilePicture, 
    updateUserProfile, 
    getUserAndProfile,
    updateProfileData,
    getAllUserProfiles,
    downloadResume,
    sendConnectionRequest,
    getMyConnectionRequests,
    whatAreMyConnections,
    acceptConnectionRequest,
    getUserProfileAndUserBasedOnUsername
 } from "../controllers/user.controllers.js";
const router=Router();

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,"uploads/");

    },
    filename:(req,file,cb)=>{
        cb(null,file.originalname);
    }
});
const upload=multer({storage:storage});

router.route("/update_profile_picture")
.post(upload.single("profile_picture"),uploadProfilePicture);


router.post("/register", register);
router.route("/login").post(login);
router.route("/user_update").post(updateUserProfile);
router.route("/get_user_and_profile").get(getUserAndProfile);
router.route("/update_profile_data").post(updateProfileData);
router.route("/user/get_all_user_profiles").get(getAllUserProfiles);
router.route("/user/download_resume").get(downloadResume);
router.route("/user/send_connection_request").post(sendConnectionRequest);
router.route("/user/get_my_connection_requests").get(getMyConnectionRequests);
router.route("/user/what_are_my_connections").get(whatAreMyConnections);
router.route("/user/accept_connection_request").post(acceptConnectionRequest);
router.route("/user/get_profile_based_on_username").get(getUserProfileAndUserBasedOnUsername);

export default router;
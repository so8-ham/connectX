import {Router} from "express";
import multer from "multer";
import { register, 
    login, 
    uploadProfilePicture, 
    updateUserProfile, 
    getUserAndProfile,
    updateProfileData,
    upsertMyProfile,
    getAllUserProfiles,
    downloadResume,
    sendConnectionRequest,
    getMyConnectionRequests,
    getMySentConnectionRequests,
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

router.route("/user/upsert_my_profile")
    .post(
        upload.fields([
            { name: "profile_picture", maxCount: 1 },
            { name: "background_image", maxCount: 1 },
            { name: "cv_file", maxCount: 1 },
        ]),
        upsertMyProfile
    );


router.post("/register", register);
router.route("/login").post(login);
router.route("/user_update").post(updateUserProfile);
router.route("/get_user_and_profile").get(getUserAndProfile);
router.route("/update_profile_data").post(updateProfileData);
router.route("/user/get_all_user_profiles").get(getAllUserProfiles);
router.route("/user/download_resume").get(downloadResume);
router.route("/user/send_connection_request").post(sendConnectionRequest);
router.route("/user/get_my_connection_requests").get(getMyConnectionRequests);
router.route("/user/get_my_sent_connection_requests").get(getMySentConnectionRequests);
router.route("/user/what_are_my_connections").get(whatAreMyConnections);
router.route("/user/accept_connection_request").post(acceptConnectionRequest);
router.route("/user/get_profile_based_on_username").get(getUserProfileAndUserBasedOnUsername);

export default router;
import { Router } from 'express';
import {
    createPost,
    getAllPosts,
    deletePost,
    increments_likes,
    Commentpost,
    getComments_by_post,
    deleteComment
} from '../controllers/post.controllers.js';
import multer from 'multer';



const router = Router();


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");

    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});
const upload = multer({ storage: storage });




router.route("/post").post(upload.single("media"), createPost);
router.route("/posts").get(getAllPosts);
router.route("/delete_post").delete(deletePost);
router.route("/increment-post_like").post(increments_likes);
router.route("/comment").post(Commentpost);
router.route("/get_comments").get(getComments_by_post);
router.route("/delete_comment").delete(deleteComment);

export default router;

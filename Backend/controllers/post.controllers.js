import Profile from "../models/profile.model.js";
import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Comment from "../models/comments..model.js";

export const createPost = async (req, res) => {
   const { token, body } = req.body;
   try {
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(401).json({ message: "Unauthorized" });
      }
      const newPost = new Post({
         userId: user._id,
         body: body,
         media: req.file !== undefined ? req.file.filename : "",
         fileType: req.file !== undefined ? req.file.mimetype.split("/")[0] : "",
      });
      await newPost.save();
      res.status(201).json({
         message: "Post created successfully",
         post: newPost
      })

   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const getAllPosts = async (req, res) => {
   try {
      const posts = await Post.find().populate("userId", "name username profilePicture");
      res.status(200).json({ posts: posts });


   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const Commentpost = async (req, res) => {
   const { token, post_id, commentBody } = req.body;
   try {
      const user = await User.findOne({ token: token }).select("_id");
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      const post = await Post.findOne({ _id: post_id });
      if (!post) {
         return res.status(404).json({ message: "Post not found" });
      }
      const newComment = new Comment({
         userId: user._id,
         postId: post._id,
         body: commentBody
      });
      await newComment.save();
      res.status(201).json({ message: "Comment added successfully", comment: newComment });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const getComments_by_post = async (req, res) => {
   const { post_id } = req.query;
   try {
      const post = await Post.findOne({ _id: post_id });
      if (!post) {
         return res.status(404).json({ message: "Post not found" });
      }
      const comments = await Comment.find({ postId: post._id }).populate("userId", "name username profilePicture");
      return res.status(200).json(comments);
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const deleteComment = async (req, res) => {
   const { token, commentId } = req.body;
   try {
      const user = await User.findOne({ token: token }).select("_id");
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      const comment = await Comment.findOne({ _id: commentId });
      if (!comment) {
         return res.status(404).json({ message: "Comment not found" });
      }
      if (comment.userId.toString() !== user._id.toString()) {
         return res.status(403).json({ message: "You are not allowed to delete this comment" });
      }
      await comment.deleteOne();
      res.status(200).json({ message: "Comment deleted successfully" });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }

}

export const deletePost = async (req, res) => {
   const { post_id, token } = req.body;
   try {
      const user = await User.findOne({ token: token }).select("_id");
      if (!user) {
         return res.status(401).json({ message: "Unauthorized" });
      }
      const post = await Post.findOne({ _id: post_id });
      if (!post) {
         return res.status(404).json({ message: "Post not found" });
      }
      if (post.userId.toString() !== user._id.toString()) {
         return res.status(403).json({ message: "You are not allowed to delete this post" });
      }
      await post.deleteOne();
      res.status(200).json({ message: "Post deleted successfully" });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const increments_likes = async (req, res) => {
   const { post_id } = req.body;
   try {
      const post = await Post.findOne({ _id: post_id });
      if (!post) {
         return res.status(404).json({ message: "Post not found" });
      }
      post.likes += 1;
      await post.save();
      res.status(200).json({ message: "Like added", likes: post.likes });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

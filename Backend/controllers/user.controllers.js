import User from "../models/user.model.js"
import Profile from "../models/profile.model.js";
import crypto from "crypto";
import PDFDocument from "pdfkit";
import fs from "fs";
import bcrypt from "bcrypt";
import Connection from "../models/connection.model.js"
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDirectory = path.resolve(__dirname, "../uploads");

const convertUserDataToPDF = async (userProfile) => {
   const doc = new PDFDocument();
   const outputFileName = `${crypto.randomBytes(16).toString("hex")}.pdf`;
   const outputPath = path.join(uploadsDirectory, outputFileName);
   const stream = fs.createWriteStream(outputPath);

   doc.pipe(stream);
   const profileImagePath = path.join(uploadsDirectory, userProfile.userId?.profilePicture || "default.jpg");
   if (fs.existsSync(profileImagePath)) {
      doc.image(profileImagePath, { align: "center", width: 100 });
   }
   doc.fontSize(14).text(`Name: ${userProfile.userId.name}`);
   doc.fontSize(14).text(`Email: ${userProfile.userId.email}`);
   doc.fontSize(14).text(`Username: ${userProfile.userId.username}`);
   doc.fontSize(14).text(`Description: ${userProfile.bio || "N/A"}`);
   doc.fontSize(14).text(`Skills: ${(userProfile.skills || []).join(", ") || "N/A"}`);
   doc.fontSize(14).text(`Current Position: ${userProfile.currentPost || "N/A"}`);

   doc.fontSize(14).text("Past Work");

   userProfile.pastWork.forEach((work, index) => {
      doc.fontSize(14).text(`Company: ${work.company || "N/A"}`);
      doc.fontSize(14).text(`Position: ${work.position || "N/A"}`);
      doc.fontSize(14).text(`Years: ${work.years || "N/A"}`);
   });

   doc.end();
   await new Promise((resolve, reject) => {
      stream.on("finish", resolve);
      stream.on("error", reject);
   });
   return outputFileName;
}


export const register = async (req, res) => {
   try {

      const { name, email, password, username } = req.body || {};

      if (!name || !email || !password || !username) {
         return res.status(400).json({ message: "please fill all the fields" });
      }
      const user = await User.findOne({
         email: email
      });
      if (user) {
         return res.status(400).json({ message: "User already exists" });
      }

      const existingUsername = await User.findOne({ username });
      if (existingUsername) {
         return res.status(400).json({ message: "Username already taken" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new User({
         name,
         username,
         email,
         password: hashedPassword
      });
      await newUser.save();

      const profile = new Profile({ userId: newUser._id });
      await profile.save();

      return res.status(201).json({ message: "User Created successfully", userId: newUser._id });

   } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const login = async (req, res) => {
   try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ message: "please fill all the fields" });
      const user = await User.findOne({
         email: email
      });
      if (!user) return res.status(404).json({ message: "User does not exist" });
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ message: "Invalied credentials" });
      const token = crypto.randomBytes(32).toString('hex');

      await User.updateOne({ _id: user._id }, { token: token });
      return res.json({ token })
   } catch (e) {
      res.status(500).json({ message: "something went wrong", error: e.message });
   }
}
//user update
export const uploadProfilePicture = async (req, res) => {
   const { token } = req.body;
   try {
      const user = await User.findOne({
         token: token
      });
      if (!user)
         return res.status(404).json({ message: "User not found" });

      user.profilePicture = req.file.filename;
      await user.save();
      return res.status(200).json({ message: "profile picture updated successfully" });
   }
   catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}


export const updateUserProfile = async (req, res) => {
   try {
      const { token, ...newUserData } = req.body;
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "user not found" });
      }

      const { username, email } = newUserData;
      const existingUser = await User.findOne({
         $or: [{ username: username }, { email: email }]
      });
      if (existingUser) {
         if (existingUser._id.toString() !== user._id.toString()) {
            return res.status(400).json({ message: "username or email already exists" });
         }
      }
      Object.assign(user, newUserData);
      await user.save();
      res.status(200).json({ message: "user profile updated Successfully" });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const getUserAndProfile = async (req, res) => {
   try {
      const token = req.query.token || req.body.token;
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      const profile = await Profile.findOne({ userId: user._id }).populate("userId", "name email username profilePicture");
      res.status(200).json({ user, profile });
   } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const updateProfileData = async (req, res) => {
   try {
      const { token, ...newProfileData } = req.body;
      const userProfile = await User.findOne({ token: token });
      if (!userProfile) {
         return res.status(404).json({ message: "User not found" });
      }
      const profile_to_update = await Profile.findOne({ userId: userProfile._id });
      if (!profile_to_update) {
         return res.status(404).json({ message: "Profile not found" });
      }
      Object.assign(profile_to_update, newProfileData);
      await profile_to_update.save();
      res.status(200).json({ message: "Profile updated successfully" });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const upsertMyProfile = async (req, res) => {
   try {
      const authHeader = req.headers.authorization || "";
      const headerToken = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : "";
      const token = req.body?.token || req.query?.token || headerToken;
      const { bio, currentPost, skills } = req.body;
      if (!token) {
         return res.status(400).json({ message: "Token is required" });
      }
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const profile = await Profile.findOne({ userId: user._id });
      if (!profile) {
         return res.status(404).json({ message: "Profile not found" });
      }

      if (typeof bio === "string") {
         profile.bio = bio;
      }
      if (typeof currentPost === "string") {
         profile.currentPost = currentPost;
      }
      if (typeof skills === "string") {
         profile.skills = skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean);
      }

      if (req.files?.profile_picture?.[0]) {
         user.profilePicture = req.files.profile_picture[0].filename;
         await user.save();
      }
      if (req.files?.background_image?.[0]) {
         profile.backgroundImage = req.files.background_image[0].filename;
      }
      if (req.files?.cv_file?.[0]) {
         profile.cvFile = req.files.cv_file[0].filename;
      }

      await profile.save();
      const populatedProfile = await Profile.findById(profile._id).populate("userId", "name email username profilePicture");
      return res.status(200).json({ message: "Profile updated successfully", profile: populatedProfile });
   } catch (err) {
      return res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const getAllUserProfiles = async (req, res) => {
   try {
      const profiles = await Profile.find().populate("userId", "name email username profilePicture");
      res.status(200).json({ profiles });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const downloadResume = async (req, res) => {
   try {
      const user_id = req.query.userId;
      const userProfile = await Profile.findOne({ userId: user_id })
         .populate("userId", "name email username profilePicture");

      if (!userProfile) {
         return res.status(404).json({ message: "Profile not found" });
      }

      if (userProfile.cvFile) {
         return res.json({ message: userProfile.cvFile, type: "uploaded_cv" });
      }

      const outputFileName = await convertUserDataToPDF(userProfile);
      return res.json({ message: outputFileName, type: "generated_cv" });
   } catch (err) {
      return res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const sendConnectionRequest = async (req, res) => {
   const { token, connectionId } = req.body;
   try {
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const connectionUser = await User.findById(connectionId);
      if (!connectionUser) {
         return res.status(404).json({ message: "Connection user not found" });
      }

      const existingRequest = await Connection.findOne({
         userId: user._id,
         connectionId: connectionId
      });
      if (existingRequest) {
         return res.status(400).json({ message: "Connection request already sent" });
      }
      const newRequest = new Connection({
         userId: user._id,
         connectionId: connectionId,
      });
      await newRequest.save();
      return res.status(200).json({ message: "Connection Request Sent" });

   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const getMyConnectionRequests = async (req, res) => {
   const token = req.body?.token || req.query?.token;

   try {
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const connectionRequests = await Connection.find({ connectionId: user._id })
         .populate("userId", "name email username profilePicture");

      return res.status(200).json({ connectionRequests });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const getMySentConnectionRequests = async (req, res) => {
   const { token } = req.query;
   try {
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const sentRequests = await Connection.find({ userId: user._id })
         .populate("connectionId", "name username profilePicture");

      return res.status(200).json({ sentRequests });
   } catch (err) {
      return res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}


export const whatAreMyConnections = async (req, res) => {
   const token = req.body?.token || req.query?.token;
   try {
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      const connections_found = await Connection.find({
         status_accepted: true,
         $or: [{ connectionId: user._id }, { userId: user._id }]
      })
         .populate("userId", "name email username profilePicture")
         .populate("connectionId", "name email username profilePicture");
      return res.status(200).json(connections_found);



   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}

export const acceptConnectionRequest = async (req, res) => {
   const { token, requestId, action_type } = req.body;
   try {
      const user = await User.findOne({ token: token });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      const connectionRequest = await Connection.findOne({ _id: requestId });
      if (!connectionRequest) {
         return res.status(404).json({ message: "Connection request not found" });
      }
      if (action_type === "accept") {
         connectionRequest.status_accepted = true;
      } else {
         connectionRequest.status_accepted = false;
      }
      await connectionRequest.save();
      return res.status(200).json({ message: "Connection request processed" });
   } catch (err) {
      res.status(500).json({ message: "Something went wrong", error: err.message });
   }
}


export const getUserProfileAndUserBasedOnUsername = async (req, res) => {
   const { username } = req.query;

   try {
      const user = await User.findOne({
         username: username
      });
      if (!user) {
         return res.status(404).json({ message: "User not found" })

      }

      const userprofile = await Profile.findOne({ userId: user._id })
         .populate('userId', 'name username email profilePicture');

      return res.json({ "profile": userprofile })

   } catch (err) {
      return res.status(500).json({ message: err.message })
   }
}




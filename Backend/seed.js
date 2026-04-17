import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import User from "./models/user.model.js";
import Profile from "./models/profile.model.js";
import Post from "./models/post.model.js";
import Connection from "./models/connection.model.js";
import Comment from "./models/comments..model.js";

dotenv.config();

const usersData = [
    { name: "Alice Johnson", username: "alicej", email: "alice@example.com", bio: "Software Engineer at TechCorp" },
    { name: "Bob Smith", username: "bobsmith", email: "bob@example.com", bio: "Product Manager | Agile Enthusiast" },
    { name: "Charlie Brown", username: "charlieb", email: "charlie@example.com", bio: "UX Designer & Artist" },
    { name: "David Wilson", username: "davidw", email: "david@example.com", bio: "Data Scientist | AI Researcher" },
    { name: "Eva Green", username: "evag", email: "eva@example.com", bio: "Marketing Specialist" },
    { name: "Rishab Sharma", username: "rishabsharma", email: "rishab@example.com", bio: "Full Stack Developer | React & Node.js" }
];

/** Extra posts only for Rishab Sharma (visible in Scrool when connections view his feed) */
const rishabDedicatedPosts = [
    { body: "Building a professional network app — excited to connect with everyone here! #dev #networking", media: "Portrait_Placeholder.jpg", fileType: "image" },
    { body: "Weekend hackathon done. Learned a lot about real-time feeds and media uploads.", media: "default.jpg", fileType: "image" },
    { body: "Sharing tips: keep your profile updated — it helps others discover your skills.", media: "", fileType: "" },
    { body: "Photo from last team standup. Great energy from the squad!", media: "Portrait_Placeholder.jpg", fileType: "image" },
    { body: "If you are into MERN stack, let’s connect and exchange ideas.", media: "default.jpg", fileType: "image" },
    { body: "Thanks for all the support on my recent posts. More updates coming soon.", media: "", fileType: "" }
];

const postsData = [
    "Just finished a great project! #coding #life",
    "Loving the new features in React 19.",
    "Looking for connections in the AI space.",
    "Anyone going to the tech conference next week?",
    "Hiring new developers for my team. DM me!",
    "Learning backend development with Node.js.",
    "Exploring the mountains this weekend.",
    "JavaScript is sometimes weird but awesome.",
    "Check out my new portfolio site.",
    "Networking is key to success."
];

const mediaImages = [
    "default.jpg",
    "Portrait_Placeholder.jpg"
];

const commentsData = [
    "Great post! Thanks for sharing.",
    "This is very helpful.",
    "Amazing work, keep it up!",
    "I agree with your point.",
    "Can you share more details?",
    "Nice perspective on this.",
    "Really inspiring update.",
    "I learned something new today."
];

const seedLaunch = async () => {
    try {
        await mongoose.connect(process.env.MONGODBURL);
        console.log("Connected to MongoDB for seeding...");

        // Clear existing data
        await User.deleteMany({});
        await Profile.deleteMany({});
        await Post.deleteMany({});
        await Comment.deleteMany({});
        await Connection.deleteMany({});
        console.log("Cleared existing data.");

        const createdUsers = [];

        for (const u of usersData) {
            const hashedPassword = await bcrypt.hash("password123", 10);
            const user = new User({
                name: u.name,
                username: u.username,
                email: u.email,
                password: hashedPassword,
                active: true
            });
            await user.save();

            const profile = new Profile({
                userId: user._id,
                bio: u.bio
            });
            await profile.save();

            createdUsers.push(user);
            console.log(`Created user: ${u.username}`);
        }

        // Create Posts
        for (const user of createdUsers) {
            for (let i = 0; i < 4; i++) { // 4 posts per user
                const randomBody = postsData[Math.floor(Math.random() * postsData.length)];
                const shouldHavePhoto = i % 2 === 0; // keep mixed text + photo posts
                const randomMedia = mediaImages[Math.floor(Math.random() * mediaImages.length)];
                const post = new Post({
                    userId: user._id,
                    body: randomBody,
                    likes: Math.floor(Math.random() * 120),
                    media: shouldHavePhoto ? randomMedia : "",
                    fileType: shouldHavePhoto ? "image" : "",
                    active: true
                });
                await post.save();

                const randomCommentCount = Math.floor(Math.random() * 4) + 1; // 1-4 comments per post
                for (let c = 0; c < randomCommentCount; c++) {
                    const randomCommenter = createdUsers[Math.floor(Math.random() * createdUsers.length)];
                    const randomCommentBody = commentsData[Math.floor(Math.random() * commentsData.length)];
                    const comment = new Comment({
                        userId: randomCommenter._id,
                        postId: post._id,
                        body: randomCommentBody
                    });
                    await comment.save();
                }
            }
            console.log(`Created posts for: ${user.username}`);
        }

        const rishabUser = createdUsers.find((u) => u.username === "rishabsharma");
        if (rishabUser) {
            for (const item of rishabDedicatedPosts) {
                const post = new Post({
                    userId: rishabUser._id,
                    body: item.body,
                    likes: Math.floor(Math.random() * 80) + 10,
                    media: item.media || "",
                    fileType: item.fileType || "",
                    active: true
                });
                await post.save();
                const commentCount = Math.floor(Math.random() * 3) + 1;
                for (let c = 0; c < commentCount; c++) {
                    const randomCommenter = createdUsers[Math.floor(Math.random() * createdUsers.length)];
                    const comment = new Comment({
                        userId: randomCommenter._id,
                        postId: post._id,
                        body: commentsData[Math.floor(Math.random() * commentsData.length)]
                    });
                    await comment.save();
                }
            }
            console.log("Created dedicated posts for Rishab Sharma (rishabsharma)");
        }

        console.log("Seeding complete!");
        process.exit(0);

    } catch (err) {
        console.error("Seeding Error:", err);
        process.exit(1);
    }
};

seedLaunch();

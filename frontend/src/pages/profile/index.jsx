import React, { useEffect, useState } from 'react'
import UserLayout from "@/layout/userLayout";
import DashboardLayout from '@/layout/DashboardLayout';
import { useDispatch, useSelector } from 'react-redux';
import { BASE_URL } from '@/config';
import styles from "./index.module.css";
import { getAboutUser } from '@/config/redux/action/authAction';
import { getAllPosts } from '@/config/redux/action/postAction';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);
  const postState = useSelector((state) => state.posts);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPostingExperience, setIsPostingExperience] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [myExperiencePost, setMyExperiencePost] = useState("");
  const [myExperienceMedia, setMyExperienceMedia] = useState(null);
  const [profileForm, setProfileForm] = useState({
    bio: "",
    currentPost: "",
    skills: "",
    profilePicture: null,
    backgroundImage: null,
    cvFile: null,
  });

  const userprofile = authState.user;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      dispatch(getAboutUser({ token }));
      dispatch(getAllPosts());
    }
  }, [dispatch]);

  useEffect(() => {
    if (userprofile) {
      setProfileForm((prev) => ({
        ...prev,
        bio: userprofile.bio || "",
        currentPost: userprofile.currentPost || "",
        skills: (userprofile.skills || []).join(", "),
      }));
    }
  }, [userprofile]);

  const userPosts = postState.posts.filter(
    (post) => post.userId && userprofile?.userId && post.userId._id === userprofile.userId._id
  );

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Login required. Please login again.");

      const formData = new FormData();
      formData.append("token", token);
      formData.append("bio", profileForm.bio);
      formData.append("currentPost", profileForm.currentPost);
      formData.append("skills", profileForm.skills);
      if (profileForm.profilePicture) formData.append("profile_picture", profileForm.profilePicture);
      if (profileForm.backgroundImage) formData.append("background_image", profileForm.backgroundImage);
      if (profileForm.cvFile) formData.append("cv_file", profileForm.cvFile);

      const updateRes = await fetch(`${BASE_URL}/user/upsert_my_profile`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const updateData = await updateRes.json();
      if (!updateRes.ok) {
        throw new Error(updateData?.message || "Failed to update profile");
      }

      setProfileForm((prev) => ({
        ...prev,
        profilePicture: null,
        backgroundImage: null,
        cvFile: null,
      }));

      dispatch(getAboutUser({ token }));
      setStatusMessage(updateData?.message || "Profile updated successfully.");
    } catch (err) {
      setStatusMessage(err?.message || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostExperience = async (e) => {
    e.preventDefault();
    if (!myExperiencePost.trim() && !myExperienceMedia) return;
    setIsPostingExperience(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("token", token);
      formData.append("body", myExperiencePost.trim());
      if (myExperienceMedia) formData.append("media", myExperienceMedia);

      await fetch(`${BASE_URL}/post`, { method: "POST", body: formData });
      setMyExperiencePost("");
      setMyExperienceMedia(null);
      dispatch(getAllPosts());
      setStatusMessage("Your post has been published.");
    } catch (err) {
      setStatusMessage("Failed to publish post.");
    } finally {
      setIsPostingExperience(false);
    }
  };

  if (!userprofile || !userprofile.userId) {
    return (
      <UserLayout>
        <DashboardLayout>
          <h2>Loading...</h2>
        </DashboardLayout>
      </UserLayout>
    );
  }

  const backgroundUrl = userprofile.backgroundImage
    ? `${BASE_URL}/${userprofile.backgroundImage}`
    : `${BASE_URL}/${userprofile.userId.profilePicture || "default.jpg"}`;

  return (
    <UserLayout>
      <DashboardLayout>
        <div className={styles.page}>
          <div className={styles.profileHeader}>
            <div
              className={styles.profileBanner}
              style={{ backgroundImage: `url(${backgroundUrl})` }}
            />
            <div className={styles.profileHeaderBody}>
              <img
                src={`${BASE_URL}/${userprofile.userId.profilePicture || "default.jpg"}`}
                alt=""
                className={styles.profileAvatar}
              />
              <div>
                <h2>{userprofile.userId.name}</h2>
                <p className={styles.username}>@{userprofile.userId.username}</p>
                {userprofile.currentPost && (
                  <p className={styles.role}>{userprofile.currentPost}</p>
                )}
              </div>
            </div>
          </div>

          {statusMessage && <p className={styles.statusMessage}>{statusMessage}</p>}

          <div className={styles.contentGrid}>
            <div className={styles.mainColumn}>
              <p className={styles.formHint}>Keep your profile updated so people can discover you easily.</p>

              <form onSubmit={handleProfileSubmit} className={styles.myProfileForm}>
                <label className={styles.formField}>
                  <span>Description</span>
                  <textarea
                    placeholder="Write a short profile description"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, bio: e.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Current Role</span>
                  <input
                    type="text"
                    placeholder="e.g. Frontend Developer"
                    value={profileForm.currentPost}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, currentPost: e.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Skills</span>
                  <input
                    type="text"
                    placeholder="React, Node.js, UI Design"
                    value={profileForm.skills}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, skills: e.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Profile Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, profilePicture: e.target.files?.[0] || null }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Background Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, backgroundImage: e.target.files?.[0] || null }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>CV / Resume</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, cvFile: e.target.files?.[0] || null }))}
                  />
                </label>
                <button className={styles.saveProfileBtn} type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Profile"}
                </button>
              </form>

              <div className={styles.profilePostsSection}>
                <h4>My Post Section</h4>
                <p>Share your experience with your network.</p>
                <form onSubmit={handlePostExperience} className={styles.experienceForm}>
                  <textarea
                    placeholder="Write your post description..."
                    value={myExperiencePost}
                    onChange={(e) => setMyExperiencePost(e.target.value)}
                  />
                  <label className={styles.uploadMediaField}>
                    <span>Upload Photo / Video</span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={(e) => setMyExperienceMedia(e.target.files?.[0] || null)}
                    />
                  </label>
                  {myExperienceMedia && (
                    <p className={styles.mediaName}>Selected: {myExperienceMedia.name}</p>
                  )}
                  <button type="submit" disabled={isPostingExperience}>
                    {isPostingExperience ? "Posting..." : "Post Experience"}
                  </button>
                </form>
              </div>
            </div>

            <div className={styles.sideColumn}>
              <div className={styles.sideCard}>
                <h3>Recent Activity</h3>
                {userPosts.length === 0 && <p className={styles.emptyText}>No posts yet.</p>}
                {userPosts.map((post) => (
                  <div key={post._id} className={styles.postCard}>
                    {post.media ? (
                      post.fileType === "video" ? (
                        <video className={styles.postThumbnail} src={`${BASE_URL}/${post.media}`} controls />
                      ) : (
                        <img className={styles.postThumbnail} src={`${BASE_URL}/${post.media}`} alt="post" />
                      )
                    ) : (
                      <p className={styles.postBody}>{post.body}</p>
                    )}
                  </div>
                ))}
              </div>

              {userprofile.pastWork?.length > 0 && (
                <div className={styles.sideCard}>
                  <h4>Work History</h4>
                  <div className={styles.workHistoryContainer}>
                    {userprofile.pastWork.map((work, index) => (
                      <div key={index} className={styles.workHistoryCard}>
                        <p className={styles.workTitle}>{work.companyn} - {work.position}</p>
                        <p>{work.years}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    </UserLayout>
  );
}

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import UserLayout from "@/layout/userLayout";
import DashboardLayout from "@/layout/DashboardLayout";
import { BASE_URL } from "@/config";
import styles from "./index.module.css";

const ProfilePage = () => {
  const router = useRouter();
  const { username } = router.query;
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      if (!username) return;
      try {
        setIsLoading(true);
        const profileRes = await fetch(`${BASE_URL}/user/get_profile_based_on_username?username=${username}`);
        const profileData = await profileRes.json();
        const profilePayload = profileData?.profile || null;
        setProfile(profilePayload);

        const postsRes = await fetch(`${BASE_URL}/posts`);
        const postsData = await postsRes.json();
        const userPosts = (postsData?.posts || []).filter(
          (post) => post?.userId?._id === profilePayload?.userId?._id
        );
        setPosts(userPosts);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [username]);

  return (
    <UserLayout>
      <DashboardLayout>
        <div className={styles.profilePage}>
          {isLoading && <p>Loading profile...</p>}
          {!isLoading && !profile && <p>Profile not found.</p>}

          {!isLoading && profile && (
            <>
              <div
                className={styles.profileHeader}
                style={{
                  backgroundImage: `url(${profile?.backgroundImage ? `${BASE_URL}/${profile.backgroundImage}` : `${BASE_URL}/${profile?.userId?.profilePicture || "default.jpg"}`})`,
                }}
              >
                <div className={styles.profileOverlay} />
                <div className={styles.profileMeta}>
                  <img src={`${BASE_URL}/${profile?.userId?.profilePicture || "default.jpg"}`} alt="" />
                  <div>
                    <h2>{profile?.userId?.name}</h2>
                    <p>@{profile?.userId?.username}</p>
                  </div>
                </div>
              </div>

              <div className={styles.profileBody}>
                <section className={styles.profileCard}>
                  <h3>About</h3>
                  <p>{profile?.bio || "No description yet."}</p>
                  <p>
                    <strong>Current Role:</strong> {profile?.currentPost || "Not added"}
                  </p>
                  <p>
                    <strong>Skills:</strong> {(profile?.skills || []).join(", ") || "Not added"}
                  </p>
                </section>

                <section className={styles.profileCard}>
                  <h3>Posts</h3>
                  {posts.length === 0 && <p>No posts yet.</p>}
                  {posts.map((post) => (
                    <div key={post._id} className={styles.postCard}>
                      <p>{post.body}</p>
                      {post?.media && post?.fileType === "video" && (
                        <video className={styles.postVideo} controls>
                          <source src={`${BASE_URL}/${post.media}`} />
                        </video>
                      )}
                      {post?.media && post?.fileType !== "video" && (
                        <img className={styles.postImage} src={`${BASE_URL}/${post.media}`} alt="" />
                      )}
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}
        </div>
      </DashboardLayout>
    </UserLayout>
  );
};

export default ProfilePage;

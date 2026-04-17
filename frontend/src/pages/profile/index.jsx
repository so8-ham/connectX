import React, { useEffect } from 'react'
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

  useEffect(() => {
    if (localStorage.getItem("token")) {
      dispatch(getAboutUser({ token: localStorage.getItem("token") }));
      dispatch(getAllPosts());
    }
  }, [dispatch]);

  const userprofile = authState.user;
  const userPosts = postState.posts.filter(post => post.userId && userprofile.userId && post.userId._id === userprofile.userId._id);

  if (!userprofile || !userprofile.userId) {
    return (
      <UserLayout>
        <DashboardLayout>
          <h2>Loading...</h2>
        </DashboardLayout>
      </UserLayout>
    )
  }

  return (
    <UserLayout>
      <DashboardLayout>
        <div className={styles.container}>
          <div className={styles.backDropContainer}>
            <img className={styles.backDrop} src={`${BASE_URL}/${userprofile.userId.profilePicture}`} alt="profileImage" />
          </div>
          <div className={styles.profileContainerDetails}>
            <div style={{ display: "flex", gap: "0.7rem" }}>

              <div style={{ flex: "0.8" }}>
                <div style={{ display: "flex", width: "fit-content", alignItems: "center" }}>
                  <h2>{userprofile.userId.name}</h2>
                  <p style={{ color: "grey" }}>@ {userprofile.userId.username}</p>
                </div>

                <div>
                  <p>{userprofile.bio}</p>
                </div>
              </div>

              <div style={{ flex: "0.2" }}>
                <h3>Recent Activity</h3>
                  {userPosts.map((post) => {
                    return (
                      <div key={post._id} className={styles.postCard}>
                        <div className={styles.Card}>
                          <div className={styles.card__profileContainer}>
                            {post.media !== "" ? (
                              post.fileType === "video" ? (
                                <video className={styles.postThumbnail} src={`${BASE_URL}/${post.media}`} controls />
                              ) : (
                                <img className={styles.postThumbnail} src={`${BASE_URL}/${post.media}`} alt='post' />
                              )
                            ) : (
                              <div style={{ padding: "1rem", color: "gray" }}>{post.body}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

            </div>

          </div>
        </div>

        <div className="workHistory">
          <h4>Work History</h4>
          <div className={styles.workHistoryContainer}>
            {userprofile.pastWork && userprofile.pastWork.map((work, index) => {
              return (
                <div key={index} className={styles.workHistoryCard}>
                  <p style={{ fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.8rem" }}>{work.companyn}-{work.position}</p>
                  <p>{work.years}</p>
                </div>
              )
            })}
          </div>
        </div>
      </DashboardLayout>
    </UserLayout>
  )
}

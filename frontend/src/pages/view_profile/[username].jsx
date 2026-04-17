import React, { useEffect, useState } from 'react'
import styles from "./index.module.css"
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import clientServer, { BASE_URL } from "@/config";
import UserLayout from "@/layout/userLayout";
import DashboardLayout from '@/layout/DashboardLayout';
import { getAllPosts } from '@/config/redux/action/postAction';
import { getMyConnectionRequests, sendConnectionRequest } from '@/config/redux/action/authAction';

export default function ViewProfile({ userprofile }) {

  const router = useRouter();
  const dispatch = useDispatch();

  const authState = useSelector((state) => state.auth);
  const postState = useSelector((state) => state.posts);

  const [userPosts, setUserPosts] = useState([]);
  const [isCurrentUserInConnection, setisCurrentUserInConnection] = useState(false);
  const [isconnectionNull, setisconnectionNull] = useState(true);

  useEffect(() => {
    dispatch(getAllPosts());
    dispatch(getMyConnectionRequests({ token: localStorage.getItem("token") }));
  }, [dispatch]);

  useEffect(() => {
    if (postState.posts && userprofile && userprofile.userId) {
      let posts = postState.posts.filter((post) => {
        return post.userId && post.userId.username === userprofile.userId.username
      })
      setUserPosts(posts);
    }
  }, [postState.posts, userprofile]);

  useEffect(() => {
    if (authState.connections && userprofile && userprofile.userId) {
      const connection = authState.connections.find(user => user.connectionId && user.connectionId._id === userprofile.userId._id);
      if (connection) {
        setisCurrentUserInConnection(true);
        if (connection.status_accepted === true) {
          setisconnectionNull(false);
        }
      }
    }
  }, [authState.connections, userprofile]);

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


                <div style={{ display: "flex", alignItems: "center", gap: "1.2rem" }}>
                  {isCurrentUserInConnection ?
                    <button className={styles.connectedButton}>{isconnectionNull ? "Pending" : "Connected"}</button> :
                    <button onClick={() => {
                      dispatch(sendConnectionRequest({ token: localStorage.getItem("token"), user_id: userprofile.userId._id }))
                    }} className={styles.connectBtn}>Connect</button>
                  }
                  <div onClick={async () => {
                    const response = await clientServer.get(`/user/download_resume?id=${userprofile.userId._id}`);
                    window.open(`${BASE_URL}/${response.data.message}`, "_blank");
                  }} style={{ cursor: "pointer" }}>
                    <svg style={{ width: "1.2em" }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                  </div>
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
        </div>
      </DashboardLayout>
    </UserLayout>
  )
}

export async function getServerSideProps(context) {
  try {
    const response = await clientServer.get("/user/get_profile_baseed_on_username", {
      params: {
        username: context.query.username,
      }
    });
    return { props: { userprofile: response.data.profile } }
  } catch (err) {
    return { props: { userprofile: null } }
  }
}

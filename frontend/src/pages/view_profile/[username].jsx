import React, { useCallback, useEffect, useState } from 'react'
import styles from "./index.module.css"
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { BASE_URL } from "@/config";
import UserLayout from "@/layout/userLayout";
import DashboardLayout from '@/layout/DashboardLayout';
import { getAllPosts } from '@/config/redux/action/postAction';
import { sendConnectionRequest } from '@/config/redux/action/authAction';

export default function ViewProfile() {
  const router = useRouter();
  const { username } = router.query;
  const dispatch = useDispatch();

  const authState = useSelector((state) => state.auth);
  const postState = useSelector((state) => state.posts);

  const [userprofile, setUserprofile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState("none");
  const [isConnecting, setIsConnecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const myUserId = authState?.user?.userId?._id;
  const isOwnProfile = myUserId && userprofile?.userId?._id === myUserId;

  const loadConnectionStatus = useCallback(async (targetUserId) => {
    const token = localStorage.getItem("token");
    if (!token || !targetUserId) return;

    try {
      const sentRes = await fetch(`${BASE_URL}/user/get_my_sent_connection_requests?token=${token}`);
      const sentData = await sentRes.json();
      const sentRequest = (sentData?.sentRequests || []).find(
        (request) => request?.connectionId?._id === targetUserId
      );

      if (sentRequest) {
        if (sentRequest.status_accepted === true) setConnectionStatus("connected");
        else if (sentRequest.status_accepted === false) setConnectionStatus("declined");
        else setConnectionStatus("pending");
        return;
      }

      const connRes = await fetch(`${BASE_URL}/user/what_are_my_connections?token=${token}`);
      const connections = await connRes.json();
      const isConnected = (connections || []).some(
        (conn) => conn?.connectionId?._id === targetUserId || conn?.userId?._id === targetUserId
      );
      if (isConnected) setConnectionStatus("connected");
      else setConnectionStatus("none");
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    dispatch(getAllPosts());
  }, [dispatch]);

  useEffect(() => {
    const loadProfile = async () => {
      if (!username) return;
      setIsLoading(true);
      try {
        const response = await fetch(
          `${BASE_URL}/user/get_profile_based_on_username?username=${username}`
        );
        const data = await response.json();
        const profile = data?.profile || null;
        setUserprofile(profile);

        if (profile?.userId?._id) {
          await loadConnectionStatus(profile.userId._id);
        }
      } catch (err) {
        console.error(err);
        setUserprofile(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [username, loadConnectionStatus]);

  useEffect(() => {
    if (postState.posts && userprofile?.userId) {
      const posts = postState.posts.filter(
        (post) => post.userId && post.userId._id === userprofile.userId._id
      );
      setUserPosts(posts);
    }
  }, [postState.posts, userprofile]);

  const handleConnect = async () => {
    if (!userprofile?.userId?._id) return;
    setIsConnecting(true);
    setStatusMessage("");
    try {
      const result = await dispatch(
        sendConnectionRequest({
          token: localStorage.getItem("token"),
          user_id: userprofile.userId._id,
        })
      ).unwrap();
      setConnectionStatus("pending");
      setStatusMessage(result?.message || "Connection request sent.");
    } catch (err) {
      setStatusMessage(typeof err === "string" ? err : "Could not send connection request.");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!userprofile?.userId?._id) return;
    try {
      const response = await fetch(
        `${BASE_URL}/user/download_resume?userId=${userprofile.userId._id}`
      );
      const data = await response.json();
      if (data?.message) {
        window.open(`${BASE_URL}/${data.message}`, "_blank");
      } else {
        setStatusMessage(data?.message || "Resume not available.");
      }
    } catch (err) {
      setStatusMessage("Failed to download resume.");
    }
  };

  if (isLoading) {
    return (
      <UserLayout>
        <DashboardLayout>
          <h2>Loading...</h2>
        </DashboardLayout>
      </UserLayout>
    );
  }

  if (!userprofile || !userprofile.userId) {
    return (
      <UserLayout>
        <DashboardLayout>
          <div className={styles.notFound}>
            <h2>Profile not found</h2>
            <p>The user @{username} does not exist.</p>
            <button type="button" onClick={() => router.push("/discover")}>
              Browse profiles
            </button>
          </div>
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
        <div className={styles.container}>
          <div
            className={styles.backDropContainer}
            style={{ backgroundImage: `url(${backgroundUrl})` }}
          >
            <img
              className={styles.backDrop}
              src={`${BASE_URL}/${userprofile.userId.profilePicture || "default.jpg"}`}
              alt="profile"
            />
          </div>

          <div className={styles.profileContainerDetails}>
            <div className={styles.profileTopRow}>
              <div className={styles.profileInfo}>
                <div className={styles.nameRow}>
                  <h2>{userprofile.userId.name}</h2>
                  <p className={styles.handle}>@{userprofile.userId.username}</p>
                </div>

                {userprofile.currentPost && (
                  <p className={styles.role}>{userprofile.currentPost}</p>
                )}

                <div className={styles.actionRow}>
                  {!isOwnProfile && (
                    connectionStatus === "connected" ? (
                      <button type="button" className={styles.connectedButton} disabled>
                        Connected
                      </button>
                    ) : connectionStatus === "pending" ? (
                      <button type="button" className={styles.connectedButton} disabled>
                        Pending
                      </button>
                    ) : connectionStatus === "declined" ? (
                      <button
                        type="button"
                        className={styles.connectBtn}
                        disabled={isConnecting}
                        onClick={handleConnect}
                      >
                        {isConnecting ? "Sending..." : "Connect Again"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={styles.connectBtn}
                        disabled={isConnecting}
                        onClick={handleConnect}
                      >
                        {isConnecting ? "Sending..." : "Connect"}
                      </button>
                    )
                  )}

                  <button type="button" className={styles.resumeBtn} onClick={handleDownloadResume}>
                    Download Resume
                  </button>
                </div>

                {statusMessage && <p className={styles.statusMessage}>{statusMessage}</p>}

                <p className={styles.bio}>{userprofile.bio || "No description yet."}</p>

                {(userprofile.skills || []).length > 0 && (
                  <p className={styles.skills}>
                    <strong>Skills:</strong> {userprofile.skills.join(", ")}
                  </p>
                )}
              </div>

              <div className={styles.recentActivity}>
                <h3>Recent Activity</h3>
                {userPosts.length === 0 && <p className={styles.emptyText}>No posts yet.</p>}
                {userPosts.map((post) => (
                  <div key={post._id} className={styles.postCard}>
                    <div className={styles.card__profileContainer}>
                      {post.media ? (
                        post.fileType === "video" ? (
                          <video
                            className={styles.postThumbnail}
                            src={`${BASE_URL}/${post.media}`}
                            controls
                          />
                        ) : (
                          <img
                            className={styles.postThumbnail}
                            src={`${BASE_URL}/${post.media}`}
                            alt="post"
                          />
                        )
                      ) : (
                        <div className={styles.postTextOnly}>{post.body}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {userprofile.pastWork?.length > 0 && (
            <div className={styles.workHistory}>
              <h4>Work History</h4>
              <div className={styles.workHistoryContainer}>
                {userprofile.pastWork.map((work, index) => (
                  <div key={index} className={styles.workHistoryCard}>
                    <p className={styles.workTitle}>
                      {work.companyn} - {work.position}
                    </p>
                    <p>{work.years}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DashboardLayout>
    </UserLayout>
  );
}

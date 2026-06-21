import React, { useEffect, useMemo, useState } from 'react'
import styles from "./index.module.css";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { setTokenIsThere, reset as resetAuth } from '@/config/redux/reducer/authReducer';
import { getAboutUser } from '@/config/redux/action/authAction';
import { reset as resetPosts } from '@/config/redux/reducer/postReducer';
import { BASE_URL } from '@/config';

export const ProfileContext = React.createContext();

const DashboardLayout = ({ children }) => {

  const router = useRouter();
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isMyProfileOpen, setIsMyProfileOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [allPosts, setAllPosts] = useState([]);
  const [profilesList, setProfilesList] = useState([]);
  const [myExperiencePost, setMyExperiencePost] = useState("");
  const [myExperienceMedia, setMyExperienceMedia] = useState(null);
  const [isPostingExperience, setIsPostingExperience] = useState(false);
  const [profileForm, setProfileForm] = useState({
    bio: "",
    currentPost: "",
    skills: "",
    profilePicture: null,
    backgroundImage: null,
    cvFile: null,
  });
  const [isAuthReady, setIsAuthReady] = useState(false);

  const profilesSource = profilesList.length > 0 ? profilesList : (authState?.all_users || []);
  const myUserId = authState?.user_profile?.userId?._id || authState?.user?.userId?._id || "";
  const discoverProfiles = useMemo(() => {
    return profilesSource.filter((profile) => profile?.userId?._id && profile.userId._id !== myUserId);
  }, [profilesSource, myUserId]);

  const myProfile = useMemo(() => {
    const userProfile = authState?.user_profile || authState?.user;
    if (!userProfile) return null;
    const myId = userProfile?.userId?._id;
    if (!myId) return null;
    return profilesSource.find((profile) => profile.userId?._id === myId) || userProfile;
  }, [profilesSource, authState]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    dispatch(setTokenIsThere());
    if (!authState.profileFetched) {
      dispatch(getAboutUser({ token }));
    }
    setIsAuthReady(true);
  }, [dispatch, router]);

  useEffect(() => {
    if (myProfile) {
      setProfileForm((prev) => ({
        ...prev,
        bio: myProfile.bio || "",
        currentPost: myProfile.currentPost || "",
        skills: (myProfile.skills || []).join(", "),
      }));
    }
  }, [myProfile]);

  useEffect(() => {
    if (authState?.all_users?.length) {
      setProfilesList(authState.all_users);
    }
  }, [authState?.all_users]);

  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const response = await fetch(`${BASE_URL}/user/get_all_user_profiles`);
        const data = await response.json();
        if (data?.profiles) {
          setProfilesList(data.profiles);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadProfiles();
  }, []);

  useEffect(() => {
    const loadConnections = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const incomingRes = await fetch(`${BASE_URL}/user/get_my_connection_requests?token=${token}`);
        const incomingData = await incomingRes.json();
        setIncomingRequests(incomingData?.connectionRequests || []);

        const sentRes = await fetch(`${BASE_URL}/user/get_my_sent_connection_requests?token=${token}`);
        const sentData = await sentRes.json();
        setSentRequests(sentData?.sentRequests || []);
      } catch (err) {
        console.error(err);
      }
    };

    loadConnections();
  }, [authState?.all_profiles_fetched]);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/posts`);
        const data = await response.json();
        setAllPosts(data?.posts || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadPosts();
  }, []);

  useEffect(() => {
    const acceptedRequest = sentRequests.find((request) => request.status_accepted === true);
    if (acceptedRequest?.connectionId?.name) {
      setStatusMessage(`${acceptedRequest.connectionId.name} accepted your request. You can now message.`);
    }
  }, [sentRequests]);

  const handleDownloadCV = async (userId) => {
    if (!userId) return;
    const response = await fetch(`${BASE_URL}/user/download_resume?userId=${userId}`);
    const data = await response.json();
    if (data?.message) {
      window.open(`${BASE_URL}/${data.message}`, "_blank");
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token") || authState?.user?.token || "";
      if (!token) {
        throw new Error("Login required. Please login again.");
      }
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
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const updateData = await updateRes.json();
      if (!updateRes.ok) {
        throw new Error(updateData?.message || "Failed to update profile");
      }

      if (updateData?.profile) {
        const updatedProfile = updateData.profile;
        const updatedUserId = typeof updatedProfile.userId === "string"
          ? updatedProfile.userId
          : updatedProfile.userId?._id;

        setProfilesList((prev) => {
          const source = prev.length ? prev : (authState?.all_users || []);
          let found = false;
          const next = source.map((profile) => {
            const profileUserId = typeof profile.userId === "string" ? profile.userId : profile.userId?._id;
            if (profileUserId === updatedUserId) {
              found = true;
              return { ...profile, ...updatedProfile, userId: profile.userId };
            }
            return profile;
          });
          if (!found && updatedUserId) {
            next.unshift({
              ...updatedProfile,
              userId: authState?.user?.userId || myProfile?.userId || updatedProfile.userId,
            });
          }
          return next;
        });

        setProfileForm((prev) => ({
          ...prev,
          bio: updatedProfile.bio || "",
          currentPost: updatedProfile.currentPost || "",
          skills: (updatedProfile.skills || []).join(", "),
          profilePicture: null,
          backgroundImage: null,
          cvFile: null,
        }));
      }

      const allProfilesRes = await fetch(`${BASE_URL}/user/get_all_user_profiles`);
      const allProfilesData = await allProfilesRes.json();
      if (allProfilesData?.profiles) {
        setProfilesList(allProfilesData.profiles);
      }

      if (updateData?.profile && selectedProfile?.userId?._id === authState?.user_profile?.userId?._id) {
        setSelectedProfile((prev) => prev ? { ...prev, ...updateData.profile } : prev);
      }

      dispatch(setTokenIsThere());
      setStatusMessage(updateData?.message || "Profile updated successfully.");
      alert(updateData?.message || "Profile updated");
    } catch (err) {
      console.error(err);
      setStatusMessage(err?.message || "Failed to update profile.");
      alert(err?.message || "Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConnect = async (profile) => {
    if (!profile?.userId?._id) return;
    setIsConnecting(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${BASE_URL}/user/send_connection_request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, connectionId: profile.userId._id }),
      });
      const data = await response.json();
      setStatusMessage(data?.message || "Connection request sent");
    } catch (err) {
      console.error(err);
      setStatusMessage("Could not send connection request");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${BASE_URL}/user/accept_connection_request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, requestId, action_type: "accept" }),
      });
      const data = await response.json();
      setStatusMessage(data?.message || "Request accepted");

      const incomingRes = await fetch(`${BASE_URL}/user/get_my_connection_requests?token=${token}`);
      const incomingData = await incomingRes.json();
      setIncomingRequests(incomingData?.connectionRequests || []);
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to accept request");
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
      if (myExperienceMedia) {
        formData.append("media", myExperienceMedia);
      }
      await fetch(`${BASE_URL}/post`, {
        method: "POST",
        body: formData,
      });
      setMyExperiencePost("");
      setMyExperienceMedia(null);
      const response = await fetch(`${BASE_URL}/posts`);
      const data = await response.json();
      setAllPosts(data?.posts || []);
      setStatusMessage("Your experience post has been published.");
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to publish experience post.");
    } finally {
      setIsPostingExperience(false);
    }
  };

  const getPostsByUser = (userId) => {
    if (!userId) return [];
    return allPosts.filter((post) => post?.userId?._id === userId);
  };


  if (!isAuthReady) {
    return null;
  }

  return (
    <ProfileContext.Provider value={{ selectedProfile, setSelectedProfile }}>
      <div className="container">
      <div 
        className={styles.homeContainer}
        style={{ gridTemplateColumns: router.pathname === '/dashboard' ? '250px 1fr 320px' : '250px 1fr' }}
      >
        <div className={styles.homeContainer__leftBar}>
          <div>
            <div onClick={() => {
              router.push("/dashboard")
            }} className={styles.sidebarOptions}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
              </svg>
              <p>Scrool</p>
            </div>


            <div onClick={() => {
              router.push("/discover")
            }} className={styles.sidebarOptions}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>

              <p>Discover</p>
            </div>

            <div onClick={() => {
              router.push("/my_connections");
            }} className={styles.sidebarOptions}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
              <p>My Connection</p>
            </div>

            <div onClick={() => {
              setIsMyProfileOpen(true);
            }} className={styles.sidebarOptions}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275" />
              </svg>
              <p>My Profile</p>
            </div>

            <div className={styles.sidebarDivider}></div>

            <div onClick={() => {
              localStorage.removeItem("token");
              dispatch(resetAuth());
              dispatch(resetPosts());
              router.push("/login");
            }} className={`${styles.sidebarOptions} ${styles.logoutOption}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
              </svg>
              <p>Logout</p>
            </div>
          </div>
        </div>
        <div className={styles.homeContainer__feedContainer}>
          {selectedProfile && (
            <div className={styles.middleProfilePreview}>
              <div
                className={styles.middleProfileHeader}
                style={{
                  backgroundImage: `url(${selectedProfile.backgroundImage ? `${BASE_URL}/${selectedProfile.backgroundImage}` : `${BASE_URL}/${selectedProfile.userId?.profilePicture || "default.jpg"}`})`,
                }}
              />
              <div className={styles.middleProfileBody}>
                <img src={`${BASE_URL}/${selectedProfile.userId?.profilePicture || "default.jpg"}`} alt="" />
                <div className={styles.middleProfileText}>
                  <h3>{selectedProfile.userId?.name}</h3>
                  <p>@{selectedProfile.userId?.username}</p>
                </div>
                <button className={styles.middleCloseBtn} onClick={() => setSelectedProfile(null)}>Close</button>
              </div>
              <div className={styles.middleProfileInfo}>
                <p>{selectedProfile.bio || "No profile description yet."}</p>
                <p><strong>Skills:</strong> {(selectedProfile.skills || []).join(", ") || "Not added yet"}</p>
                <div className={styles.middleProfileActions}>
                  <button onClick={() => handleDownloadCV(selectedProfile.userId?._id)}>Download CV</button>
                  {selectedProfile?.userId?._id !== myUserId && (
                    <button className={styles.connectBtn} disabled={isConnecting} onClick={() => handleConnect(selectedProfile)}>
                      {isConnecting ? "Connecting..." : "Connect"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          {children}
        </div>

        {router.pathname === '/dashboard' && (
          <div className={styles.homeContainer__extraContainer}>
          <div className={styles.sectionHeader}>
            <h3>Discover</h3>
            <p>Find professionals and grow your network</p>
          </div>
          <div className={styles.discoverList}>
          {discoverProfiles.map((profile) => {
            return (
              <div
                key={profile._id}
                className={styles.extraContainer__profile}
                onClick={() => setSelectedProfile(profile)}
              >
                <img src={`${BASE_URL}/${profile.userId?.profilePicture}`} alt="" />
                <div>
                  <p className={styles.profileName}>{profile.userId?.name}</p>
                  <span className={styles.profileHandle}>@{profile.userId?.username}</span>
                </div>
              </div>
            )
          })}
          </div>

          <div className={styles.myProfileCard}>
            <div className={styles.subSectionHeader}>
              <h4>My Connections</h4>
              <p>Manage incoming and sent requests</p>
            </div>
            <h5 className={styles.listTitle}>Connection Requests</h5>
            {incomingRequests.length === 0 && <p className={styles.emptyText}>No pending requests</p>}
            {incomingRequests.map((request) => (
              <div key={request._id} className={styles.connectionRequestRow}>
                <div className={styles.connectionUser}>
                  <img src={`${BASE_URL}/${request?.userId?.profilePicture || "default.jpg"}`} alt="" />
                  <div>
                    <p>{request?.userId?.name}</p>
                    <span>@{request?.userId?.username}</span>
                  </div>
                </div>
                {request.status_accepted === null ? (
                  <button onClick={() => handleAcceptRequest(request._id)}>Accept</button>
                ) : (
                  <span className={styles.acceptedTag}>Accepted</span>
                )}
              </div>
            ))}

            <h5 className={styles.sentRequestTitle}>Sent Requests</h5>
            {sentRequests.length === 0 && <p className={styles.emptyText}>No sent requests</p>}
            {sentRequests.map((request) => (
              <div key={request._id} className={styles.sentRequestRow}>
                <p>{request?.connectionId?.name}</p>
                <span>
                  {request.status_accepted === true ? "Accepted - You can now message" : request.status_accepted === false ? "Declined" : "Pending"}
                </span>
              </div>
            ))}
          </div>

          <div className={styles.myProfileCard}>
            <div className={styles.subSectionHeader}>
              <h4>Discover Posts</h4>
              <p>Recent posts from all users</p>
            </div>
            <div className={styles.discoverPostList}>
              {allPosts.slice(0, 8).map((post) => (
                <div key={post._id} className={styles.discoverPostCard}>
                  <div className={styles.discoverPostHead}>
                    <img src={`${BASE_URL}/${post?.userId?.profilePicture || "default.jpg"}`} alt="" />
                    <div>
                      <p>{post?.userId?.name}</p>
                      <span>@{post?.userId?.username}</span>
                    </div>
                  </div>
                  <p className={styles.discoverPostBody}>{post?.body}</p>
                </div>
              ))}
            </div>
          </div>
          </div>
        )}

        {isMyProfileOpen && (
          <div className={styles.profileModalOverlay} onClick={() => setIsMyProfileOpen(false)}>
            <div className={styles.profileModal} onClick={(e) => e.stopPropagation()}>
              <div
                className={styles.profileModalBg}
                style={{
                  backgroundImage: `url(${myProfile?.backgroundImage ? `${BASE_URL}/${myProfile.backgroundImage}` : `${BASE_URL}/${myProfile?.userId?.profilePicture || "default.jpg"}`})`,
                }}
              />
              <div className={styles.profileModalContent}>
                <img src={`${BASE_URL}/${myProfile?.userId?.profilePicture || "default.jpg"}`} alt="" />
                <h3>{myProfile?.userId?.name || authState?.user?.userId?.name || "My Profile"}</h3>
                <p className={styles.profileFormHint}>Keep your profile updated so people can discover you easily.</p>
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
                    <input type="file" accept="image/*" onChange={(e) => setProfileForm((prev) => ({ ...prev, profilePicture: e.target.files?.[0] || null }))} />
                  </label>
                  <label className={styles.formField}>
                    <span>Background Image</span>
                    <input type="file" accept="image/*" onChange={(e) => setProfileForm((prev) => ({ ...prev, backgroundImage: e.target.files?.[0] || null }))} />
                  </label>
                  <label className={styles.formField}>
                    <span>CV / Resume</span>
                    <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setProfileForm((prev) => ({ ...prev, cvFile: e.target.files?.[0] || null }))} />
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
                  <div className={styles.profilePostList}>
                    {getPostsByUser(myProfile?.userId?._id).slice(0, 5).map((post) => (
                      <div key={post._id} className={styles.profilePostCard}>
                        <p>{post.body}</p>
                        {post?.media && post?.fileType === "video" && (
                          <video className={styles.profilePostMedia} controls>
                            <source src={`${BASE_URL}/${post.media}`} />
                          </video>
                        )}
                        {post?.media && post?.fileType !== "video" && (
                          <img className={styles.profilePostMedia} src={`${BASE_URL}/${post.media}`} alt="" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
      </div>
    </ProfileContext.Provider>
  )
}
export default DashboardLayout;

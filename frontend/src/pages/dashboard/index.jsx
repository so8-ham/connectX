import React, { useEffect, useState } from 'react'
import UserLayout from "@/layout/userLayout";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from 'react-redux';
import styles from "./index.module.css"
import { BASE_URL } from '@/config';
import DashboardLayout, { ProfileContext } from '@/layout/DashboardLayout';
import { useContext } from 'react';
import { getAllPosts, createPost, incrementPostLike } from '@/config/redux/action/postAction';
import { getAboutUser, getAllUsers } from '@/config/redux/action/authAction';
import clientServer from '@/config';

const Dashboard = () => {

  const router = useRouter();
  const dispatch = useDispatch();

  const postState = useSelector((state) => state.posts)
  const authState = useSelector((state) => state.auth);
  const [postContent, setpostContent] = useState("");
  const [fileContent, setfileContent] = useState();

  // Track expanded comments per post
  const [expandedComments, setExpandedComments] = useState({});
  const [commentsMap, setCommentsMap] = useState({});
  // Track comment input per post
  const [commentInputs, setCommentInputs] = useState({});
  // Track loading state per post for comments
  const [loadingComments, setLoadingComments] = useState({});

  const { selectedProfile } = useContext(ProfileContext) || {};

  useEffect(() => {
    if (localStorage.getItem("token")) {
      dispatch(getAllPosts());
      dispatch(getAboutUser({ token: localStorage.getItem('token') }));
    }

    if (!authState.all_profiles_fetched) {
      dispatch(getAllUsers());
    }

  }, [dispatch, authState.all_profiles_fetched]);

  const handleUpload = async () => {
    await dispatch(createPost({ file: fileContent, body: postContent }));
    setpostContent("");
    setfileContent(null);
    dispatch(getAllPosts());
  }

  const fetchComments = async (postId) => {
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    try {
      const response = await clientServer.get("/get_comments", {
        params: { post_id: postId }
      });
      setCommentsMap(prev => ({ ...prev, [postId]: response.data }));
    } catch (err) {
      console.error("Error fetching comments:", err);
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  const toggleComments = async (postId) => {
    const isCurrentlyExpanded = expandedComments[postId];
    setExpandedComments(prev => ({ ...prev, [postId]: !isCurrentlyExpanded }));
    if (!isCurrentlyExpanded) {
      await fetchComments(postId);
    }
  };

  const handlePostComment = async (postId) => {
    const body = commentInputs[postId]?.trim();
    if (!body) return;
    try {
      await clientServer.post("/comment", {
        token: localStorage.getItem("token"),
        post_id: postId,
        commentBody: body
      });
      setCommentInputs(prev => ({ ...prev, [postId]: "" }));
      await fetchComments(postId);
    } catch (err) {
      console.error("Error posting comment:", err);
    }
  };

  const handleLike = async (postId) => {
    await dispatch(incrementPostLike({ post_id: postId }));
    dispatch(getAllPosts());
  };

  // Show ALL posts or filter by selected profile
  const allPosts = selectedProfile 
    ? postState.posts.filter(post => post.userId?._id === selectedProfile.userId?._id)
    : postState.posts;

  if (authState.user && authState.user.userId) {
    return (
      <UserLayout>
        <DashboardLayout>
          <div className={styles.ScroolComponent}>
            <div className={styles.wrapper}>
              {!selectedProfile && (
                <div className={styles.createPostContainer}>
                  <img className={styles.userProfile} width={200} src={`${BASE_URL}/${authState.user.userId.profilePicture}`} alt="" />
                  <textarea onChange={(e) => setpostContent(e.target.value)} value={postContent} placeholder={"What's on your mind?"} className={styles.textArea} name="" id=""></textarea>
                  <label htmlFor="fileUpload">
                    <div className={styles.Fab}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </div>
                  </label>
                  <input onChange={(e) => setfileContent(e.target.files[0])} type="file" hidden id='fileUpload' />
                  {postContent.length > 0 && <div onClick={handleUpload} className={styles.uploadBtn}>
                    Post
                  </div>}
                </div>
              )}

              <div className={styles.postContainer}>
                {allPosts.length === 0 && (
                  <div className={styles.emptyFeedState}>
                    <h3>No posts yet</h3>
                    <p>Be the first to share something with the community!</p>
                  </div>
                )}
                {allPosts.map((post) => {
                  const postComments = commentsMap[post._id] || [];
                  const isExpanded = expandedComments[post._id];
                  const isLoadingThisPost = loadingComments[post._id];

                  return (
                    <div key={post._id} className={styles.singleCard}>
                      <div className={styles.single_card_profile_container}>
                        <img className={styles.userProfile} src={`${BASE_URL}/${post.userId.profilePicture}`} />
                        <div className={styles.postContentArea}>
                          <p style={{ fontWeight: "bold" }}>{post.userId.name}</p>
                          <p style={{ color: "gray" }}>@ {post.userId.username}</p>
                          <p style={{ paddingTop: "1.3rem" }}>{post.body}</p>

                          {post.media && (
                            <div className={styles.singleCard_image}>
                              {post.fileType === "video" ? (
                                <video className={styles.singleCard_video} controls>
                                  <source src={`${BASE_URL}/${post.media}`} />
                                  Your browser does not support video.
                                </video>
                              ) : (
                                <img src={`${BASE_URL}/${post.media}`} />
                              )}
                            </div>
                          )}

                          {/* Like & Comment Action Bar */}
                          <div className={styles.optionContainer}>
                            <div onClick={() => handleLike(post._id)} className={styles.singleOption__optionContainer}>
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z" />
                              </svg>
                              <p>Like ({post.likes})</p>
                            </div>

                            <div onClick={() => toggleComments(post._id)} className={`${styles.singleOption__optionContainer} ${isExpanded ? styles.activeComment : ''}`}>
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                              </svg>
                              <p>Comment{postComments.length > 0 ? ` (${postComments.length})` : ''}</p>
                            </div>

                            <div onClick={() => {
                              const text = encodeURIComponent(post.body)
                              const url = encodeURIComponent(window.location.href)
                              const twitterURL = `http://twitter.com/intent/tweet?text=${text}&url=${url}`;
                              window.open(twitterURL, "blank")
                            }} className={styles.singleOption__optionContainer}>
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
                              </svg>
                            </div>
                          </div>

                          {/* Inline Comments Section */}
                          {isExpanded && (
                            <div className={styles.inlineCommentsSection}>
                              {isLoadingThisPost && (
                                <p className={styles.commentLoading}>Loading comments...</p>
                              )}

                              {!isLoadingThisPost && postComments.length === 0 && (
                                <p className={styles.noComments}>No comments yet. Be the first to comment!</p>
                              )}

                              {!isLoadingThisPost && postComments.length > 0 && (
                                <div className={styles.commentsList}>
                                  {postComments.map((comment, idx) => (
                                    <div key={comment._id || idx} className={styles.inlineComment}>
                                      <img src={`${BASE_URL}/${comment.userId?.profilePicture || 'default.jpg'}`} alt="" className={styles.commentAvatar} />
                                      <div className={styles.commentContent}>
                                        <div className={styles.commentHeader}>
                                          <span className={styles.commentName}>{comment.userId?.name}</span>
                                          <span className={styles.commentHandle}>@{comment.userId?.username}</span>
                                        </div>
                                        <p className={styles.commentBody}>{comment.body}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Comment Input */}
                              <div className={styles.inlineCommentInput}>
                                <input
                                  type="text"
                                  placeholder="Write a comment..."
                                  value={commentInputs[post._id] || ""}
                                  onChange={(e) => setCommentInputs(prev => ({ ...prev, [post._id]: e.target.value }))}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handlePostComment(post._id);
                                  }}
                                />
                                <button onClick={() => handlePostComment(post._id)} className={styles.commentSubmitBtn}>
                                  Post
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}

              </div>
            </div>
          </div>

        </DashboardLayout>
      </UserLayout>
    )
  } else {

    return (
      <UserLayout>
        <DashboardLayout>
          <h2>Loading...</h2>

        </DashboardLayout>
      </UserLayout>
    )
  }
}

export default Dashboard;

import { createAsyncThunk } from "@reduxjs/toolkit";
import clientServer from "@/config";

export const getAllPosts = createAsyncThunk(
    "post/getAllPosts",
    async (_, thunkAPI) => {
        try {
            const response = await clientServer.get("/posts");
            return thunkAPI.fulfillWithValue(response.data)
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data);
        }
    }
)
export const createPost = createAsyncThunk(
    "post/createPost",
    async (userData, thunkAPI) => {
        const { file, body } = userData;

        try {
            const formData = new FormData();
            formData.append('token', localStorage.getItem('token'));
            formData.append('body', body);
            formData.append('media', file);


            const responce = await clientServer.post("/post", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            if (responce.status === 200) {
                return thunkAPI.fulfillWithValue("post Uploaded");
            } else {
                return thunkAPI.fulfillWithValue("post not uploaded");
            }
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data);
        }
    }
)

export const deletePost = createAsyncThunk(
    "post/deletePost",
    (async (postId, thunkAPI) => {
        try {
            const response = await clientServer.delete("/delete_post", {
                data: {
                    token: localStorage.getItem("token"),
                    post_id: postId
                }
            });
            return thunkAPI.fulfillWithValue(response.data);
        } catch (err) {
            return thunkAPI.rejectWithValue("Something went wrong");
        }
    })
)


export const incrementPostLike = createAsyncThunk(
    "post/incrementLike",
    async (post, thunkAPI) => {
        try {
            const response = await clientServer.post(`/increment-post_like`, {
                post_id: post.post_id,
            })

            return thunkAPI.fulfillWithValue(response.data);
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data.message);
        }
    }

)

export const getAllComments = createAsyncThunk(
    "post/getAllComments",
    async (postData, thunkAPI) => {
        try {
            const response = await clientServer.get("/get_comments", {
                params: {
                    post_id: postData.post_id
                }

            });
            return thunkAPI.fulfillWithValue({
                Comment: response.data
            });
        } catch (err) {
            return thunkAPI.rejectWithValue("Something went wrong");
        }
    }
)
export const postComment = createAsyncThunk(
    "post/postComment",
    async (CommentData, thunkAPI) => {
        try {
            console.log({
                post_id: CommentData.post_id,
                body: CommentData.body
            })
            const response = await clientServer.post("/comment", {
                token: localStorage.getItem("token"),
                post_id: CommentData.post_id,
                commentBody: CommentData.body
            });
            return thunkAPI.fulfillWithValue(response.data)
        } catch (err) {
            return thunkAPI.rejectWithValue("Something went wrong");
        }
    }
)

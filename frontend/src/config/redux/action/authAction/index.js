import { createAsyncThunk } from "@reduxjs/toolkit";
import clientServer from "@/config";

export const loginUser = createAsyncThunk(
    "user/login",
    async (User, thunkAPI) => {
        try {
            const response = await clientServer.post("/login", {
                email: User.email,
                password: User.password
            });
            if (response.data.token) {
                localStorage.setItem("token", response.data.token);
            }
            else {
                return thunkAPI.rejectWithValue({ message: "token not provided" });
            }

            return thunkAPI.fulfillWithValue(response.data.token);
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data);
        }
    }
)
export const registerUser = createAsyncThunk(
    "user/register",
    async (user, thunkAPI) => {
        try {
            await clientServer.post("/register", {
                username: user.username,
                password: user.password,
                email: user.email,
                name: user.name
            });

            const loginResponse = await clientServer.post("/login", {
                email: user.email,
                password: user.password
            });

            if (loginResponse.data.token) {
                localStorage.setItem("token", loginResponse.data.token);
                return thunkAPI.fulfillWithValue(loginResponse.data.token);
            }

            return thunkAPI.rejectWithValue({ message: "Registration succeeded but login failed" });
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response?.data || { message: "Registration failed" });
        }
    }
)



export const getAboutUser = createAsyncThunk(
    "user/getAboutUser",
    async (user, thunkAPI) => {
        try {
            const response = await clientServer.get("/get_user_and_profile", {
                params: {
                    token: user.token
                }
            })
            return thunkAPI.fulfillWithValue(response.data);
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.User);
        }
    }
)


export const getAllUsers = createAsyncThunk(
    "user/getAllUsers",
    async (_, thunkAPI) => {
        try {
            const responce = await clientServer.get("/user/get_all_user_profiles");

            return thunkAPI.fulfillWithValue(responce.data)
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.User);
        }
    }
)


export const sendConnectionRequest = createAsyncThunk(
    "user/sendConnectiopnRequest",
    async (user, thunkAPI) => {
        try {
            const response = await clientServer.post("/user/send_connection_request", {
                token: user.token,
                connectionId: user.user_id,
            })
            return thunkAPI.fulfillWithValue(response.data);
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data.message);
        }
    }
)

export const getConnectionrequest = createAsyncThunk(
    "user/getConnectionrequest",
    async (user, thunkAPI) => {
        try {
            const response = await clientServer.get("/user/what_are_my_connections", {
                params: {
                    token: user.token,
                }
            })
            return thunkAPI.fulfillWithValue(response.data);
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data.message);
        }
    }
)


export const getMyConnectionRequests = createAsyncThunk(
    "user/getMyConnectionRequests",
    async (user, thunkAPI) => {
        try {
            const response = await clientServer.get("/user/get_my_connection_requests", {
                params: {
                    token: user.token,
                }
            })

            return thunkAPI.fulfillWithValue(response.data.connectionRequests);

        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data.message);
        }
    }
)


export const AcceptConnection = createAsyncThunk(
    "user/AcceptConnection",
    async (user, thunkAPI) => {
        try {
            const responce = await clientServer.post("/user/accept_connection_request", {
                token: user.token,
                connection_id: user.connectionId,
                action_type: user.action
            });

            return thunkAPI.fulfillWithValue(responce.data);
        } catch (err) {
            return thunkAPI.rejectWithValue(err.response.data.message);
        }
    }
)
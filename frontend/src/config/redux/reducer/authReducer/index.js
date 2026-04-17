import { createSlice } from "@reduxjs/toolkit"
import { getAboutUser, getAllUsers, getConnectionrequest, getMyConnectionRequests, loginUser, registerUser } from "../../action/authAction"

const initialState = {
  user: [],
  isError: false,
  isSuccess: false,
  isLoding: false,
  loggedIn: false,
  message: "",
  isTokenThere: false,
  profileFetched: false,
  connections: [],
  connectionRequest: [],
  all_users: [],
  all_profiles_fetched: false
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    reset: () => initialState,
    handleLoginUser: (state) => {
      state.message = "hello"
    },
    emptyMessage: (state) => {
      state.message = ""
    },
    setTokenIsThere: (state) => {
      state.isTokenThere = true
    },
    setTokenIsNotThere: (state) => {
      state.isTokenThere = false
    }
  },

  extraReducers: (builder) => {
    builder.addCase(loginUser.pending, (state) => {
      state.isLoding = true;
      state.message = "locking the door..."
    })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoding = false;
        state.isError = false;
        state.isSuccess = true;
        state.loggedIn = true;
        state.message = "Login is Successful"

      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoding = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoding = true;
        state.message = "Registing You..."
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoding = false;
        state.isError = false;
        state.isSuccess = true;
        state.loggedIn = true;
        state.message = {
          message: "Registration is Successful, please login",
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoding = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getAboutUser.fulfilled, (state, action) => {
        state.isLoding = false;
        state.isError = false;
        state.profileFetched = true;
        state.user = action.payload.profile;
        if (action.payload.connections !== undefined) {
          state.connections = action.payload.connections;
        }
        if (action.payload.connectionRequest !== undefined) {
          state.connectionRequest = action.payload.connectionRequest;
        }
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.isLoding = false;
        state.isError = false;
        state.all_users = action.payload.profiles;
        state.all_profiles_fetched = true;
      })
      .addCase(getConnectionrequest.fulfilled, (state, action) => {
        state.connections = action.payload
      })
      .addCase(getConnectionrequest.rejected, (state, action) => {
        state.message = action.payload
      })
      .addCase(getMyConnectionRequests.fulfilled, (state, action) => {
        state.connectionRequest = action.payload;
      })
      .addCase(getMyConnectionRequests.rejected, (state, action) => {
        state.message = action.payload
      })
  }
})








export const { reset, emptyMessage, setTokenIsNotThere, setTokenIsThere } = authSlice.actions;


export default authSlice.reducer
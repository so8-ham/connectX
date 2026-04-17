import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from "next/router";
import UserLayout from "@/layout/userLayout";
import { loginUser, registerUser } from '../../config/redux/action/authAction';
import { emptyMessage } from '@/config/redux/reducer/authReducer';
import styles from "./style.module.css";
const LoginComponent = () => {
  const authState = useSelector((state) => state.auth);
  const [userLoginMethod, setUserLoginMethod] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const [username, setusername] = useState("");
  const [name, setname] = useState("");
  useEffect(() => {
    if (authState.loggedIn) {
      router.push("/dashboard");
    }
  }, [authState.loggedIn]);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      router.push("/dashboard");
    }
  }, []);


  useEffect(() => {
    dispatch(emptyMessage());
  }, [userLoginMethod])

  const handleRegister = () => {
    dispatch(registerUser({ username, password, email, name }))
  }


  const handleLogin = () => {
    dispatch(loginUser({ email, password }));
  }


  return (
    <UserLayout >
      <div className={styles.container}>
        <div className={styles.Cardcontainer}>
          <div className={styles.Cardcontainer_left}>
            <p className={styles['Card_left-heading']}>{userLoginMethod ? "Sign In" : "Sign Up"}</p>
            <p style={{ color: authState.isError ? "red" : "green" }}>{typeof authState.message === 'object' ? authState.message.message : authState.message}</p>

            <div className={styles.inputContainer}>
              {!userLoginMethod && <div className={styles.inputRow}>
                <input onChange={(e) => setusername(e.target.value)} className={styles.inputField} type="text" placeholder='Username' />
                <input onChange={(e) => setname(e.target.value)} className={styles.inputField} type="text" placeholder='Name' />
              </div>}
              <input onChange={(e) => setemail(e.target.value)} className={styles.inputField} type="email" placeholder='Email' />

              <input onChange={(e) => setpassword(e.target.value)} className={styles.inputField} type="password" placeholder='Password' />

              <div onClick={() => {
                if (userLoginMethod) {
                  handleLogin()
                } else {
                  handleRegister();
                }
              }} className={styles.buttonwithOutline}>
                <p>{userLoginMethod ? "Sign In" : "Sign Up"}</p>
              </div>
            </div>
          </div>

          <div className={styles.Cardcontainer_right}>

            {userLoginMethod ? <p>Dont have an Account?</p> : <p>Already have an Account</p>}
            <div onClick={() => {
              setUserLoginMethod(!userLoginMethod)
            }} className={styles.buttonwithOutline} style={{ color: "black", textAlign: 'center' }}>
              <p >{userLoginMethod ? "Sign Up" : "Sign In"}</p>
            </div>


          </div>

        </div>
      </div>



    </UserLayout>
  )
}

export default LoginComponent
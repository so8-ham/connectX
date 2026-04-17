import React from 'react'
import styles from "./styles.module.css"
import { useRouter } from "next/router";
import { useSelector, useDispatch } from 'react-redux';
import { reset } from '@/config/redux/reducer/authReducer';
const Navbar = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth)


  return (
    <div className={styles.container}>
      <nav className={styles.navbar}>

        <h1 style={{ cursor: "pointer" }} onClick={() => {
          router.push("/");
        }}>Pro Connect</h1>
        <div className={styles.navbarOptionContainer}>

          {authState?.profileFetched && authState?.user?.userId && (
            <div className={styles.userMenu}>
              <p className={styles.greeting}>Hey, {authState.user.userId.name}</p>
              <button
                type="button"
                className={styles.linkButton}
                onClick={() => router.push("/profile")}
              >
                Profile
              </button>
              <button
                type="button"
                className={styles.logoutBtn}
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("token");
                  }
                  dispatch(reset());
                  router.push("/login");
                }}
              >
                Logout
              </button>
            </div>
          )}
          {!authState?.profileFetched && (
            <div onClick={() => {
              router.push("/login");
            }} className={styles.buttonjoin}>
              <p>Be a part</p>
            </div>
          )}

        </div>



      </nav>
    </div>
  )
}

export default Navbar
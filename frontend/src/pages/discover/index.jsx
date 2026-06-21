import React, { useEffect } from 'react'
import { getAllUsers } from "@/config/redux/action/authAction"
import DashboardLayout from '@/layout/DashboardLayout'
import UserLayout from "@/layout/userLayout";
import { useDispatch, useSelector } from 'react-redux'
import { BASE_URL } from '@/config';
import styles from "./index.module.css"
import { useRouter } from 'next/router';

export default function DiscoverPage() {

  const authState = useSelector((state) => state.auth)
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => {
    if (!authState.all_profiles_fetched) {
      dispatch(getAllUsers());
    }
  }, [dispatch, authState.all_profiles_fetched]);

  return (
    <UserLayout>
      <DashboardLayout>
        <div>
          <h1>Discover People</h1>
          <p className={styles.subtitle}>Click a profile to view details, connect, and download their resume.</p>
          <div className={styles.allUserProfile}>
            {authState.all_profiles_fetched && authState.all_users
              .filter((user) => user.userId?._id !== authState.user?.userId?._id)
              .map((user) => {
              return (
                <div onClick={() => {
                  router.push(`/view_profile/${user.userId.username}`)
                }} key={user._id} className={styles.usercard}>
                  <img className={styles.userCard__image} src={`${BASE_URL}/${user.userId.profilePicture}`} alt='profile' />
                  <div>
                    <h1>{user.userId.name}</h1>
                    <p>{user.userId.username}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </DashboardLayout>
    </UserLayout>
  )
}

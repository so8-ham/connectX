import { useEffect } from "react";
import { useRouter } from "next/router";

const ProfileRedirect = () => {
  const router = useRouter();
  const { username } = router.query;

  useEffect(() => {
    if (username) {
      router.replace(`/view_profile/${username}`);
    }
  }, [username, router]);

  return null;
};

export default ProfileRedirect;

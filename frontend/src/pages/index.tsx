import styles from "@/styles/Homemodule.module.css";
import { useRouter } from "next/router";
import UserLayout from "@/layout/userLayout";

export default function Home() {


  const router = useRouter();
  return (
    <UserLayout >

      <div className={styles.container}>
        <div className={styles.mainContainer}>

          <div className={styles.mainContainer_left}>

            <p>Connect with friends without Exaggeration</p>
            <p>A True social media Platform, with stories no blufs.</p>
            <div onClick={() => {
              router.push("/login");
            }} className={styles.buttonjoin}>
              <p>Join Now</p>
            </div>
          </div>
          <div className={styles.mainContainer_right}>
            <img src="https://static.vecteezy.com/system/resources/previews/012/697/230/non_2x/intranet-internet-network-connection-technology-to-share-confidential-company-information-in-template-hand-drawn-cartoon-flat-illustration-vector.jpg" alt="connection" className={styles.img} />

          </div>



        </div>
      </div>


    </UserLayout>
  );
}

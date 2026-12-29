import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import styles from "../../auth.module.css";

export default function SignInPage() {
  return (
    <div className={styles.page}>
      <Suspense>
        <SignIn />
      </Suspense>
    </div>
  );
}

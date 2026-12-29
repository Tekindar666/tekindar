import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import styles from "../../auth.module.css";

export default function SignUpPage() {
  return (
    <div className={styles.page}>
      <Suspense>
        <SignUp />
      </Suspense>
    </div>
  );
}

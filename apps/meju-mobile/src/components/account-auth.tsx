import { Loading } from "@tekindar/styles";
import { isRunningInExpoGo } from "expo";
import { lazy, Suspense } from "react";
import { useAppLocale } from "../locale-context";

export type AccountAuthProps = { isSignedIn: boolean };

// Loading native components eagerly would crash Expo Go before it can show Settings.
const AuthControls = lazy(
  isRunningInExpoGo()
    ? () => import("./hosted-account-auth")
    : () => import("./native-account-auth"),
);

export function AccountAuth(props: AccountAuthProps) {
  const { m } = useAppLocale();
  return (
    <Suspense fallback={<Loading label={m.loadingAccount} />}>
      <AuthControls {...props} />
    </Suspense>
  );
}

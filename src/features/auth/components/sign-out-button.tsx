import { logout } from "../api/auth-actions";
import { SignOutSubmit } from "./sign-out-submit";

export function SignOutButton() {
  return (
    <form action={logout}>
      <SignOutSubmit />
    </form>
  );
}

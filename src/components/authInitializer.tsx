import { getAuth } from "@/lib/authStorage";
import { useAppDispatch } from "@/store/hooks";
import { loginSuccess, completeInitialization } from "@/store/slices/authSlice";
import { useEffect } from "react";

export const AuthIntializer = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const auth = getAuth();

    if (!auth) {
      dispatch(completeInitialization());
      return;
    }

    dispatch(loginSuccess({ user: auth.user, accessToken: auth.accessToken }));
  }, [dispatch]);

  return null;
};

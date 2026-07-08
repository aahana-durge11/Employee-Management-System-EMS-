import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { message } from "antd";
import { useNavigate } from "react-router-dom";

import { authService } from "../services/authService";
import { setCredentials, logout as logoutAction } from "../redux/slices/authSlice";

export function useLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ username, password }) => authService.login(username, password),
    onSuccess: (data) => {
      dispatch(setCredentials({ token: data.access_token, user: data.user }));
      message.success(`Welcome back, ${data.user.username}!`);
      navigate("/dashboard");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Invalid username or password");
    },
  });
}

export function useLogout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return () => {
    dispatch(logoutAction());
    navigate("/login");
  };
}

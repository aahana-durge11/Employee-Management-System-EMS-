import { Form, Input, Button, Card, Alert } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { useLogin } from "../hooks/useAuth";

const DEMO_ACCOUNTS = [
  { role: "Admin", username: "admin", password: "Admin@123" },
  { role: "HR", username: "hr_manager", password: "Hr@12345" },
  { role: "Manager", username: "dept_manager", password: "Manager@123" },
  { role: "Employee", username: "employee1", password: "Employee@123" },
];

export default function Login() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const loginMutation = useLogin();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md px-4">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-brand-700 dark:text-brand-500">IndusNext EMS</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Employee Management System</p>
        </div>

        <Card className="shadow-lg">
          <Form layout="vertical" onFinish={(values) => loginMutation.mutate(values)}>
            <Form.Item name="username" label="Username" rules={[{ required: true }]}>
              <Input prefix={<UserOutlined className="text-slate-400" />} placeholder="Enter username" size="large" />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true }]}>
              <Input.Password
                prefix={<LockOutlined className="text-slate-400" />}
                placeholder="Enter password"
                size="large"
              />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={loginMutation.isPending}
              className="bg-brand-600"
            >
              Sign In
            </Button>
          </Form>
        </Card>

        <Alert
          className="mt-4"
          type="info"
          showIcon
          message="Demo Accounts (dummy authentication)"
          description={
            <ul className="mt-1 space-y-0.5 text-xs">
              {DEMO_ACCOUNTS.map((acc) => (
                <li key={acc.username}>
                  <strong>{acc.role}:</strong> {acc.username} / {acc.password}
                </li>
              ))}
            </ul>
          }
        />
      </div>
    </div>
  );
}

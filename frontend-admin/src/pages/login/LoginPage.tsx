import React, { useState } from "react";
import type { FormProps } from "antd";
import { Button, Form, Input, Spin, Typography, message } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client";

const { Title } = Typography;
type FieldType = {
  username?: string;
  password?: string;
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    setLoading(true);
    try {
      const res = await api.post("/login", {
        email: values.username?.trim(),
        password: values.password,
      });
      const token = res.data.accessToken;
      localStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      message.success("Přihlášení úspěšné");
      navigate("/");
    } catch {
      setLoading(false);

      message.error("Neplatné přihlašovací údaje");
    }
  };

  return (
    <div
      style={{
        textAlign: "center",
        paddingInline: window.innerWidth < 768 ? 20 : 150,
        backgroundColor: window.innerWidth < 768 ? "#C1E6F5" : "#efefef",
        height: "100vh",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        className="items"
        style={{
          backgroundColor: "#efefef",
          padding: "8px",
          borderRadius: "8px",
        }}
      >
        <Title
          level={2}
          style={{ marginBottom: window.innerWidth < 768 ? 20 : 50 }}
        >
          Přihlášení do administrace
        </Title>
        <Form
          name="login"
          style={{ maxWidth: 400, margin: "0 auto" }}
          onFinish={onFinish}
        >
          <Form.Item<FieldType>
            layout="vertical"
            label="E-mail:"
            name="username"
            rules={[
              {
                required: true,
                message: "Zadejte svůj přihlašovací e-mail!",
              },
              {
                type: "email",
                message: "Zadejte platný e-mail!",
              },
              {
                max: 50,
                message: "E-mail může mít maximálně 50 znaků.",
              },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="E-mail"
              style={{ fontSize: "16px" }}
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item<FieldType>
            layout="vertical"
            label="Heslo:"
            name="password"
            rules={[{ required: true, message: "Zadejte své heslo!" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              type="password"
              placeholder="Heslo"
              style={{ fontSize: "16px" }}
              autoComplete="current-password"
            />
          </Form.Item>
          <Form.Item label={null}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={loading}
            >
              Přihlásit se
            </Button>
          </Form.Item>
          {loading && <Spin size="large" />}
        </Form>
      </div>
    </div>
  );
};

export default LoginPage;

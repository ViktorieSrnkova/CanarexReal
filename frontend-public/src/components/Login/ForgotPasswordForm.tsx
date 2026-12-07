import { useState } from "react";
import { api } from "../../api/axios";
import { useT } from "../../i18n";
import type { AuthMode } from "./AuthModal";
import Button from "../General/Button";
import { z } from "zod";
type Props = {
  onSwitch: (mode: AuthMode) => void;
};

type FormState = {
  email: string;
};

function ForgotPasswordForm({ onSwitch }: Props) {
  const t = useT();
  const forgotPasswordSchema = z.object({
    email: z.email(t("form.emailErr")).min(1, t("form.required")).max(50),
  });
  const [form, setForm] = useState<FormState>({
    email: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setError(null);
    setSuccess(null);

    const result = forgotPasswordSchema.safeParse(form);

    if (!result.success) {
      setError(t("form.emailErr"));
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/forgot-password", {
        email: result.data.email,
      });

      setSuccess(t("forgot.success"));

      setTimeout(() => onSwitch("login"), 2000);
    } catch {
      setError(t("forgot.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-card">
      <h2> {t("forgot.title")}</h2>

      <form onSubmit={handleSubmit} className="login-form" noValidate>
        <label>
          {t("forgot.email")}
          <input
            type="email"
            name="email"
            maxLength={50}
            value={form.email}
            onChange={handleChange}
            placeholder={t("forgot.email")}
            required
            autoComplete="username"
          />
        </label>

        {success && <p style={{ color: "green" }}>{success}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <Button
          variant="secondary"
          className="submit-button"
          type="submit"
          disabled={loading}
        >
          {loading ? t("general.loading") : t("forgot.submit")}
        </Button>
      </form>
      <div className="login-link">
        <button
          className="link-button"
          type="button"
          onClick={() => onSwitch("login")}
        >
          {t("forgot.back")}
        </button>
      </div>
    </div>
  );
}

export default ForgotPasswordForm;

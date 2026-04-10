import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserPlus, Mail, Lock, User, CloudSun } from "lucide-react";
import { registerUser } from "@/lib/auth-store";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) {
      setError("Please fill all fields");
      return;
    }
    const result = registerUser({ name, email, password, gender });
    if (result.success) {
      navigate("/login");
    } else {
      setError(result.error || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 animate-slide-up">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <CloudSun size={36} className="text-primary animate-float" />
          </div>
          <h1 className="text-3xl font-bold text-gradient">{t("appName")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("tagline")}</p>
        </div>

        <div className="flex justify-center">
          <LanguageSelector />
        </div>

        <div className="glass-card p-6">
          <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
            <UserPlus size={20} className="text-primary" />
            {t("register")}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">{t("name")}</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input w-full pl-10 text-foreground placeholder:text-muted-foreground"
                  placeholder={t("name")}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">{t("email")}</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full pl-10 text-foreground placeholder:text-muted-foreground"
                  placeholder={t("email")}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">{t("password")}</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full pl-10 text-foreground placeholder:text-muted-foreground"
                  placeholder={t("password")}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">{t("gender")}</label>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg cursor-pointer border transition-all ${
                  gender === "male" ? "border-primary bg-primary/10 text-primary" : "border-border bg-secondary/30 text-muted-foreground"
                }`}>
                  <input type="radio" name="gender" value="male" checked={gender === "male"} onChange={() => setGender("male")} className="sr-only" />
                  <span className="text-xl">👦</span>
                  <span className="text-sm font-medium">{t("male")}</span>
                </label>
                <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg cursor-pointer border transition-all ${
                  gender === "female" ? "border-primary bg-primary/10 text-primary" : "border-border bg-secondary/30 text-muted-foreground"
                }`}>
                  <input type="radio" name="gender" value="female" checked={gender === "female"} onChange={() => setGender("female")} className="sr-only" />
                  <span className="text-xl">👧</span>
                  <span className="text-sm font-medium">{t("female")}</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:opacity-90"
            >
              {t("createAccount")}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-4">
            {t("alreadyHaveAccount")}{" "}
            <Link to="/login" className="text-primary hover:underline font-medium">{t("login")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

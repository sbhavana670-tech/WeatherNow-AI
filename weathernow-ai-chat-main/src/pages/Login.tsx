import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LogIn, Mail, Lock, CloudSun, PartyPopper } from "lucide-react";
import { loginUser } from "@/lib/auth-store";
import { useLanguage } from "@/contexts/LanguageContext";
import { speakText } from "@/hooks/use-speech";
import { voiceLangs } from "@/lib/translations";
import LanguageSelector from "@/components/LanguageSelector";
import AnimatedAssistant from "@/components/AnimatedAssistant";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ name: string; gender: "male" | "female" } | null>(null);
  const navigate = useNavigate();
  const { t, language } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = loginUser(email, password);
    if (result.success && result.user) {
      setSuccess({ name: result.user.name, gender: result.user.gender });
      const msg = `${t("loginSuccess")}, ${result.user.name}!`;
      speakText(msg, { enabled: true, gender: result.user.gender, language });
      setTimeout(() => navigate("/"), 3000);
    } else {
      setError(result.error || "Login failed");
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-6">
        <div className="text-center animate-slide-up">
          <PartyPopper size={48} className="text-accent mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {t("loginSuccess")}! 🎉
          </h1>
          <p className="text-lg text-secondary-foreground">{t("welcomeBack")}, {success.name}!</p>
        </div>
        <AnimatedAssistant
          gender={success.gender}
          message={`${t("hiThere")}, ${success.name}! ${t("imYourAssistant")}`}
        />
        <div className="flex gap-1 mt-4">
          <span className="w-2 h-2 rounded-full bg-primary animate-typing-dot-1" />
          <span className="w-2 h-2 rounded-full bg-primary animate-typing-dot-2" />
          <span className="w-2 h-2 rounded-full bg-primary animate-typing-dot-3" />
        </div>
        <p className="text-xs text-muted-foreground">Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 animate-slide-up">
        <div className="text-center">
          <CloudSun size={36} className="text-primary animate-float mx-auto mb-2" />
          <h1 className="text-3xl font-bold text-gradient">{t("appName")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("tagline")}</p>
        </div>

        <div className="flex justify-center">
          <LanguageSelector />
        </div>

        <div className="glass-card p-6">
          <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
            <LogIn size={20} className="text-primary" />
            {t("login")}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:opacity-90"
            >
              {t("login")}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-4">
            {t("dontHaveAccount")}{" "}
            <Link to="/register" className="text-primary hover:underline font-medium">{t("register")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

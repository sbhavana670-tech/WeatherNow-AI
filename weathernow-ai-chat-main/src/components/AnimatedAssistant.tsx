import boyImg from "@/assets/boy-assistant.png";
import girlImg from "@/assets/girl-assistant.png";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  gender: "male" | "female";
  message?: string;
}

export default function AnimatedAssistant({ gender, message }: Props) {
  const { t } = useLanguage();
  const img = gender === "male" ? boyImg : girlImg;

  return (
    <div className="flex items-end gap-4 animate-slide-up">
      <div className="shrink-0">
        <img
          src={img}
          alt={gender === "male" ? "Boy assistant" : "Girl assistant"}
          width={100}
          height={100}
          className="animate-float drop-shadow-lg"
        />
      </div>
      {message && (
        <div className="glass-card px-4 py-3 text-sm text-foreground max-w-xs relative">
          <div className="absolute -left-2 bottom-4 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-card border-b-8 border-b-transparent" />
          {message}
        </div>
      )}
    </div>
  );
}

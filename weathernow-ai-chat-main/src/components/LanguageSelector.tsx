import { Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { languageNames, type Language } from "@/lib/translations";

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Globe size={16} className="text-muted-foreground" />
      <div className="flex rounded-lg overflow-hidden border border-border">
        {(Object.entries(languageNames) as [Language, string][]).map(([code, name]) => (
          <button
            key={code}
            onClick={() => setLanguage(code)}
            className={`px-3 py-1.5 text-xs font-medium transition-all ${
              language === code
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

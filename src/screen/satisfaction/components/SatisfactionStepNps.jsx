import { ArrowRight, ArrowLeft, SkipForward, Sparkles, Check } from 'lucide-react';
import Button from '../../../globalComponents/ui/Button';

const NPS_OPTIONS = Array.from({ length: 11 }, (_, score) => {
  let color = '#dc2626'; // Rouge (0-3)
  if (score >= 4 && score <= 6) color = '#ea580c'; // Orange (4-6)
  else if (score >= 7 && score <= 8) color = '#d97706'; // Ambre (7-8)
  else if (score >= 9) color = '#16a34a'; // Vert (9-10)
  return { score, color };
});

const NPS_MESSAGES = {
  detracteur: {
    badge: "À corriger",
    text: "Merci pour votre sincérité. Nous prenons vos retours très au sérieux.",
    color: "#dc2626",
    bg: "#fef2f2",
  },
  passif: {
    badge: "Encourageant",
    text: "Merci ! Nous continuons de travailler pour vous offrir un service 5 étoiles.",
    color: "#d97706",
    bg: "#fffbeb",
  },
  promoteur: {
    badge: "Formidable ! 🎉",
    text: "Un immense merci pour votre recommandation et votre confiance !",
    color: "#16a34a",
    bg: "#f0fdf4",
  },
};

function getNpsFeedback(score) {
  if (score === null || score === undefined) return null;
  if (score <= 6) return NPS_MESSAGES.detracteur;
  if (score <= 8) return NPS_MESSAGES.passif;
  return NPS_MESSAGES.promoteur;
}

/**
 * Étape 3 : Recommandation (NPS de 0 à 10)
 * - Centré au milieu de la hauteur
 * - Boutons généreux et tactiles (0 à 10 sur une ligne sur desktop)
 * - Réaction visuelle immédiate au choix
 * - Zéro scroll
 */
export default function SatisfactionStepNps({
  npsNote,
  setNpsNote,
  onBack,
  onNext,
  theme,
  hideActions = false,
}) {
  const feedback = getNpsFeedback(npsNote);

  return (
    <div className="h-full w-full flex flex-col justify-center items-center overflow-hidden select-none px-2 my-auto">
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center space-y-5 sm:space-y-6">
        {/* ── 1. En-tête centré ── */}
        <div className="text-center shrink-0">
          <h3 className="text-base sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Recommanderiez-vous notre banque à un ami ?
          </h3>
          {/* Espace préservé sans le sous-titre */}
          <div className="h-5 sm:h-6" aria-hidden="true" />
        </div>

        {/* ── 2. Grille des 11 notes (0 à 10) ── */}
        <div className="w-full">
          <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5 sm:gap-2">
            {NPS_OPTIONS.map((opt) => {
              const isSelected = npsNote === opt.score;
              return (
                <button
                  key={opt.score}
                  type="button"
                  onClick={() => setNpsNote(opt.score)}
                  style={
                    isSelected
                      ? {
                          backgroundColor: opt.color,
                          boxShadow: `0 8px 20px -4px ${opt.color}60`,
                        }
                      : {}
                  }
                  className={`h-11 sm:h-13 md:h-14 rounded-2xl border-2 text-sm sm:text-base md:text-lg font-black transition-all duration-200 cursor-pointer flex items-center justify-center select-none ${
                    isSelected
                      ? 'text-white border-transparent scale-108 sm:scale-110 shadow-lg z-10'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:scale-105 shadow-2xs'
                  }`}
                >
                  {opt.score}
                </button>
              );
            })}
          </div>

          {/* Échelle explicative sous les boutons */}
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-extrabold mt-2 px-1">
            <span className="text-rose-600 flex items-center gap-1">
              <span>← 0</span>
              <span className="font-semibold text-slate-400">Pas du tout probable</span>
            </span>
            <span className="text-emerald-700 flex items-center gap-1">
              <span className="font-semibold text-slate-400">Très probable</span>
              <span>10 →</span>
            </span>
          </div>
        </div>

        {/* ── 3. Réaction visuelle au clic (l'avis parle) ── */}
        {feedback && (
          <div
            className="w-full max-w-md mx-auto p-2.5 sm:p-3 rounded-2xl border text-center shadow-2xs animate-in fade-in-50 zoom-in-95 duration-200"
            style={{ backgroundColor: feedback.bg, borderColor: `${feedback.color}35` }}
          >
            <div className="flex items-center justify-center gap-2">
              <span
                className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: feedback.color }}
              >
                {feedback.badge}
              </span>
              <p className="text-xs sm:text-[13px] font-bold text-slate-800">
                {feedback.text}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Actions de secours (si non gérées par le footer parent) */}
      {!hideActions && (
        <div className="flex items-center gap-3 pt-4 w-full max-w-xl mx-auto shrink-0">
          <Button
            type="button"
            size="md"
            variant="secondary"
            iconStart={ArrowLeft}
            onClick={onBack}
            className="font-bold text-xs cursor-pointer px-4"
          >
            Retour
          </Button>
          <Button
            type="button"
            size="md"
            variant="secondary"
            iconStart={SkipForward}
            onClick={onNext}
            className="font-bold text-xs cursor-pointer px-4"
          >
            Passer
          </Button>
          <Button
            type="button"
            size="md"
            variant="primary"
            primaryColor={theme?.colors?.primary || '#008056'}
            iconEnd={ArrowRight}
            onClick={onNext}
            disabled={npsNote === null}
            className="flex-1 font-bold text-xs cursor-pointer"
          >
            Continuer
          </Button>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Angry, Frown, Meh, Smile, Laugh, Loader2, ArrowRight, Check } from 'lucide-react';
import StepActions from '../../../components/StepActions';
import { resolveSatisfactionImageUrl } from '../../../services/satisfactionService';
import { DEFAULT_PRIMARY_COLOR } from '../../../theme/themes';

// Paroles visuelles & animations selon chaque niveau de sentiment (1..5)
const EMOTICON_SPEECH = {
  1: {
    quote: "Aïe, nous en sommes sincèrement navrés !",
    prompt: "Dites-nous ce qui n'a pas été pour que nous puissions corriger cela :",
    animationClass: "animate-speak-shake",
    emojiTag: "⚠️",
  },
  2: {
    quote: "Oups, nous prenons note de votre déception !",
    prompt: "Que pouvons-nous faire pour améliorer votre expérience ?",
    animationClass: "animate-speak-shake",
    emojiTag: "💬",
  },
  3: {
    quote: "Merci ! Votre avis neutre nous aide à progresser.",
    prompt: "Avez-vous une suggestion pour rendre notre service encore meilleur ?",
    animationClass: "animate-speak-pulse",
    emojiTag: "👌",
  },
  4: {
    quote: "Merci beaucoup pour votre confiance !",
    prompt: "Qu'avez-vous particulièrement apprécié lors de votre visite ?",
    animationClass: "animate-speak-bounce",
    emojiTag: "👏",
  },
  5: {
    quote: "Génial ! Toute l'équipe vous remercie chaleureusement ! 🎉",
    prompt: "Partagez ce qui a rendu votre expérience exceptionnelle :",
    animationClass: "animate-speak-bounce",
    emojiTag: "✨",
  },
};

/**
 * Mappe l'ordre d'une émoticône (qu'il y en ait 5, 7 ou 10) vers une échelle de sentiment 1..5
 */
function getSpeechForEmoticon(satis, totalCount = 5) {
  if (!satis) return EMOTICON_SPEECH[3];
  const count = Math.max(totalCount, 1);
  if (count <= 5) {
    return EMOTICON_SPEECH[satis.satisOrdre] || EMOTICON_SPEECH[Math.min(5, Math.max(1, satis.satisOrdre))] || EMOTICON_SPEECH[3];
  }
  // Normalisation dynamique pour 6 à 10 émoticônes
  const ratio = (Number(satis.satisOrdre || 1) - 1) / (count - 1);
  const bucket = Math.min(5, Math.max(1, Math.round(ratio * 4) + 1));
  return EMOTICON_SPEECH[bucket] || EMOTICON_SPEECH[3];
}

/**
 * Mappe l'ordre d'une émoticône (qu'il y en ait 5, 7 ou 10) vers une échelle de sentiment 1..5
 */
function getEmoticonBucket(order, totalCount = 5) {
  const count = Math.max(totalCount, 1);
  if (count <= 5) {
    return Math.min(5, Math.max(1, Number(order) || 1));
  }
  // Normalisation dynamique pour 6 à 10 émoticônes
  const ratio = (Number(order || 1) - 1) / (count - 1);
  return Math.min(5, Math.max(1, Math.round(ratio * 4) + 1));
}

/** Visage lucide selon le niveau de sentiment (1..5) */
function EmoticonGlyph({ bucket = 3, className = '', color }) {
  const style = { color };
  switch (bucket) {
    case 1:
      return <Angry className={className} style={style} />;
    case 2:
      return <Frown className={className} style={style} />;
    case 4:
      return <Smile className={className} style={style} />;
    case 5:
      return <Laugh className={className} style={style} />;
    default:
      return <Meh className={className} style={style} />;
  }
}

/**
 * Visuel de l'émoticône avec réaction visuelle animée (« parle de façon visuelle »)
 * S'adapte dynamiquement si le BackOffice envoie 5 ou 10 émoticônes.
 */
function EmoticonVisual({ satis, isSelected, isLarge, isCompactSet, totalCount }) {
  const [imgError, setImgError] = useState(false);
  const satisColor = satis.satisColor || '#64748b';
  const imgUrl = resolveSatisfactionImageUrl(satis.satisImageUrl);
  const bucket = getEmoticonBucket(satis.satisOrdre, totalCount);
  const speech = getSpeechForEmoticon(satis, totalCount);

  // Tailles adaptatives : calculées selon le mode (5 ou 10 émoticônes) et avant/après clic
  let sizeClass = 'w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 p-2';
  let iconSizeClass = 'w-8 h-8 sm:w-10 sm:h-10';

  if (isCompactSet) {
    // Mode 10 émoticônes : dimensions calibrées pour tenir sur une ou deux rangées nettes
    sizeClass = isLarge
      ? 'w-12 h-12 sm:w-14 sm:h-14 md:w-15 md:h-15 p-1.5 sm:p-2'
      : 'w-10 h-10 sm:w-12 sm:h-12 p-1.5';
    iconSizeClass = isLarge ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-6 h-6 sm:w-7 sm:h-7';
  } else if (isLarge) {
    // Mode standard 5 émoticônes avant le clic : grand format chaleureux
    sizeClass = 'w-18 h-18 sm:w-20 sm:h-20 md:w-22 md:h-22 p-2.5 sm:p-3';
    iconSizeClass = 'w-10 h-10 sm:w-12 sm:h-12';
  }

  return (
    <div className="relative flex items-center justify-center">
      {/* Halo d'ondes sonores / parole visuelle en arrière-plan quand sélectionné */}
      {isSelected && (
        <span
          className="absolute inset-0 rounded-full animate-ping opacity-25"
          style={{ backgroundColor: satisColor }}
        />
      )}

      {/* Conteneur principal de l'émoticône */}
      <div
        className={`relative ${sizeClass} rounded-full flex items-center justify-center transition-all duration-300 ease-out select-none ${
          isSelected
            ? `${speech.animationClass} shadow-lg ring-3 ring-offset-2 scale-105`
            : 'group-hover:scale-110 group-hover:-translate-y-1'
        }`}
        style={{
          backgroundColor: satis.satisColorSec || '#f8fafc',
          boxShadow: isSelected ? `0 10px 22px -6px ${satisColor}60` : undefined,
          // @ts-ignore
          '--tw-ring-color': isSelected ? satisColor : 'transparent',
        }}
      >
        {imgUrl && !imgError ? (
          <img
            src={imgUrl}
            alt={satis.satisLib}
            onError={() => setImgError(true)}
            className="w-full h-full object-contain drop-shadow-sm select-none pointer-events-none"
          />
        ) : (
          <EmoticonGlyph
            bucket={bucket}
            className={`${iconSizeClass} transition-transform`}
            color={satisColor}
          />
        )}

        {/* Coche de validation discrète en haut à droite */}
        {isSelected && (
          <span
            className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-white shadow-md animate-in zoom-in-75 duration-200"
            style={{ backgroundColor: satisColor }}
          >
            <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Étape 2 : Votre Avis
 * - ZÉRO SCROLL garanti.
 * - Compatible de 3 à 10 émoticônes (paramètre dynamique depuis le BackOffice S2Q).
 * - Avant le clic : Centré au milieu avec format valorisé.
 * - Après le clic : Bulle de parole visuelle dynamique + motifs compacts.
 */
export default function SatisfactionStepRating({
  satisfactions = [],
  satisfactionsLoading = false,
  selectedSatis,
  onSelectSatis,
  justificatifs = [],
  justificatifsLoading = false,
  selectedJustificatif,
  onSelectJustificatif,
  comment,
  setComment,
  onBack,
  onNext,
  theme,
  hideActions = false,
}) {
  const isAutreSelected = Boolean(selectedJustificatif?.jusEstAutre);
  const totalCount = satisfactions.length || 5;
  const isLargeSet = totalCount > 5; // Détection du mode 10 émoticônes

  // Configuration de grille réactive selon le nombre d'émoticônes (5 ou 10)
  const gridLayoutClass = isLargeSet
    ? 'grid grid-cols-5 sm:grid-cols-10 gap-1 sm:gap-2 items-start justify-items-center'
    : 'grid grid-cols-5 items-start justify-items-center gap-1.5 sm:gap-3';

  return (
    <div className="h-full w-full flex flex-col overflow-hidden select-none py-2 justify-center gap-5 sm:gap-7">
      {/* Animations CSS */}
      <style>{`
        @keyframes speakBounce {
          0%, 100% { transform: translateY(0) scale(1.08); }
          50% { transform: translateY(-7px) scale(1.14); }
        }
        @keyframes speakShake {
          0%, 100% { transform: rotate(0deg) scale(1.08); }
          25% { transform: rotate(-5deg) translateY(-2px) scale(1.1); }
          75% { transform: rotate(5deg) translateY(-2px) scale(1.1); }
        }
        @keyframes speakPulse {
          0%, 100% { transform: scale(1.06); }
          50% { transform: scale(1.12); }
        }
        .animate-speak-bounce {
          animation: speakBounce 1.4s ease-in-out infinite;
        }
        .animate-speak-shake {
          animation: speakShake 1.2s ease-in-out infinite;
        }
        .animate-speak-pulse {
          animation: speakPulse 1.5s ease-in-out infinite;
        }
      `}</style>

      {/* ── 1. En-tête ── */}
      <div className="text-center shrink-0">
        <h3 className="font-black text-slate-900 tracking-tight text-base sm:text-lg">
          Comment avez-vous trouvé le service ?
        </h3>
        <p className="text-slate-500 text-xs sm:text-sm mt-1">
          Sélectionnez l'émoticône qui résume votre visite
        </p>
      </div>

      {/* ── 2. Grille des Émoticônes ── */}
      {satisfactionsLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-xs text-slate-400 flex-1">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
          <span>Chargement des émoticônes…</span>
        </div>
      ) : satisfactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 py-8 text-center text-xs text-slate-400 flex-1">
          <span>Aucune évaluation disponible pour le moment.</span>
          <span className="text-[11px]">Veuillez réessayer plus tard.</span>
        </div>
      ) : (
        <div className={`w-full ${isLargeSet ? 'max-w-3xl' : 'max-w-2xl'} mx-auto px-2 sm:px-4 shrink-0`}>
          <div className={gridLayoutClass}>
            {satisfactions.map((satis) => {
              const isSelected = selectedSatis?.satisId === satis.satisId;
              const hasSelection = Boolean(selectedSatis);
              const isFaded = hasSelection && !isSelected;

              return (
                <button
                  key={satis.satisId}
                  type="button"
                  onClick={() => onSelectSatis(satis)}
                  className={`group rounded-2xl flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                    isLargeSet
                      ? 'p-1 sm:p-1.5 gap-1'
                      : 'p-2 sm:p-3 gap-2'
                  } ${
                    isSelected
                      ? 'bg-white scale-105 sm:scale-108 z-10'
                      : isFaded
                      ? 'opacity-40 hover:opacity-100 hover:scale-102'
                      : 'hover:bg-slate-50 hover:scale-105'
                  }`}
                >
                  <EmoticonVisual
                    satis={satis}
                    isSelected={isSelected}
                    isLarge={!selectedSatis}
                    isCompactSet={isLargeSet}
                    totalCount={totalCount}
                  />
                  <span
                    className={`font-extrabold text-center leading-tight transition-colors whitespace-normal break-words w-full ${
                      isLargeSet
                        ? 'text-[9px] sm:text-[10px]'
                        : 'text-xs sm:text-sm mt-0.5'
                    } ${isSelected ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'}`}
                    style={isSelected ? { color: satis.satisColor || '#64748b' } : {}}
                  >
                    {satis.satisLib}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── 3. JUSTIFICATIFS (apparaît après sélection) ── */}
      {selectedSatis && (
        <div className="w-full max-w-xl mx-auto shrink-0 space-y-2 animate-in fade-in-50 slide-in-from-bottom-2 duration-200">
          {justificatifsLoading ? (
            <div className="flex items-center justify-center gap-2 py-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>Chargement des motifs…</span>
            </div>
          ) : justificatifs.length === 0 ? (
            <p className="text-center text-[11px] text-slate-400 py-2">
              Aucun motif disponible pour cette évaluation.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 justify-center max-h-[88px] overflow-hidden">
              {justificatifs.map((justif) => {
                const isChecked = selectedJustificatif?.jusId === justif.jusId;
                return (
                  <button
                    key={justif.jusId}
                    type="button"
                    onClick={() => onSelectJustificatif(isChecked ? null : justif)}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border text-xs sm:text-sm font-bold transition-all duration-150 cursor-pointer ${
                      isChecked
                        ? 'text-white border-transparent shadow-xs scale-102'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                    style={isChecked ? { backgroundColor: theme?.colors?.primary || DEFAULT_PRIMARY_COLOR } : {}}
                  >
                    {justif.jusDescription}
                  </button>
                );
              })}
            </div>
          )}

          {/* Champ commentaire si « Autre » coché */}
          {isAutreSelected && (
            <div className="animate-in fade-in-50 duration-150">
              <input
                id="sat-comment"
                type="text"
                maxLength={120}
                placeholder="Précisez brièvement votre motif…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full h-9 px-3 bg-white border border-slate-200 focus:border-primary-500 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-primary-500/20 shadow-2xs"
              />
            </div>
          )}
        </div>
      )}

      {/* ── 4. Actions de navigation (si activées) ── */}
      {!hideActions && (
        <StepActions
          onBack={onBack}
          onNext={onNext}
          nextIcon={ArrowRight}
          isNextDisabled={!selectedSatis}
          primaryColor={theme?.colors?.primary || DEFAULT_PRIMARY_COLOR}
        />
      )}
    </div>
  );
}

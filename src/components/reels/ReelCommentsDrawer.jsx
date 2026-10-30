// src/components/reels/ReelCommentsDrawer.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Send,
  MessageCircle,
  ShieldCheck,
  CornerDownRight,
  Loader2,
  Reply,
  Sparkles,
  Lock,
  AlertCircle,
} from 'lucide-react';
import {
  fetchPropertyComments,
  createPropertyComment,
} from '../../services/reelService';

/**
  * Formate une date ISO en temps relatif lisible en français (ex: "Il y a 2h")
  */
export function formatRelativeTime(isoString) {
  if (!isoString) return "À l'instant";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "À l'instant";

  const now = new Date();
  const diffSeconds = Math.max(0, Math.floor((now - date) / 1000));

  if (diffSeconds < 45) return "À l'instant";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `Il y a ${diffDays}j`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `Il y a ${diffWeeks} sem.`;

  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
}

// Commentaires initiaux pour les biens de démonstration (fallback hors-ligne/démo)
const DEMO_COMMENTS_BY_PROPERTY = {
  'demo-residence-1': [
    {
      id: 9001,
      property_id: 'demo-residence-1',
      user_id: 'demo-client-1',
      parent_id: null,
      content: 'Bonjour, la piscine est-elle chauffée et privative uniquement pour les locataires de la villa ?',
      created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      is_owner: false,
      author: {
        id: 'demo-client-1',
        full_name: 'Aïcha Koné',
        avatar_url: null,
        role: 'client',
        is_owner: false,
      },
      replies: [
        {
          id: 9002,
          property_id: 'demo-residence-1',
          user_id: 'demo-host-1',
          parent_id: 9001,
          content: 'Bonjour Mme Koné ! Oui, la piscine est 100% privative avec entretien quotidien inclus et groupe électrogène automatique.',
          created_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
          is_owner: true,
          author: {
            id: 'demo-host-1',
            full_name: 'Kouassi Kouamé',
            avatar_url: null,
            role: 'owner',
            is_owner: true,
          },
          replies: [],
        },
      ],
    },
  ],
};

/**
 * Élément individuel de commentaire avec ses réponses hiérarchiques
 */
function CommentThreadItem({
  comment,
  onSelectReply,
  isDark = true,
  depth = 0,
  activeHighlightId = null,
}) {
  const isOwner = Boolean(comment.is_owner || comment.author?.is_owner);
  const authorName = comment.author?.full_name || 'Utilisateur IMOYA';
  const avatarUrl = comment.author?.avatar_url;
  const initial = authorName.charAt(0).toUpperCase();
  const replies = Array.isArray(comment.replies) ? comment.replies : [];
  const isHighlighted =
    activeHighlightId !== null && String(comment.id) === String(activeHighlightId);

  return (
    <div
      id={`comment-${comment.id}`}
      className={`transition-all duration-500 ${
        depth > 0 ? 'mt-3' : 'py-3.5 border-b last:border-b-0'
      } ${
        depth === 0
          ? isDark
            ? 'border-white/10'
            : 'border-slate-100'
          : ''
      } ${
        isHighlighted
          ? isDark
            ? 'rounded-2xl px-3 py-2.5 bg-[#123C32]/60 ring-2 ring-[#E5C78B] shadow-lg'
            : 'rounded-2xl px-3 py-2.5 bg-[#E5C78B]/20 ring-2 ring-[#123C32]'
          : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-xs overflow-hidden border ${
            isOwner
              ? 'bg-[#123C32] text-[#E5C78B] border-[#E5C78B]'
              : isDark
              ? 'bg-slate-800 text-slate-200 border-white/15'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={authorName} className="w-full h-full object-cover" />
          ) : (
            initial
          )}
        </div>

        {/* Corps du commentaire */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-xs sm:text-sm font-bold ${
                isOwner
                  ? isDark
                    ? 'text-[#E5C78B]'
                    : 'text-[#123C32]'
                  : isDark
                  ? 'text-white'
                  : 'text-slate-900'
              }`}
            >
              {authorName}
            </span>

            {/* Badge distinctif pour l'hôte / propriétaire */}
            {isOwner && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#123C32] text-[#E5C78B] border border-[#E5C78B] shadow-xs">
                <ShieldCheck className="w-3 h-3 text-[#E5C78B] shrink-0" />
                <span>Hôte vérifié · Propriétaire</span>
              </span>
            )}

            <span
              className={`text-[11px] ${
                isDark ? 'text-slate-400' : 'text-slate-400'
              }`}
            >
              • {formatRelativeTime(comment.created_at)}
            </span>
          </div>

          <p
            className={`mt-1 text-xs sm:text-sm leading-relaxed whitespace-pre-line break-words ${
              isDark ? 'text-slate-200' : 'text-slate-700'
            }`}
          >
            {comment.content}
          </p>

          {/* Action Répondre */}
          <div className="mt-1.5 flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                onSelectReply({
                  id: comment.parent_id ? comment.parent_id : comment.id,
                  authorName,
                })
              }
              className={`inline-flex items-center gap-1 text-[11px] font-bold transition cursor-pointer ${
                isDark
                  ? 'text-slate-400 hover:text-[#E5C78B]'
                  : 'text-slate-500 hover:text-[#123C32]'
              }`}
            >
              <Reply className="w-3 h-3" />
              <span>Répondre</span>
            </button>
          </div>

          {/* Réponses imbriquées avec retrait à gauche */}
          {replies.length > 0 && (
            <div
              className={`mt-2.5 pl-3.5 sm:pl-4 border-l-2 space-y-2.5 ${
                isDark ? 'border-[#E5C78B]/40' : 'border-[#123C32]/25'
              }`}
            >
              {replies.map((reply) => (
                <CommentThreadItem
                  key={reply.id}
                  comment={reply}
                  onSelectReply={onSelectReply}
                  isDark={isDark}
                  depth={depth + 1}
                  activeHighlightId={activeHighlightId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Panneau Tiroir des Commentaires (Bottom Sheet) & Section synchronisée
 * Utilisable en mode tiroir ("drawer") sur ReelsPage et en mode intégré ("inline") sur PropertyDetailPage.
 */
export default function ReelCommentsDrawer({
  isOpen = false,
  onClose,
  propertyId,
  propertyTitle = '',
  propertyOwnerId = null,
  currentUser = null,
  isAuthenticated = false,
  onRequireAuth,
  onCommentCountChange,
  highlightCommentId = null,
  onHighlightConsumed,
  mode = 'drawer', // 'drawer' | 'inline'
}) {
  const [comments, setComments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState(null); // { id, authorName }
  const [errorMsg, setErrorMsg] = useState('');
  const [activeHighlightId, setActiveHighlightId] = useState(null);
  const [missingCommentNotice, setMissingCommentNotice] = useState(false);

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const onCommentCountChangeRef = useRef(onCommentCountChange);
  const onHighlightConsumedRef = useRef(onHighlightConsumed);

  useEffect(() => {
    onCommentCountChangeRef.current = onCommentCountChange;
  }, [onCommentCountChange]);

  useEffect(() => {
    onHighlightConsumedRef.current = onHighlightConsumed;
  }, [onHighlightConsumed]);

  const isDemoProperty = String(propertyId || '').startsWith('demo-');
  const isCurrentUserOwner = Boolean(
    currentUser &&
      propertyOwnerId &&
      (String(currentUser.id) === String(propertyOwnerId) ||
        (currentUser.entity_id && String(currentUser.entity_id) === String(propertyOwnerId)))
  );

  // Chargement des commentaires depuis l'API
  const loadComments = useCallback(async () => {
    if (!propertyId) return;
    if (isDemoProperty) {
      const demoList = DEMO_COMMENTS_BY_PROPERTY[propertyId] || [];
      const count = demoList.reduce(
        (acc, item) => acc + 1 + (item.replies?.length || 0),
        0
      );
      setComments(demoList);
      setTotalCount(count);
      setHasLoaded(true);
      onCommentCountChangeRef.current?.(count);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchPropertyComments(propertyId);
      const loadedComments = Array.isArray(data?.comments)
        ? data.comments
        : Array.isArray(data)
        ? data
        : [];
      const count =
        typeof data?.total === 'number'
          ? data.total
          : loadedComments.reduce(
              (acc, c) => acc + 1 + (c.replies?.length || 0),
              0
            );
      setComments(loadedComments);
      setTotalCount(count);
      onCommentCountChangeRef.current?.(count);
    } catch (err) {
      console.error('[ReelCommentsDrawer] Erreur chargement commentaires:', err);
      setErrorMsg('Impossible de charger les commentaires pour le moment.');
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  }, [propertyId, isDemoProperty]);

  useEffect(() => {
    setHasLoaded(false);
  }, [propertyId]);

  useEffect(() => {
    if (mode === 'inline' || isOpen) {
      loadComments();
    }
  }, [isOpen, mode, loadComments]);

  // Effet de scroll + surbrillance temporaire vers le commentaire ou la réponse ciblé(e) par deep link
  useEffect(() => {
    if (!highlightCommentId || !hasLoaded || loading || (!isOpen && mode === 'drawer')) {
      return undefined;
    }

    // Cherche si le commentaire ou la réponse existe dans l'arbre chargé
    const targetStr = String(highlightCommentId);
    const existsInTree = comments.some(
      (c) =>
        String(c.id) === targetStr ||
        (Array.isArray(c.replies) && c.replies.some((r) => String(r.id) === targetStr))
    );

    if (!existsInTree) {
      setMissingCommentNotice(true);
      onHighlightConsumedRef.current?.();
      const noticeTimer = setTimeout(() => setMissingCommentNotice(false), 4500);
      return () => clearTimeout(noticeTimer);
    }

    setMissingCommentNotice(false);
    setActiveHighlightId(targetStr);

    const scrollTimer = setTimeout(() => {
      const el = document.getElementById(`comment-${targetStr}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      onHighlightConsumedRef.current?.();
    }, 200);

    return () => {
      clearTimeout(scrollTimer);
    };
  }, [highlightCommentId, hasLoaded, loading, comments, isOpen, mode]);

  // Efface automatiquement la surbrillance après 4,5 secondes
  useEffect(() => {
    if (!activeHighlightId) return undefined;
    const clearTimer = setTimeout(() => {
      setActiveHighlightId(null);
    }, 4500);
    return () => clearTimeout(clearTimer);
  }, [activeHighlightId]);

  // Sélectionner un commentaire auquel répondre
  const handleSelectReply = (target) => {
    if (!isAuthenticated && !currentUser) {
      onRequireAuth?.();
      return;
    }
    setReplyTo(target);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  // Envoi d'un nouveau commentaire ou d'une réponse
  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated && !currentUser) {
      onRequireAuth?.();
      return;
    }

    const trimmed = content.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      if (isDemoProperty) {
        const fullName =
          currentUser?.company_name ||
          `${currentUser?.first_name || 'Visiteur'} ${currentUser?.last_name || ''}`.trim();
        const newCommentObj = {
          id: Date.now(),
          property_id: propertyId,
          user_id: currentUser?.id || 'demo-user',
          parent_id: replyTo ? replyTo.id : null,
          content: trimmed,
          created_at: new Date().toISOString(),
          is_owner: isCurrentUserOwner,
          author: {
            id: currentUser?.id || 'demo-user',
            full_name: fullName,
            avatar_url: currentUser?.avatar_url || null,
            role: isCurrentUserOwner ? 'owner' : currentUser?.role || 'client',
            is_owner: isCurrentUserOwner,
          },
          replies: [],
        };

        setComments((prev) => {
          if (replyTo) {
            return prev.map((c) =>
              c.id === replyTo.id
                ? { ...c, replies: [...(c.replies || []), newCommentObj] }
                : c
            );
          }
          return [newCommentObj, ...prev];
        });
        const nextTotal = totalCount + 1;
        setTotalCount(nextTotal);
        onCommentCountChangeRef.current?.(nextTotal);
        setContent('');
        setReplyTo(null);
        return;
      }

      const res = await createPropertyComment(propertyId, {
        content: trimmed,
        parent_id: replyTo ? replyTo.id : null,
      });

      const created = res?.comment;
      if (created) {
        setComments((prev) => {
          if (created.parent_id) {
            return prev.map((c) =>
              c.id === created.parent_id
                ? { ...c, replies: [...(c.replies || []), created] }
                : c
            );
          }
          return [created, ...prev];
        });
      } else {
        await loadComments();
      }

      const updatedTotal =
        typeof res?.comment_count === 'number'
          ? res.comment_count
          : totalCount + 1;
      setTotalCount(updatedTotal);
      onCommentCountChangeRef.current?.(updatedTotal);
      setContent('');
      setReplyTo(null);

      // Si commentaire de premier niveau, remonter en haut de la liste
      if (!replyTo && listRef.current) {
        listRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        onRequireAuth?.();
      } else {
        setErrorMsg(
          err.response?.data?.error ||
            "Une erreur est survenue lors de l'envoi du commentaire."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ── MODE INTÉGRÉ (INLINE SUR LA PAGE DE DÉTAIL PropertyDetailPage.jsx) ──
  if (mode === 'inline') {
    return (
      <section
        id="comments"
        className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden scroll-mt-24"
      >
        {/* En-tête */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#123C32] to-[#1b5245] text-white flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/20 border border-[#E5C78B]/40 flex items-center justify-center text-[#E5C78B]">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
                <span>Questions & Commentaires ({totalCount})</span>
              </h3>
              <p className="text-xs text-slate-300">
                Synchronisé en temps réel avec le flux vidéo Réels IMOYA
              </p>
            </div>
          </div>

          {isCurrentUserOwner && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E5C78B] text-[#123C32]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mode Propriétaire actif</span>
            </span>
          )}
        </div>

        {/* Formulaire de saisie en haut ou en bas */}
        <form onSubmit={handleSubmit} className="p-5 bg-slate-50 border-b border-slate-200">
          {replyTo && (
            <div className="mb-2.5 flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#123C32]/10 border border-[#123C32]/20 text-xs text-[#123C32] font-semibold">
              <span className="flex items-center gap-1.5">
                <CornerDownRight className="w-3.5 h-3.5" />
                <span>Réponse à @{replyTo.authorName}</span>
              </span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="p-0.5 rounded-full hover:bg-black/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <input
              ref={inputRef}
              type="text"
              value={content}
              onFocus={() => {
                if (!isAuthenticated && !currentUser) {
                  onRequireAuth?.();
                }
              }}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                replyTo
                  ? `Répondre à @${replyTo.authorName}...`
                  : isCurrentUserOwner
                  ? 'Écrire une précision ou répondre aux visiteurs...'
                  : "Poser une question à l'hôte..."
              }
              className="flex-1 bg-white border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 rounded-2xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition"
            />
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="px-5 py-3 rounded-2xl bg-[#123C32] hover:bg-[#1d5749] disabled:opacity-50 text-[#E5C78B] font-bold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer shrink-0 shadow-sm"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Publier</span>
            </button>
          </div>

          {errorMsg && (
            <p className="mt-2 text-xs text-rose-600 font-medium">{errorMsg}</p>
          )}
        </form>

        {/* Bannière discrète si le commentaire ciblé n'existe plus */}
        {missingCommentNotice && (
          <div className="mx-6 mt-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Ce commentaire n'est plus disponible ou a été supprimé.</span>
          </div>
        )}

        {/* Liste des commentaires */}
        <div
          ref={listRef}
          className="p-6 divide-y divide-slate-100 max-h-[520px] overflow-y-auto overscroll-contain"
        >
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#123C32]" />
              <span className="text-xs font-medium">Chargement des discussions…</span>
            </div>
          ) : comments.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <MessageCircle className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">
                Aucune question pour le moment
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Soyez le premier à poser une question au propriétaire sur ce bien (disponibilité, quartier, équipements…).
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <CommentThreadItem
                key={comment.id}
                comment={comment}
                onSelectReply={handleSelectReply}
                isDark={false}
                activeHighlightId={activeHighlightId}
              />
            ))
          )}
        </div>
      </section>
    );
  }

  // ── MODE TIROIR / BOTTOM SHEET (SUR REELSPAGE) ──
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end overflow-hidden overscroll-contain"
      onClick={(e) => {
        e.stopPropagation();
        onClose?.();
      }}
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      {/* Toile de fond légère qui laisse voir la vidéo en arrière-plan */}
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity" />

      {/* Conteneur Bottom Sheet (72vh - 78vh) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-2xl mx-auto h-[76dvh] sm:h-[78dvh] bg-[#0E1514]/95 backdrop-blur-xl border-t border-white/15 rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300"
      >
        {/* Poignée supérieure & En-tête */}
        <div className="pt-2.5 pb-3 px-4 border-b border-white/10 shrink-0">
          <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#E5C78B]" />
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Commentaires ({totalCount})
              </h3>
              {isCurrentUserOwner && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#123C32] text-[#E5C78B] border border-[#E5C78B]/60">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Votre bien</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              aria-label="Fermer les commentaires"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {propertyTitle && (
            <p className="text-[11px] text-slate-400 truncate mt-0.5">
              {propertyTitle}
            </p>
          )}
        </div>

        {/* Bannière discrète si le commentaire ciblé n'existe plus */}
        {missingCommentNotice && (
          <div className="mx-4 mt-2.5 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Ce commentaire n'est plus disponible ou a été supprimé.</span>
          </div>
        )}

        {/* Liste déroulante des commentaires (scroll isolé du flux Reels) */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-2 space-y-1"
        >
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#E5C78B]" />
              <span className="text-xs">Chargement des commentaires…</span>
            </div>
          ) : comments.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#123C32]/60 border border-[#E5C78B]/30 flex items-center justify-center text-[#E5C78B]">
                <Sparkles className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-white">
                Aucun commentaire pour l'instant
              </p>
              <p className="text-xs text-slate-400 max-w-xs">
                Posez votre question directement à l'hôte (tarif, disponibilité, visite…). Il recevra votre message sur l'annonce.
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <CommentThreadItem
                key={comment.id}
                comment={comment}
                onSelectReply={handleSelectReply}
                isDark={true}
                activeHighlightId={activeHighlightId}
              />
            ))
          )}
        </div>

        {/* Barre de saisie en bas du tiroir (décalée au-dessus du Floating Dock mobile) */}
        <div
          className="p-3 sm:p-4 pb-24 md:pb-4 bg-[#090D0C] border-t border-white/10 shrink-0"
          style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Indicateur de réponse en cours */}
          {replyTo && (
            <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#123C32]/60 border border-[#E5C78B]/30 text-xs text-[#E5C78B]">
              <span className="flex items-center gap-1.5 font-semibold truncate">
                <CornerDownRight className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Répondre à @{replyTo.authorName}</span>
              </span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="p-0.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {errorMsg && (
            <p className="mb-2 text-xs text-rose-400 font-medium px-1">{errorMsg}</p>
          )}

          {!isAuthenticated && !currentUser ? (
            <button
              type="button"
              onClick={() => onRequireAuth?.()}
              className="w-full py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-[#E5C78B]/40 text-[#E5C78B] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Connectez-vous pour poser une question à l'hôte</span>
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  replyTo
                    ? `Répondre à @${replyTo.authorName}...`
                    : isCurrentUserOwner
                    ? 'Répondre aux visiteurs en tant que propriétaire...'
                    : "Poser une question à l'hôte..."
                }
                className="flex-1 bg-white/10 border border-white/15 focus:border-[#E5C78B] rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-400 outline-none transition"
              />
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="w-10 h-10 rounded-2xl bg-[#E5C78B] hover:brightness-110 disabled:opacity-40 text-[#123C32] flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0 shadow-lg"
                title="Envoyer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

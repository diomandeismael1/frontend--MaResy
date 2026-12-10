// src/pages/ReelsPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  MapPin,
  ShieldCheck,
  Eye,
  Sparkles,
  Clapperboard,
  Loader2,
  PlusCircle,
  Check,
  Lock,
  X,
  LogIn,
  UserPlus,
  Link2,
  Zap,
} from 'lucide-react';
import {
  fetchReelsFeed,
  togglePropertyLike,
  togglePropertyFavorite,
} from '../services/reelService';
import { FetchFavorites } from '../features/favorites/favoriteSlice';
import ReelCommentsDrawer from '../components/reels/ReelCommentsDrawer';
import useSeo from '../hooks/useSeo';

// Données de démonstration si aucune vidéo n'est encore enregistrée en base
const DEMO_REELS = [
  {
    id: 'demo-residence-1',
    title: "Villa Perle d'Ivoire avec Piscine Privée",
    description:
      'Somptueuse résidence meublée 4 pièces tout confort à Cocody Angré 8ème Tranche. Décoration raffinée, climatisation complète, groupe électrogène automatique, fibre optique haut débit et sécurité H24 avec parking privé.',
    price: 65000,
    price_per_night: 65000,
    price_frequency: 'night',
    city: 'Abidjan',
    commune: 'Cocody Angré',
    quarter: '8ème Tranche',
    video_url:
      'https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-living-room-42844-large.mp4',
    cover_image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1080&q=80',
    host_id: 'demo-host-1',
    host_name: 'Kouassi Kouamé',
    listing_type: 'residence',
    type_residence: 'residence',
    is_boosted: true,
    like_count: 28,
    comment_count: 2,
    is_liked_by_me: false,
    is_favorited_by_me: false,
  },
  {
    id: 'demo-residence-2',
    title: 'Appartement Haut Standing Vue Lagune',
    description:
      'Superbe 3 pièces entièrement meublé et équipé au Plateau. Balcon panoramique sur la lagune Ébrié, fibre optique haut débit, salle de sport et conciergerie privée disponible 7j/7.',
    price: 85000,
    price_per_night: 85000,
    price_frequency: 'night',
    city: 'Abidjan',
    commune: 'Plateau',
    quarter: 'Centre des Affaires',
    video_url:
      'https://assets.mixkit.co/videos/preview/mixkit-interior-of-a-luxurious-modern-house-41525-large.mp4',
    cover_image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1080&q=80',
    host_id: 'demo-host-2',
    host_name: 'Agence Ivoire Prestige',
    listing_type: 'residence',
    type_residence: 'residence',
    is_boosted: true,
    like_count: 42,
    comment_count: 0,
    is_liked_by_me: false,
    is_favorited_by_me: false,
  },
  {
    id: 'demo-residence-3',
    title: 'Villa Duplex Jardin & Piscine - Zone 4',
    description:
      "Havre de paix au cœur de Marcory Zone 4. Idéal pour séjours d'affaires ou vacances en famille. Proche des meilleurs restaurants, centres commerciaux et accès rapide à l'aéroport.",
    price: 110000,
    price_per_night: 110000,
    price_frequency: 'night',
    city: 'Abidjan',
    commune: 'Marcory Zone 4',
    quarter: 'Zone 4C',
    video_url:
      'https://assets.mixkit.co/videos/preview/mixkit-set-of-plate-napkin-and-fork-served-on-dining-table-41527-large.mp4',
    cover_image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1080&q=80',
    host_id: 'demo-host-3',
    host_name: 'Mme Bamba Fatou',
    listing_type: 'residence',
    type_residence: 'residence',
    is_boosted: false,
    like_count: 19,
    comment_count: 0,
    is_liked_by_me: false,
    is_favorited_by_me: false,
  },
];

// Formatage du prix en Francs CFA
function formatPrice(amount, frequency = 'night') {
  if (!amount) return 'Prix sur demande';
  const formatted = Math.round(amount).toLocaleString('fr-FR');
  const unit =
    frequency === 'month' ? '/ mois' : frequency === 'total' ? '' : '/ nuit';
  return `${formatted} FCFA ${unit}`.trim();
}

/**
 * Modale d'invitation à la connexion lorsqu'un visiteur non authentifié tente d'interagir
 */
function AuthPromptModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-3xl bg-[#0F1816] border border-[#E5C78B]/40 p-6 text-center text-white shadow-2xl space-y-4"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center transition cursor-pointer"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-[#123C32] border border-[#E5C78B] text-[#E5C78B] flex items-center justify-center mx-auto shadow-lg">
          <Lock className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            Connectez-vous pour interagir avec cette annonce
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Aimez vos vidéos préférées, sauvegardez des biens en favoris et posez directement vos questions aux propriétaires vérifiés IMOYA.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => navigate('/login?redirect=/reels')}
            className="w-full py-3 px-4 rounded-2xl bg-[#E5C78B] hover:brightness-110 text-[#123C32] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Se connecter</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/register?redirect=/reels')}
            className="w-full py-3 px-4 rounded-2xl bg-[#123C32] hover:bg-[#1b5748] text-white border border-[#E5C78B]/40 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#E5C78B]" />
            <span>Créer un compte gratuit</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Composant de carte vidéo individuelle pour le flux Réels
 */
function ReelItem({
  reel,
  isActive,
  isMuted,
  onToggleMute,
  isAuthenticated,
  onRequireAuth,
  onOpenComments,
  isCommentsOpen,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [showPlayPulse, setShowPlayPulse] = useState(false);
  const [pulseIcon, setPulseIcon] = useState('play'); // 'play' ou 'pause'

  // États d'interaction synchronisés avec le backend
  const [isLiked, setIsLiked] = useState(Boolean(reel.is_liked_by_me));
  const [likeCount, setLikeCount] = useState(Number(reel.like_count ?? 0));
  const [isFavorited, setIsFavorited] = useState(Boolean(reel.is_favorited_by_me));
  const [commentCount, setCommentCount] = useState(Number(reel.comment_count ?? 0));

  // États UI : animations & description dépliable
  const [likePulse, setLikePulse] = useState(false);
  const [showDoubleTapHeart, setShowDoubleTapHeart] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  const lastTapRef = useRef(0);
  const isDemo = String(reel.id || '').startsWith('demo-');

  useEffect(() => {
    setIsLiked(Boolean(reel.is_liked_by_me));
    setLikeCount(Number(reel.like_count ?? 0));
    setIsFavorited(Boolean(reel.is_favorited_by_me));
    setCommentCount(Number(reel.comment_count ?? 0));
  }, [
    reel.id,
    reel.is_liked_by_me,
    reel.like_count,
    reel.is_favorited_by_me,
    reel.comment_count,
  ]);

  // Synchronisation de la lecture avec l'état actif (IntersectionObserver)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      video.muted = isMuted;
      video
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          video.muted = true;
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        });
    } else {
      video.pause();
      video.currentTime = 0;
      setIsPlaying(false);
      setIsDescExpanded(false);
      setShowShareMenu(false);
    }
  }, [isActive, isMuted]);

  // Synchronisation du son
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Action Like (avec appel API + animation d'impulsion)
  const triggerLike = async (forceLikeOnly = false) => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    if (forceLikeOnly && isLiked) {
      setShowDoubleTapHeart(true);
      setTimeout(() => setShowDoubleTapHeart(false), 800);
      return;
    }

    const prevLiked = isLiked;
    const prevCount = likeCount;
    const nextLiked = forceLikeOnly ? true : !prevLiked;
    const nextCount = nextLiked ? prevCount + 1 : Math.max(0, prevCount - 1);

    setIsLiked(nextLiked);
    setLikeCount(nextCount);
    setLikePulse(true);
    setTimeout(() => setLikePulse(false), 350);

    if (isDemo) return;

    try {
      const data = await togglePropertyLike(reel.id);
      if (typeof data?.liked === 'boolean') setIsLiked(data.liked);
      if (typeof data?.like_count === 'number') setLikeCount(data.like_count);
    } catch (err) {
      // Rollback en cas d'erreur
      setIsLiked(prevLiked);
      setLikeCount(prevCount);
      if (err.response?.status === 401) {
        onRequireAuth();
      }
    }
  };

  // Clic simple pour Pause/Play et Double clic pour Like
  const handleContainerClick = (e) => {
    if (
      e.target.closest('button') ||
      e.target.closest('a') ||
      e.target.closest('[data-no-video-toggle]')
    ) {
      return;
    }

    const now = Date.now();
    const timeSinceLastTap = now - lastTapRef.current;

    if (timeSinceLastTap < 300) {
      setShowDoubleTapHeart(true);
      setTimeout(() => setShowDoubleTapHeart(false), 800);
      triggerLike(true);
      lastTapRef.current = 0;
      return;
    }

    lastTapRef.current = now;

    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
      setPulseIcon('play');
    } else {
      video.pause();
      setIsPlaying(false);
      setPulseIcon('pause');
    }

    setShowPlayPulse(true);
    setTimeout(() => setShowPlayPulse(false), 500);
  };

  const handleLikeClick = (e) => {
    e.stopPropagation();
    triggerLike(false);
  };

  // Action Favori (POST /api/properties/:id/favorite + synchro Redux)
  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    const prevFav = isFavorited;
    setIsFavorited(!prevFav);

    if (isDemo) return;

    try {
      const data = await togglePropertyFavorite(reel.id);
      if (typeof data?.favorited === 'boolean') {
        setIsFavorited(data.favorited);
      }
      dispatch(FetchFavorites());
    } catch (err) {
      setIsFavorited(prevFav);
      if (err.response?.status === 401) {
        onRequireAuth();
      }
    }
  };

  // Action Commentaires (ouvre le Bottom Sheet)
  const handleCommentsClick = (e) => {
    e.stopPropagation();
    onOpenComments(reel, (updatedCount) => {
      setCommentCount(updatedCount);
    });
  };

  // Action Partager (Web Share API natif ou partage WhatsApp / Copie de lien)
  const propertyUrl = `${window.location.origin}/properties/${reel.id}`;
  const shareText = `Découvrez "${reel.title}" (${reel.commune || reel.city}) à ${formatPrice(
    reel.price || reel.price_per_night,
    reel.price_frequency
  )} sur IMOYA : ${propertyUrl}`;

  const handleShareClick = async (e) => {
    e.stopPropagation();
    const shareData = {
      title: `${reel.title} sur IMOYA`,
      text: `Découvrez cette annonce immobilière en vidéo sur IMOYA : ${reel.title} (${reel.commune || reel.city})`,
      url: propertyUrl,
    };

    if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    setShowShareMenu((prev) => !prev);
  };

  const handleCopyLink = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(propertyUrl);
      setCopiedToast(true);
      setShowShareMenu(false);
      setTimeout(() => setCopiedToast(false), 2500);
    } catch {}
  };

  const handleWhatsAppShare = (e) => {
    e.stopPropagation();
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setShowShareMenu(false);
  };

  const descriptionText = reel.description || '';
  const hasLongDescription = descriptionText.length > 95;
  const communeDisplay = reel.commune || reel.quarter || reel.city || 'Abidjan';

  return (
    <div
      onClick={handleContainerClick}
      className="relative w-full h-[100dvh] snap-start flex items-center justify-center bg-black overflow-hidden select-none"
    >
      {/* ── LECTEUR VIDÉO PRINCIPAL ── */}
      <video
        ref={videoRef}
        src={reel.video_url}
        poster={reel.cover_image || reel.video_thumbnail}
        playsInline
        loop
        muted={isMuted}
        className="w-full h-full object-cover pointer-events-none"
      />

      {/* DÉGRADÉS D'OMBRES POUR LA LISIBILITÉ DU TEXTE */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/50 via-transparent to-black/85" />
      <div className="absolute inset-x-0 bottom-0 h-80 pointer-events-none bg-gradient-to-t from-black via-black/65 to-transparent" />

      {/* ── ANIMATION DE PAUSE / PLAY AU TAP ── */}
      {showPlayPulse && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center shadow-2xl animate-in zoom-in-75 fade-out-80 duration-300">
            {pulseIcon === 'play' ? (
              <Play className="w-8 h-8 fill-white ml-1" />
            ) : (
              <Pause className="w-8 h-8 fill-white" />
            )}
          </div>
        </div>
      )}

      {/* ── ANIMATION CŒUR SUR DOUBLE TAP ── */}
      {showDoubleTapHeart && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="animate-in zoom-in-50 fade-out-75 duration-700">
            <Heart className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-[0_10px_25px_rgba(244,63,94,0.6)]" />
          </div>
        </div>
      )}

      {/* TOAST DE COPIE DU LIEN */}
      {copiedToast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 bg-[#123C32] text-[#F8F6F0] border border-[#E5C78B] px-4 py-2 rounded-full text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-3.5 h-3.5 text-[#E5C78B]" />
          <span>Lien de l'annonce copié !</span>
        </div>
      )}

      {/* ── BARRE D'ACTIONS LATÉRALE DROITE (ACTION RAIL) ── */}
      <div className="absolute right-3.5 bottom-24 sm:bottom-28 z-30 flex flex-col items-center gap-4">
        {/* Hôte / Avatar -> Ouvre le profil public du propriétaire */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (!isDemo) {
              const targetHostId =
                reel.host?.entity_id || reel.host?.id || reel.host_id;
              if (targetHostId) {
                navigate(
                  `/hosts/${targetHostId}?fromProperty=${encodeURIComponent(reel.id)}`
                );
              } else {
                navigate(`/properties/${reel.id}`);
              }
            }
          }}
          className="relative group cursor-pointer"
          title={`Voir le profil et les annonces de ${reel.host_name || 'cet hôte'}`}
        >
          <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-[#E5C78B] to-emerald-400 shadow-lg">
            <div className="w-full h-full rounded-full bg-[#123C32] text-[#E5C78B] font-bold text-xs flex items-center justify-center overflow-hidden">
              {reel.host_avatar ? (
                <img
                  src={reel.host_avatar}
                  alt={reel.host_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                reel.host_name?.charAt(0) || 'I'
              )}
            </div>
          </div>
          <span className="absolute -bottom-1 -right-1 bg-[#123C32] text-[#E5C78B] rounded-full p-0.5 border border-[#E5C78B]">
            <ShieldCheck className="w-3 h-3" />
          </span>
        </div>

        {/* 1. Bouton Like (Heart) */}
        <button
          type="button"
          onClick={handleLikeClick}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform cursor-pointer"
          title="J'aime cette vidéo"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
              likePulse ? 'scale-125' : 'scale-100'
            } ${
              isLiked
                ? 'bg-rose-500/25 border-rose-500/60 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                : 'bg-black/45 border-white/20 text-white hover:bg-black/60'
            }`}
          >
            <Heart
              className={`w-5 h-5 transition-transform duration-200 ${
                isLiked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-white'
              }`}
            />
          </div>
          <span className="text-[11px] font-bold drop-shadow">{likeCount}</span>
        </button>

        {/* 2. Bouton Commentaires (MessageCircle) */}
        <button
          type="button"
          onClick={handleCommentsClick}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform cursor-pointer"
          title="Voir et poster des commentaires"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
              isCommentsOpen
                ? 'bg-[#123C32] border-[#E5C78B] text-[#E5C78B]'
                : 'bg-black/45 border-white/20 text-white hover:bg-black/60'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-bold drop-shadow">{commentCount}</span>
        </button>

        {/* 3. Bouton Favoris (Bookmark - Or doux #E5C78B) */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform cursor-pointer"
          title="Sauvegarder dans mes favoris"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
              isFavorited
                ? 'bg-[#E5C78B]/25 border-[#E5C78B] text-[#E5C78B] shadow-[0_0_15px_rgba(229,199,139,0.35)]'
                : 'bg-black/45 border-white/20 text-white hover:bg-black/60'
            }`}
          >
            <Bookmark
              className={`w-5 h-5 transition-transform duration-200 ${
                isFavorited ? 'fill-[#E5C78B] text-[#E5C78B] scale-110' : 'text-white'
              }`}
            />
          </div>
          <span className="text-[11px] font-semibold drop-shadow">
            {isFavorited ? 'Enregistré' : 'Favori'}
          </span>
        </button>

        {/* 4. Bouton Partager (Share2) avec option WhatsApp & Copie */}
        <div className="relative">
          <button
            type="button"
            onClick={handleShareClick}
            className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform cursor-pointer"
            title="Partager cette annonce"
          >
            <div className="w-11 h-11 rounded-full bg-black/45 border border-white/20 backdrop-blur-md flex items-center justify-center hover:bg-black/60">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold drop-shadow">Partager</span>
          </button>

          {showShareMenu && (
            <div
              data-no-video-toggle="true"
              onClick={(e) => e.stopPropagation()}
              className="absolute right-14 bottom-2 w-44 rounded-2xl bg-[#0F1816]/95 backdrop-blur-xl border border-[#E5C78B]/40 p-2 shadow-2xl space-y-1 z-40 animate-in fade-in zoom-in-95 duration-150"
            >
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="w-full px-3 py-2 rounded-xl text-left text-xs font-bold text-emerald-400 hover:bg-white/10 flex items-center gap-2 transition cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Partager WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full px-3 py-2 rounded-xl text-left text-xs font-bold text-[#E5C78B] hover:bg-white/10 flex items-center gap-2 transition cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>Copier le lien</span>
              </button>
            </div>
          )}
        </div>

        {/* Bouton Son (Muet / Actif) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform cursor-pointer"
          title={isMuted ? 'Activer le son' : 'Couper le son'}
        >
          <div className="w-10 h-10 rounded-full bg-black/45 border border-white/20 backdrop-blur-md flex items-center justify-center">
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-slate-300" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#E5C78B]" />
            )}
          </div>
          <span className="text-[10px] font-medium drop-shadow">
            {isMuted ? 'Muet' : 'Audio'}
          </span>
        </button>
      </div>

      {/* ── INCRUSTATION DE LA DESCRIPTION & DÉTAILS DU BIEN (BAS-GAUCHE) ── */}
      <div
        data-no-video-toggle="true"
        onClick={(e) => e.stopPropagation()}
        className="absolute left-3.5 right-20 bottom-20 sm:bottom-24 z-30 max-w-lg"
      >
        <div className="bg-black/45 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 sm:p-4 shadow-2xl space-y-2.5 text-left">
          {/* Badges certification & Boost */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#123C32] text-[#E5C78B] border border-[#E5C78B]/50">
              <ShieldCheck className="w-3 h-3 text-[#E5C78B]" />
              <span>Hôte vérifié IMOYA</span>
            </span>

            {reel.is_boosted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#123C32] text-[#E5C78B] border border-[#E5C78B] shadow-sm">
                <Zap className="w-3 h-3 fill-current text-[#E5C78B]" />
                <span>En vedette • Prioritaire</span>
              </span>
            )}
          </div>

          {/* Nom du bien & Commune (ex: "Villa Perle d'Ivoire - Cocody Angré") */}
          <div>
            <h2 className="text-white text-sm sm:text-base font-extrabold leading-snug drop-shadow">
              {reel.title}{' '}
              <span className="text-[#E5C78B] font-bold">
                — {communeDisplay}
              </span>
            </h2>
            <div className="flex items-center gap-1 text-slate-300 text-[11px] mt-0.5 font-medium">
              <MapPin className="w-3 h-3 text-[#E5C78B] shrink-0" />
              <span className="truncate">
                {communeDisplay}
                {reel.city && !communeDisplay.includes(reel.city)
                  ? `, ${reel.city}`
                  : ''}
              </span>
            </div>
          </div>

          {/* Description tronquée à 2 lignes avec bouton dynamique « ...voir plus » / « voir moins » */}
          {descriptionText && (
            <div className="text-xs text-slate-200/95 leading-relaxed">
              <p
                className={
                  isDescExpanded
                    ? 'max-h-36 overflow-y-auto overscroll-contain pr-1 whitespace-pre-line'
                    : 'line-clamp-2'
                }
              >
                {descriptionText}
              </p>
              {hasLongDescription && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDescExpanded((prev) => !prev);
                  }}
                  className="mt-1 text-[11px] font-extrabold text-[#E5C78B] hover:underline cursor-pointer"
                >
                  {isDescExpanded ? 'voir moins' : '...voir plus'}
                </button>
              )}
            </div>
          )}

          {/* Prix en FCFA & Bouton CTA « Voir l'annonce » */}
          <div className="flex items-center justify-between gap-2.5 pt-1 border-t border-white/10">
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-slate-300 block">
                Tarif
              </span>
              <span className="text-sm sm:text-base font-extrabold text-[#E5C78B] truncate block">
                {formatPrice(
                  reel.price || reel.price_per_night,
                  reel.price_frequency
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/properties/${reel.id}`);
              }}
              className="shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#123C32] to-[#28665A] hover:brightness-110 text-white font-bold text-xs shadow-lg border border-[#E5C78B]/50 active:scale-95 transition-all cursor-pointer group"
            >
              <Eye className="w-3.5 h-3.5 text-[#E5C78B] group-hover:scale-110 transition-transform" />
              <span>Voir l'annonce</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Page principale du flux vidéo plein écran vertical ("Reels / Shorts IMOYA")
 */
export default function ReelsPage() {
  useSeo({
    title: 'Visites Vidéo & Reels Immobiliers',
    description:
      "Explorez nos visites vidéo immersives de résidences meublées, appartements, villas et terrains en Côte d'Ivoire sur IMOYA.",
    canonicalPath: '/reels',
  });
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const containerRef = useRef(null);

  const { user, isAuthenticated } = useSelector((state) => state.auth || {});
  const isUserLoggedIn = Boolean(isAuthenticated || user);

  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  // État du tiroir de commentaires et de la modale d'authentification
  const [commentDrawerReel, setCommentDrawerReel] = useState(null);
  const [commentCountCallback, setCommentCountCallback] = useState(null);
  const [highlightCommentId, setHighlightCommentId] = useState(null);
  const [missingPropertyNotice, setMissingPropertyNotice] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const targetPropertyId = searchParams.get('propertyId');
  const targetOpenComments = searchParams.get('openComments') === 'true';
  const targetCommentId = searchParams.get('commentId');

  // Chargement des vidéos depuis l'API backend (avec support deep link property_id)
  const fetchReels = useCallback(async (propIdParam) => {
    setLoading(true);
    try {
      const params = propIdParam ? { property_id: propIdParam } : {};
      const data = await fetchReelsFeed(params);
      const loaded = data?.reels || [];
      if (loaded.length > 0) {
        setReels(loaded);
      } else {
        setReels(DEMO_REELS);
      }
    } catch (err) {
      console.warn(
        '[ReelsPage] API indisponible ou vide, utilisation du feed démo:',
        err
      );
      setReels(DEMO_REELS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReels(targetPropertyId);
  }, [fetchReels, targetPropertyId]);

  // Consommation des paramètres de deep link (propertyId, openComments, commentId)
  useEffect(() => {
    if (loading || !targetPropertyId || reels.length === 0) return;

    const matchIndex = reels.findIndex(
      (item) => String(item.id) === String(targetPropertyId)
    );

    if (matchIndex !== -1) {
      setSelectedFilter('all');
      setActiveIndex(matchIndex);
      const matchedReel = reels[matchIndex];

      // Positionne le conteneur vertical sur le reel ciblé
      setTimeout(() => {
        const container = containerRef.current;
        if (container && container.children[matchIndex]) {
          container.children[matchIndex].scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);

      if (targetOpenComments) {
        setCommentDrawerReel(matchedReel);
      }
      if (targetCommentId) {
        setHighlightCommentId(targetCommentId);
      }
    } else {
      // Bien introuvable ou supprimé : message discret sans crasher
      setMissingPropertyNotice(true);
      setTimeout(() => setMissingPropertyNotice(false), 4500);
    }

    // Nettoyage de l'URL pour éviter la réouverture en boucle
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('propertyId');
    nextParams.delete('openComments');
    nextParams.delete('commentId');
    setSearchParams(nextParams, { replace: true });
  }, [
    loading,
    reels,
    targetPropertyId,
    targetOpenComments,
    targetCommentId,
    searchParams,
    setSearchParams,
  ]);

  // Filtrage selon la catégorie sélectionnée
  const filteredReels = reels.filter((r) => {
    if (selectedFilter === 'all') return true;
    return (
      r.listing_type === selectedFilter || r.type_residence === selectedFilter
    );
  });

  // Détection du scroll vertical pour activer la bonne vidéo (IntersectionObserver)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const children = Array.from(container.children);
    if (children.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const index = children.indexOf(entry.target);
            if (index !== -1) {
              setActiveIndex(index);
            }
          }
        });
      },
      {
        root: container,
        threshold: 0.6,
      }
    );

    children.forEach((child) => observer.observe(child));

    return () => {
      observer.disconnect();
    };
  }, [filteredReels]);

  const handleOpenComments = useCallback((reelItem, onCountUpdate) => {
    setCommentDrawerReel(reelItem);
    setCommentCountCallback(() => onCountUpdate);
  }, []);

  const handleCommentCountChange = useCallback(
    (newCount) => {
      if (commentCountCallback) {
        commentCountCallback(newCount);
      }
      if (commentDrawerReel?.id) {
        setReels((prev) => {
          let changed = false;
          const next = prev.map((item) => {
            if (item.id === commentDrawerReel.id && item.comment_count !== newCount) {
              changed = true;
              return { ...item, comment_count: newCount };
            }
            return item;
          });
          return changed ? next : prev;
        });
      }
    },
    [commentCountCallback, commentDrawerReel?.id]
  );

  return (
    <div className="relative w-full h-[100dvh] bg-black overflow-hidden select-none">
      {/* ── EN-TÊTE FLOTTANT SUR LES RÉELS (Haut de page avec Safe Area) ── */}
      <header
        className="absolute top-0 left-0 right-0 z-40 flex flex-col gap-2.5 px-4 pt-3 pb-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-auto"
        style={{ paddingTop: 'calc(12px + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white hover:bg-black/60 transition active:scale-95 cursor-pointer"
              title="Retourner en arrière"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-base tracking-wide flex items-center gap-1.5">
                <Clapperboard className="w-4 h-4 text-[#E5C78B]" />
                <span>Visites Réels</span>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#E5C78B] text-[#123C32]">
                IMOYA
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/addproperty"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/30 transition"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#E5C78B]" />
              <span>Publier vidéo</span>
            </Link>
          </div>
        </div>

        {/* Filtres par catégorie */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'all', label: 'Tout explorer' },
            { id: 'residence', label: 'Résidences Meublées' },
            { id: 'rental', label: 'Locations Longue Durée' },
            { id: 'sale_house', label: 'Villas & Maisons' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id)}
              className={`
                px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer backdrop-blur-md
                ${
                  selectedFilter === tab.id
                    ? 'bg-[#E5C78B] text-[#123C32] shadow-md font-bold scale-105'
                    : 'bg-black/40 border border-white/20 text-slate-300 hover:text-white'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── CONTENEUR PLEINE HAUTEUR AVEC SNAP SCROLL VERTICAL ── */}
      {loading ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black text-white gap-3">
          <Loader2 className="w-8 h-8 text-[#E5C78B] animate-spin" />
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            Chargement des visites vidéo…
          </p>
        </div>
      ) : filteredReels.length === 0 ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black text-white px-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#123C32] border border-[#E5C78B]/40 flex items-center justify-center text-[#E5C78B]">
            <Clapperboard className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">
            Aucune vidéo dans cette catégorie
          </h3>
          <p className="text-xs text-slate-400 max-w-xs">
            Soyez le premier propriétaire à ajouter une visite vidéo pour propulser votre bien !
          </p>
          <button
            onClick={() => setSelectedFilter('all')}
            className="px-4 py-2 rounded-xl bg-[#E5C78B] text-[#123C32] font-bold text-xs cursor-pointer"
          >
            Voir tous les réels
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          className={`w-full h-full no-scrollbar ${
            commentDrawerReel
              ? 'overflow-y-hidden'
              : 'overflow-y-scroll snap-y snap-mandatory'
          }`}
          style={{
            scrollSnapType: commentDrawerReel ? 'none' : 'y mandatory',
          }}
        >
          {filteredReels.map((reel, index) => (
            <ReelItem
              key={reel.id}
              reel={reel}
              isActive={index === activeIndex}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
              isAuthenticated={isUserLoggedIn}
              onRequireAuth={() => setAuthModalOpen(true)}
              onOpenComments={handleOpenComments}
              isCommentsOpen={commentDrawerReel?.id === reel.id}
            />
          ))}
        </div>
      )}

      {/* ── BANNIÈRE BIEN INTROUVABLE (DEEP LINK) ── */}
      {missingPropertyNotice && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#123C32] border border-[#E5C78B] text-[#F8F6F0] text-xs font-bold shadow-2xl">
          Ce bien immobilier n'est plus disponible dans les Réels.
        </div>
      )}

      {/* ── TIROIR DES COMMENTAIRES (BOTTOM SHEET) ── */}
      <ReelCommentsDrawer
        isOpen={Boolean(commentDrawerReel)}
        onClose={() => {
          setCommentDrawerReel(null);
          setHighlightCommentId(null);
        }}
        propertyId={commentDrawerReel?.id}
        propertyTitle={
          commentDrawerReel
            ? `${commentDrawerReel.title} — ${
                commentDrawerReel.commune || commentDrawerReel.city || ''
              }`
            : ''
        }
        propertyOwnerId={
          commentDrawerReel?.host_id || commentDrawerReel?.owner_id
        }
        currentUser={user}
        isAuthenticated={isUserLoggedIn}
        onRequireAuth={() => setAuthModalOpen(true)}
        onCommentCountChange={handleCommentCountChange}
        highlightCommentId={highlightCommentId}
        onHighlightConsumed={() => setHighlightCommentId(null)}
        mode="drawer"
      />

      {/* ── MODALE D'INVITATION À LA CONNEXION ── */}
      <AuthPromptModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

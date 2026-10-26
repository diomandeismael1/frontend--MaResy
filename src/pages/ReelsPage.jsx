// src/pages/ReelsPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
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
} from 'lucide-react';
import api from '../services/api';
import BrandLogo from '../components/common/BrandLogo';

// Données de démonstration si aucune vidéo n'est encore enregistrée en base
const DEMO_REELS = [
  {
    id: 'demo-residence-1',
    title: 'Villa Perle d\'Ivoire avec Piscine Privée',
    description: 'Somptueuse résidence meublée 4 pièces tout confort à Cocody Angré 8ème Tranche. Décoration raffinée, climatisation complète, groupe électrogène et sécurité H24.',
    price: 65000,
    price_per_night: 65000,
    price_frequency: 'night',
    city: 'Abidjan',
    commune: 'Cocody',
    quarter: 'Angré 8ème Tranche',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-living-room-42844-large.mp4',
    cover_image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1080&q=80',
    host_name: 'Kouassi Kouamé',
    listing_type: 'residence',
    type_residence: 'residence',
    is_boosted: true,
  },
  {
    id: 'demo-residence-2',
    title: 'Appartement Haut Standing Vue Lagune',
    description: 'Superbe 3 pièces entièrement meublé et équipé au Plateau. Balcon panoramique sur la lagune Ébrié, fibre optique haut débit et conciergerie privée.',
    price: 85000,
    price_per_night: 85000,
    price_frequency: 'night',
    city: 'Abidjan',
    commune: 'Plateau',
    quarter: 'Centre des Affaires',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-interior-of-a-luxurious-modern-house-41525-large.mp4',
    cover_image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1080&q=80',
    host_name: 'Agence Ivoire Prestige',
    listing_type: 'residence',
    type_residence: 'residence',
    is_boosted: true,
  },
  {
    id: 'demo-residence-3',
    title: 'Villa Duplex Jardin & Piscine - Zone 4',
    description: 'Havre de paix au cœur de Marcory Zone 4. Idéal pour séjours d\'affaires ou vacances en famille. Proche des meilleurs restaurants et commerces.',
    price: 110000,
    price_per_night: 110000,
    price_frequency: 'night',
    city: 'Abidjan',
    commune: 'Marcory',
    quarter: 'Zone 4C',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-set-of-plate-napkin-and-fork-served-on-dining-table-41527-large.mp4',
    cover_image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1080&q=80',
    host_name: 'Mme Bamba Fatou',
    listing_type: 'residence',
    type_residence: 'residence',
    is_boosted: false,
  },
];

// Formatage du prix en Francs CFA
function formatPrice(amount, frequency = 'night') {
  if (!amount) return 'Prix sur demande';
  const formatted = Math.round(amount).toLocaleString('fr-FR');
  const unit = frequency === 'month' ? '/ mois' : frequency === 'total' ? 'FCFA' : '/ nuit';
  return `${formatted} FCFA ${unit}`.trim();
}

/**
 * Composant de carte vidéo individuelle pour le flux Réels
 */
function ReelItem({
  reel,
  isActive,
  isMuted,
  onToggleMute,
  onNext,
  onPrev,
}) {
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [showPlayPulse, setShowPlayPulse] = useState(false);
  const [pulseIcon, setPulseIcon] = useState('play'); // 'play' ou 'pause'
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 24) + 12);
  const [showDoubleTapHeart, setShowDoubleTapHeart] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  const lastTapRef = useRef(0);

  // Synchronisation de la lecture avec l'état actif (IntersectionObserver)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      video.muted = isMuted;
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // En cas de blocage d'autoplay avec son, on force en muet
        video.muted = true;
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      });
    } else {
      video.pause();
      video.currentTime = 0;
      setIsPlaying(false);
    }
  }, [isActive, isMuted]);

  // Synchronisation du son
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Clic simple pour Pause/Play et Double clic pour Like
  const handleContainerClick = (e) => {
    // Si le clic provient d'un bouton ou lien d'action, on ne fait rien
    if (e.target.closest('button') || e.target.closest('a')) {
      return;
    }

    const now = Date.now();
    const timeSinceLastTap = now - lastTapRef.current;

    if (timeSinceLastTap < 300) {
      // Double tap -> J'aime
      setIsLiked(true);
      setLikeCount((c) => (isLiked ? c : c + 1));
      setShowDoubleTapHeart(true);
      setTimeout(() => setShowDoubleTapHeart(false), 800);
      lastTapRef.current = 0;
      return;
    }

    lastTapRef.current = now;

    // Simple tap -> Bascule Play / Pause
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
    setIsLiked((prev) => {
      setLikeCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const handleSaveClick = (e) => {
    e.stopPropagation();
    setIsSaved((prev) => !prev);
  };

  const handleShareClick = async (e) => {
    e.stopPropagation();
    const shareData = {
      title: `${reel.title} sur IMOYA`,
      text: `Découvrez cette annonce immobilière en vidéo sur IMOYA : ${reel.title} (${reel.city})`,
      url: `${window.location.origin}/properties/${reel.id}`,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch {}
    } else {
      // Fallback : copie du lien dans le presse-papiers
      try {
        await navigator.clipboard.writeText(shareData.url);
        setCopiedToast(true);
        setTimeout(() => setCopiedToast(false), 2500);
      } catch {}
    }
  };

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
      <div className="absolute inset-x-0 bottom-0 h-72 pointer-events-none bg-gradient-to-t from-black via-black/60 to-transparent" />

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

      {/* ── ACTIONS FLOTTANTES CÔTÉ DROIT ── */}
      <div className="absolute right-3.5 bottom-28 z-30 flex flex-col items-center gap-4">
        {/* Hôte / Avatar */}
        <div className="relative group">
          <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-[#E5C78B] to-emerald-400 shadow-lg">
            <div className="w-full h-full rounded-full bg-[#123C32] text-[#E5C78B] font-bold text-xs flex items-center justify-center overflow-hidden">
              {reel.host_avatar ? (
                <img src={reel.host_avatar} alt={reel.host_name} className="w-full h-full object-cover" />
              ) : (
                reel.host_name?.charAt(0) || 'I'
              )}
            </div>
          </div>
          <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border border-black">
            <ShieldCheck className="w-3 h-3" />
          </span>
        </div>

        {/* Bouton J'aime */}
        <button
          type="button"
          onClick={handleLikeClick}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform"
          title="J'aime cette vidéo"
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
            isLiked ? 'bg-rose-500/20 border-rose-500/40 text-rose-500' : 'bg-black/40 border-white/20 text-white'
          }`}>
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500' : ''}`} />
          </div>
          <span className="text-[11px] font-semibold drop-shadow">{likeCount}</span>
        </button>

        {/* Bouton Enregistrer / Favori */}
        <button
          type="button"
          onClick={handleSaveClick}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform"
          title="Sauvegarder l'annonce"
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
            isSaved ? 'bg-[#E5C78B]/20 border-[#E5C78B]/60 text-[#E5C78B]' : 'bg-black/40 border-white/20 text-white'
          }`}>
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-[#E5C78B]' : ''}`} />
          </div>
          <span className="text-[11px] font-semibold drop-shadow">{isSaved ? 'Enregistré' : 'Favori'}</span>
        </button>

        {/* Bouton Son (Muet / Actif) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform"
          title={isMuted ? 'Activer le son' : 'Couper le son'}
        >
          <div className="w-11 h-11 rounded-full bg-black/40 border border-white/20 backdrop-blur-md flex items-center justify-center">
            {isMuted ? <VolumeX className="w-5 h-5 text-slate-300" /> : <Volume2 className="w-5 h-5 text-[#E5C78B]" />}
          </div>
          <span className="text-[10px] font-medium drop-shadow">{isMuted ? 'Muet' : 'Audio'}</span>
        </button>

        {/* Bouton Partager */}
        <button
          type="button"
          onClick={handleShareClick}
          className="flex flex-col items-center gap-1 text-white active:scale-75 transition-transform"
          title="Partager cette annonce"
        >
          <div className="w-11 h-11 rounded-full bg-black/40 border border-white/20 backdrop-blur-md flex items-center justify-center">
            <Share2 className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-semibold drop-shadow">Partager</span>
        </button>
      </div>

      {/* ── OVERLAY D'INFORMATIONS DU LOGEMENT (BAS GAUCHE) ── */}
      <div className="absolute left-4 right-20 bottom-24 z-30 space-y-2.5 text-left pointer-events-none">
        {/* Badge certification & Type de bien */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#123C32]/90 text-[#E5C78B] border border-[#E5C78B]/40 backdrop-blur-md shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E5C78B]" />
            <span>Vérifié IMOYA · ACD</span>
          </span>

          {reel.is_boosted && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/90 text-white backdrop-blur-md shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span>Coup de cœur</span>
            </span>
          )}
        </div>

        {/* Titre & Localisation */}
        <div>
          <h2 className="text-white text-base sm:text-lg font-extrabold leading-snug drop-shadow line-clamp-2">
            {reel.title}
          </h2>
          <div className="flex items-center gap-1.5 text-slate-200 text-xs mt-1 drop-shadow font-medium">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate">{reel.commune ? `${reel.commune}, ` : ''}{reel.city}</span>
          </div>
        </div>

        {/* Prix & Bouton Call To Action */}
        <div className="flex items-center gap-3 pt-1 pointer-events-auto">
          {/* Badge Prix */}
          <div className="bg-black/60 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-xl">
            <span className="text-xs text-slate-300 block">Tarif</span>
            <span className="text-sm sm:text-base font-extrabold text-[#E5C78B]">
              {formatPrice(reel.price || reel.price_per_night, reel.price_frequency)}
            </span>
          </div>

          {/* Bouton Voir l'annonce */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/properties/${reel.id}`);
            }}
            className="flex-1 max-w-[170px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#123C32] to-[#28665A] hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-xl border border-[#E5C78B]/40 active:scale-95 transition-all cursor-pointer group"
          >
            <Eye className="w-4 h-4 text-[#E5C78B] group-hover:scale-110 transition-transform" />
            <span>Voir l'annonce</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Page principale du flux vidéo plein écran vertical ("Reels / Shorts IMOYA")
 */
export default function ReelsPage() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Chargement des vidéos réelles depuis l'API backend
  const fetchReels = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/properties/reels');
      const loaded = res.data?.reels || [];
      if (loaded.length > 0) {
        setReels(loaded);
      } else {
        // Fallback démo élégant pour tester immédiatement le lecteur
        setReels(DEMO_REELS);
      }
    } catch (err) {
      console.warn('[ReelsPage] API indisponible ou vide, utilisation du feed démo:', err);
      setReels(DEMO_REELS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReels();
  }, [fetchReels]);

  // Filtrage selon la catégorie sélectionnée
  const filteredReels = reels.filter((r) => {
    if (selectedFilter === 'all') return true;
    return r.listing_type === selectedFilter || r.type_residence === selectedFilter;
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
          <h3 className="text-lg font-bold text-white">Aucune vidéo dans cette catégorie</h3>
          <p className="text-xs text-slate-400 max-w-xs">
            Soyez le premier propriétaire à ajouter une visite vidéo pour propulser votre bien !
          </p>
          <button
            onClick={() => setSelectedFilter('all')}
            className="px-4 py-2 rounded-xl bg-[#E5C78B] text-[#123C32] font-bold text-xs"
          >
            Voir tous les réels
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
          style={{ scrollSnapType: 'y mandatory' }}
        >
          {filteredReels.map((reel, index) => (
            <ReelItem
              key={reel.id}
              reel={reel}
              isActive={index === activeIndex}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

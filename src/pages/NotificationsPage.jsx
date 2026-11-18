// src/pages/NotificationsPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bell,
  MessageCircle,
  CalendarCheck,
  Building2,
  CheckCheck,
  ChevronRight,
  Sparkles,
  Loader2,
  RefreshCw,
  Plus,
  Check,
} from 'lucide-react';
import api from '../services/api';
import { fetchUnreadCount } from '../features/notifications/notificationSlice';
import { sanitizeTargetUrl } from '../utils/deepLink';
import { formatRelativeTime } from '../components/reels/ReelCommentsDrawer';

const NOTIFICATION_TYPE_CONFIG = {
  NEW_COMMENT: {
    label: 'Nouveau commentaire',
    icon: MessageCircle,
    badgeClass: 'bg-[#123C32]/10 text-[#123C32] border-[#123C32]/20',
    iconBg: 'bg-[#123C32] text-[#E5C78B]',
  },
  COMMENT_REPLY: {
    label: 'Réponse propriétaire',
    icon: MessageCircle,
    badgeClass: 'bg-[#E5C78B]/25 text-[#123C32] border-[#E5C78B]',
    iconBg: 'bg-[#123C32] text-[#E5C78B]',
  },
  VISIT_REQUEST: {
    label: 'Rendez-vous de visite',
    icon: CalendarCheck,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconBg: 'bg-[#28665A] text-white',
  },
  BOOKING_UPDATE: {
    label: 'Séjour & Réservation',
    icon: Building2,
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    iconBg: 'bg-[#123C32] text-[#E5C78B]',
  },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated } = useSelector((state) => state.auth || {});

  // 1. États du composant (pagination par limit et offset)
  const [notifications, setNotifications] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const limit = 5;

  // 2. Chargement initial / réinitialisation (offset = 0, limit = 5)
  const loadFirstBatch = useCallback(
    async (filterUnread = unreadOnly) => {
      if (!isAuthenticated) return;
      setLoading(true);
      try {
        const res = await api.get('/notifications', {
          params: {
            limit,
            offset: 0,
            unread_only: filterUnread,
          },
        });
        const data = res.data || {};
        const items = Array.isArray(data.notifications) ? data.notifications : [];
        setNotifications(items);
        setOffset(0);
        setHasMore(Boolean(data.has_more));
        setTotalCount(Number(data.total_count ?? items.length));
        const unread = Number(data.unread_count ?? 0);
        setUnreadCount(unread);
        // Synchroniser le badge global (Navbar / BottomNav)
        dispatch(fetchUnreadCount());
      } catch (err) {
        console.error('Erreur lors du chargement des notifications:', err);
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, unreadOnly, dispatch]
  );

  useEffect(() => {
    loadFirstBatch(unreadOnly);
  }, [loadFirstBatch, unreadOnly]);

  // 3. Chargement du bloc suivant de 5 notifications via le bouton « Voir plus »
  const handleLoadMore = async () => {
    if (!hasMore || loadingMore) return;
    const nextOffset = offset + limit;
    setLoadingMore(true);

    try {
      const res = await api.get('/notifications', {
        params: {
          limit,
          offset: nextOffset,
          unread_only: unreadOnly,
        },
      });

      const data = res.data || {};
      const newItems = Array.isArray(data.notifications) ? data.notifications : [];

      // Concaténer le nouveau tableau en évitant les doublons éventuels
      setNotifications((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const uniqueItems = newItems.filter((n) => !existingIds.has(n.id));
        return [...prev, ...uniqueItems];
      });

      setOffset(nextOffset);
      setHasMore(Boolean(data.has_more));
      if (typeof data.total_count === 'number') {
        setTotalCount(data.total_count);
      }
      if (typeof data.unread_count === 'number') {
        setUnreadCount(data.unread_count);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des notifications suivantes:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  // 4. Clic sur une notification (marquage individuel + redirection)
  const handleNotificationClick = async (notif) => {
    if (!notif.is_read && notif.id) {
      try {
        await api.put('/notifications/mark-read', { ids: [notif.id] });
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        dispatch(fetchUnreadCount());
      } catch (err) {
        console.warn('Erreur lors du marquage comme lu:', err);
      }
    }
    const target = sanitizeTargetUrl(notif.target_url || '/', notif);
    navigate(target);
  };

  // 5. Tout marquer comme lu
  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    try {
      await api.put('/notifications/mark-read');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
      dispatch(fetchUnreadCount());
    } catch (err) {
      console.warn('Erreur lors du marquage global comme lu:', err);
    }
  };

  // 6. Changement de filtre (Toutes vs Non lues)
  const handleFilterToggle = (val) => {
    if (val === unreadOnly) return;
    setUnreadOnly(val);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] pt-6 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* En-tête : Centre d'Alertes IMOYA */}
        <div className="bg-[#123C32] text-white rounded-3xl p-6 sm:p-7 border border-[#28665A] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#28665A]/60 border border-[#E5C78B]/50 flex items-center justify-center text-[#E5C78B] shrink-0 shadow-md">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Centre d'Alertes IMOYA
                </h1>
                {unreadCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#E5C78B] text-[#123C32]">
                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Suivez en temps réel les questions sur vos Réels, vos demandes de visite et vos réservations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={() => loadFirstBatch(unreadOnly)}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#E5C78B] transition cursor-pointer disabled:opacity-50"
              title="Actualiser la liste"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E5C78B] hover:brightness-105 text-[#123C32] font-extrabold text-xs transition cursor-pointer shadow-sm active:scale-95"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Tout marquer comme lu</span>
              </button>
            )}
          </div>
        </div>

        {/* Barre d'onglets de filtre (Toutes vs Non lues) */}
        <div className="flex items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-[#E7E8E3] shadow-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleFilterToggle(false)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                !unreadOnly
                  ? 'bg-[#123C32] text-[#E5C78B] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Toutes
            </button>

            <button
              type="button"
              onClick={() => handleFilterToggle(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                unreadOnly
                  ? 'bg-[#123C32] text-[#E5C78B] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span>Non lues</span>
              {unreadCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    unreadOnly ? 'bg-[#E5C78B] text-[#123C32]' : 'bg-slate-200 text-slate-800'
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {notifications.length > 0 && (
            <span className="text-[11px] font-bold text-slate-500 pr-2">
              Affichage : {notifications.length} {totalCount > notifications.length ? `/ ${totalCount}` : ''}
            </span>
          )}
        </div>

        {/* Liste des cartes de notifications */}
        {loading && notifications.length === 0 ? (
          <div className="bg-white rounded-3xl p-14 border border-[#E7E8E3] shadow-xs flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-[#123C32] animate-spin" />
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">
              Chargement de vos alertes…
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-[#E7E8E3] shadow-xs text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#123C32]/10 border border-[#123C32]/20 text-[#123C32] flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7 text-[#28665A]" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-extrabold text-slate-900">
                {unreadOnly ? 'Aucune notification non lue' : 'Aucune notification pour le moment'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {unreadOnly
                  ? 'Toutes vos notifications sont à jour et ont été consultées.'
                  : "Dès qu'un visiteur commente l'une de vos vidéos Réels, répond à votre question ou planifie une visite, l'alerte s'affichera ici."}
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              {unreadOnly ? (
                <button
                  type="button"
                  onClick={() => handleFilterToggle(false)}
                  className="px-5 py-2.5 rounded-2xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-extrabold transition cursor-pointer shadow-sm"
                >
                  Voir toutes les notifications
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/reels')}
                    className="px-5 py-2.5 rounded-2xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-extrabold transition cursor-pointer shadow-sm"
                  >
                    Découvrir les Réels
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="px-5 py-2.5 rounded-2xl bg-[#F8F6F0] hover:bg-slate-200/70 text-[#123C32] border border-[#E7E8E3] text-xs font-bold transition cursor-pointer"
                  >
                    Explorer les biens
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => {
              const config = NOTIFICATION_TYPE_CONFIG[notif.type] || {
                label: 'Notification IMOYA',
                icon: Bell,
                badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                iconBg: 'bg-[#123C32] text-[#E5C78B]',
              };
              const Icon = config.icon;
              const isUnread = !notif.is_read;

              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => handleNotificationClick(notif)}
                  className={`w-full text-left rounded-3xl p-4 sm:p-5 border transition-all flex items-start gap-4 cursor-pointer group ${
                    isUnread
                      ? 'bg-white border-[#E5C78B] shadow-md ring-1 ring-[#E5C78B]/40'
                      : 'bg-white/80 hover:bg-white border-[#E7E8E3] shadow-2xs'
                  }`}
                >
                  {/* Icône selon le type métier */}
                  <div
                    className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center shadow-xs ${config.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Corps de la notification */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${config.badgeClass}`}
                      >
                        {config.label}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {formatRelativeTime(notif.created_at)}
                      </span>
                    </div>

                    <h3
                      className={`text-sm sm:text-base mt-1.5 truncate ${
                        isUnread ? 'font-black text-[#123C32]' : 'font-bold text-slate-800'
                      }`}
                    >
                      {notif.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                      {notif.body}
                    </p>
                  </div>

                  {/* Pastille non lue & chevron */}
                  <div className="flex items-center gap-2 self-center shrink-0">
                    {isUnread && (
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-[#E5C78B] ring-2 ring-[#123C32]"
                        title="Non lue"
                      />
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}

            {/* Bouton « Voir plus (+5) » */}
            {hasMore && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#123C32] hover:bg-[#28665A] active:scale-98 text-[#E5C78B] font-extrabold text-xs sm:text-sm transition shadow-md disabled:opacity-60 cursor-pointer"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#E5C78B]" />
                      <span>Chargement en cours…</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-[#E5C78B]" />
                      <span>Voir plus (+5)</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Message de fin de liste */}
            {!hasMore && notifications.length > 0 && (
              <div className="pt-4 pb-2 text-center text-xs font-bold text-slate-400 flex items-center justify-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-slate-400" />
                <span>Vous avez atteint la fin de vos notifications</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

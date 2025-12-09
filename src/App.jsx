// src/App.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import {
  songs as songsData,
  artists,
  albums,
  defaultPlaylists,
  notificationsMock,
} from "./data";
import "./styles.css";

const PAGES = {
  EXPLORE: "explore",
  GENRES: "genres",
  ALBUMS: "albums",
  ARTISTS: "artists",
  FAVOURITES: "favourites",
  POPULAR: "popular",
  MY_MUSIC: "my-music",
  SEARCH: "search",
  ARTIST_DETAIL: "artist-detail",
  ALBUM_DETAIL: "album-detail",
  PLAYLIST_DETAIL: "playlist-detail",
};

const REPEAT = {
  OFF: "off",
  ALL: "all",
  ONE: "one",
};

export default function App() {
  const audioRef = useRef(null);

  const [activePage, setActivePage] = useState(PAGES.EXPLORE);
  const [songs] = useState(songsData);
  const [playlists, setPlaylists] = useState(defaultPlaylists);
  const [currentTrack, setCurrentTrack] = useState(songs[0]);
  const [queue, setQueue] = useState(songs);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(REPEAT.OFF);
  const [favourites, setFavourites] = useState(() => {
    try {
      const saved = localStorage.getItem("favourites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [showQueue, setShowQueue] = useState(false);
  const [activeArtistId, setActiveArtistId] = useState(null);
  const [activeAlbumId, setActiveAlbumId] = useState(null);
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [newPlaylistModal, setNewPlaylistModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistDesc, setNewPlaylistDesc] = useState("");

  useEffect(() => {
    document.body.classList.toggle("light-theme", theme === "light");
  }, [theme]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current
        .play()
        .catch(() => {}); // ignore autoplay errors
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    localStorage.setItem("favourites", JSON.stringify(favourites));
  }, [favourites]);

  const currentArtist = useMemo(
    () => artists.find((a) => a.id === currentTrack?.artistId),
    [currentTrack]
  );

  const currentAlbum = useMemo(
    () => albums.find((a) => a.id === currentTrack?.albumId),
    [currentTrack]
  );

  const formattedTime = (sec) => {
    if (!sec && sec !== 0) return "0:00";
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, "0")}`;
  };

  const setTrackFromQueue = (index) => {
    if (!queue.length) return;
    const clamped = Math.max(0, Math.min(queue.length - 1, index));
    setQueueIndex(clamped);
    setCurrentTrack(queue[clamped]);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handlePlayTrackList = (trackList, startIndex = 0) => {
    if (!trackList.length) return;
    setQueue(trackList);
    setTrackFromQueue(startIndex);
  };

  const handlePlayTrack = (track, list) => {
    const baseList = list && list.length ? list : songs;
    const index = baseList.findIndex((s) => s.id === track.id);
    handlePlayTrackList(baseList, index === -1 ? 0 : index);
  };

  const handleTogglePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleNext = () => {
    if (!queue.length) return;
    if (repeatMode === REPEAT.ONE) {
      setCurrentTime(0);
      if (audioRef.current) audioRef.current.currentTime = 0;
      setIsPlaying(true);
      return;
    }

    let nextIndex = queueIndex + 1;
    if (nextIndex >= queue.length) {
      if (repeatMode === REPEAT.ALL) {
        nextIndex = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    }
    setTrackFromQueue(nextIndex);
  };

  const handlePrevious = () => {
    if (!queue.length) return;
    let prevIndex = queueIndex - 1;
    if (prevIndex < 0) {
      if (repeatMode === REPEAT.ALL) prevIndex = queue.length - 1;
      else {
        setCurrentTime(0);
        if (audioRef.current) audioRef.current.currentTime = 0;
        return;
      }
    }
    if (shuffle) {
      prevIndex = Math.floor(Math.random() * queue.length);
    }
    setTrackFromQueue(prevIndex);
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleSeek = (e) => {
    const value = Number(e.target.value);
    if (!audioRef.current) return;
    const newTime = (value / 100) * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const value = Number(e.target.value);
    setVolume(value / 100);
  };

  const handleToggleFavourite = (trackId) => {
    setFavourites((prev) =>
      prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [...prev, trackId]
    );
  };

  const handleRepeatToggle = () => {
    setRepeatMode((prev) => {
      if (prev === REPEAT.OFF) return REPEAT.ALL;
      if (prev === REPEAT.ALL) return REPEAT.ONE;
      return REPEAT.OFF;
    });
  };

  const handleCreatePlaylist = () => {
    if (!newPlaylistName.trim()) return;
    const newPl = {
      id: `user-${Date.now()}`,
      name: newPlaylistName.trim(),
      description: newPlaylistDesc.trim(),
      cover:
        "https://images.pexels.com/photos/164745/pexels-photo-164745.jpeg?auto=compress&w=400",
      trackIds: [],
      system: false,
    };
    setPlaylists((prev) => [...prev, newPl]);
    setNewPlaylistName("");
    setNewPlaylistDesc("");
    setNewPlaylistModal(false);
    setActivePage(PAGES.MY_MUSIC);
  };

  const handleAddTrackToPlaylist = (trackId, playlistId) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId && !pl.trackIds.includes(trackId)
          ? { ...pl, trackIds: [...pl.trackIds, trackId] }
          : pl
      )
    );
  };

  const handleDeletePlaylist = (playlistId) => {
    setPlaylists((prev) =>
      prev.filter((pl) => pl.id !== playlistId || pl.system)
    );
  };

  const handleOpenArtist = (id) => {
    setActiveArtistId(id);
    setActivePage(PAGES.ARTIST_DETAIL);
  };

  const handleOpenAlbum = (id) => {
    setActiveAlbumId(id);
    setActivePage(PAGES.ALBUM_DETAIL);
  };

  const handleOpenPlaylist = (id) => {
    setActivePlaylistId(id);
    setActivePage(PAGES.PLAYLIST_DETAIL);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActivePage(PAGES.SEARCH);
  };

  const searchResults = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return { songs: [], artists: [], albums: [], playlists: [] };
    return {
      songs: songs.filter(
        (s) =>
          s.title.toLowerCase().includes(term) ||
          (artists.find((a) => a.id === s.artistId)?.name || "")
            .toLowerCase()
            .includes(term)
      ),
      artists: artists.filter((a) => a.name.toLowerCase().includes(term)),
      albums: albums.filter((a) => a.name.toLowerCase().includes(term)),
      playlists: playlists.filter((p) =>
        p.name.toLowerCase().includes(term)
      ),
    };
  }, [searchTerm, songs, playlists]);

  const nowPlayingProgress =
    duration > 0 ? (currentTime / duration) * 100 : 0;

  const queueReordered = (fromIndex, toIndex) => {
    const updated = [...queue];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setQueue(updated);
    if (fromIndex === queueIndex) setQueueIndex(toIndex);
  };

  // Simple drag & drop for queue
  const [dragIndex, setDragIndex] = useState(null);

  const activeArtist = artists.find((a) => a.id === activeArtistId);
  const activeAlbum = albums.find((a) => a.id === activeAlbumId);
  const activePlaylist = playlists.find((p) => p.id === activePlaylistId);

  const favSongs = songs.filter((s) => favourites.includes(s.id));

  const popularSongs = [...songs].sort((a, b) => a.id - b.id); // mock

  const heroPlaylistRow = playlists.slice(0, 3);

  return (
    <div className="app">
      <audio
        ref={audioRef}
        src={currentTrack?.audio}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onEnded={handleEnded}
      />

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={handleTogglePlayPause}
        progress={nowPlayingProgress}
      />

      <main className="main">
        <TopBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onSearchSubmit={handleSearchSubmit}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          notifications={notificationsMock}
          setShowSettings={setShowSettings}
        />

        {activePage === PAGES.EXPLORE && (
          <ExplorePage
            playlists={heroPlaylistRow}
            songs={songs}
            onPlayPlaylist={(pl) =>
              handlePlayTrackList(
                pl.trackIds.map(
                  (id) => songs.find((s) => s.id === id) || songs[0]
                )
              )
            }
            onPlayTrack={handlePlayTrack}
            onOpenPlaylist={handleOpenPlaylist}
            favourites={favourites}
          />
        )}

        {activePage === PAGES.GENRES && (
          <GenresPage songs={songs} onPlayTrack={handlePlayTrack} />
        )}

        {activePage === PAGES.ALBUMS && (
          <AlbumsPage
            albums={albums}
            songs={songs}
            onOpenAlbum={handleOpenAlbum}
            onPlayAlbum={(albumId) =>
              handlePlayTrackList(
                songs.filter((s) => s.albumId === albumId)
              )
            }
          />
        )}

        {activePage === PAGES.ARTISTS && (
          <ArtistsPage
            artists={artists}
            onOpenArtist={handleOpenArtist}
          />
        )}

        {activePage === PAGES.FAVOURITES && (
          <FavouritesPage
            songs={favSongs}
            onPlayTrack={(track) => handlePlayTrack(track, favSongs)}
            onToggleFavourite={handleToggleFavourite}
          />
        )}

        {activePage === PAGES.POPULAR && (
          <TrendingSection
            title="Popular"
            songs={popularSongs}
            onPlayTrack={(track) => handlePlayTrack(track, popularSongs)}
            favourites={favourites}
            onToggleFavourite={handleToggleFavourite}
          />
        )}

        {activePage === PAGES.MY_MUSIC && (
          <MyMusicPage
            playlists={playlists}
            songs={songs}
            onOpenPlaylist={handleOpenPlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onNewPlaylist={() => setNewPlaylistModal(true)}
          />
        )}

        {activePage === PAGES.SEARCH && (
          <SearchPage
            searchTerm={searchTerm}
            results={searchResults}
            onPlayTrack={handlePlayTrack}
            onOpenArtist={handleOpenArtist}
            onOpenAlbum={handleOpenAlbum}
            onOpenPlaylist={handleOpenPlaylist}
          />
        )}

        {activePage === PAGES.ARTIST_DETAIL && activeArtist && (
          <ArtistDetailPage
            artist={activeArtist}
            songs={songs.filter((s) => s.artistId === activeArtist.id)}
            albums={albums.filter((a) => a.artistId === activeArtist.id)}
            onPlayTrack={(track) =>
              handlePlayTrack(
                track,
                songs.filter((s) => s.artistId === activeArtist.id)
              )
            }
            onOpenAlbum={handleOpenAlbum}
          />
        )}

        {activePage === PAGES.ALBUM_DETAIL && activeAlbum && (
          <AlbumDetailPage
            album={activeAlbum}
            songs={songs.filter((s) => s.albumId === activeAlbum.id)}
            onPlayAlbum={() =>
              handlePlayTrackList(
                songs.filter((s) => s.albumId === activeAlbum.id)
              )
            }
            onPlayTrack={(track) =>
              handlePlayTrack(
                track,
                songs.filter((s) => s.albumId === activeAlbum.id)
              )
            }
          />
        )}

        {activePage === PAGES.PLAYLIST_DETAIL && activePlaylist && (
          <PlaylistDetailPage
            playlist={activePlaylist}
            songs={songs.filter((s) =>
              activePlaylist.trackIds.includes(s.id)
            )}
            onPlayPlaylist={() =>
              handlePlayTrackList(
                songs.filter((s) =>
                  activePlaylist.trackIds.includes(s.id)
                )
              )
            }
            onPlayTrack={(track) =>
              handlePlayTrack(
                track,
                songs.filter((s) =>
                  activePlaylist.trackIds.includes(s.id)
                )
              )
            }
          />
        )}
      </main>

      <RightPanel
        topArtists={artists}
        onOpenArtist={handleOpenArtist}
        currentTrack={currentTrack}
        currentArtist={currentArtist}
        currentAlbum={currentAlbum}
        isPlaying={isPlaying}
        onPlayPause={handleTogglePlayPause}
        progress={nowPlayingProgress}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        shuffle={shuffle}
        setShuffle={setShuffle}
        repeatMode={repeatMode}
        onRepeatToggle={handleRepeatToggle}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        favourites={favourites}
        onToggleFavourite={handleToggleFavourite}
        onShowQueue={() => setShowQueue(true)}
      />

      <BottomPlayer
        track={currentTrack}
        artist={currentArtist}
        isPlaying={isPlaying}
        onPlayPause={handleTogglePlayPause}
        onNext={handleNext}
        onPrevious={handlePrevious}
        progress={nowPlayingProgress}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        shuffle={shuffle}
        setShuffle={setShuffle}
        repeatMode={repeatMode}
        onRepeatToggle={handleRepeatToggle}
        onShowQueue={() => setShowQueue(true)}
      />

      {showQueue && (
        <QueueDrawer
          queue={queue}
          queueIndex={queueIndex}
          onClose={() => setShowQueue(false)}
          onPlayIndex={setTrackFromQueue}
          dragIndex={dragIndex}
          setDragIndex={setDragIndex}
          onReorder={queueReordered}
        />
      )}

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          theme={theme}
          setTheme={setTheme}
        />
      )}

      {newPlaylistModal && (
        <NewPlaylistModal
          onClose={() => setNewPlaylistModal(false)}
          name={newPlaylistName}
          setName={setNewPlaylistName}
          desc={newPlaylistDesc}
          setDesc={setNewPlaylistDesc}
          onCreate={handleCreatePlaylist}
        />
      )}
    </div>
  );
}

/* ------------------ LAYOUT COMPONENTS ------------------ */

function Sidebar({
  activePage,
  setActivePage,
  currentTrack,
  isPlaying,
  onPlayPause,
  progress,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-profile">
        <div className="sidebar-avatar" />
        <div>
          <p className="sidebar-greeting">Hi,</p>
          <p className="sidebar-name">Ahmad Fauzi</p>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-section-title">Menu</p>
        <SidebarItem
          label="Explore"
          active={activePage === PAGES.EXPLORE}
          onClick={() => setActivePage(PAGES.EXPLORE)}
        />
        <SidebarItem
          label="Genres"
          active={activePage === PAGES.GENRES}
          onClick={() => setActivePage(PAGES.GENRES)}
        />
        <SidebarItem
          label="Albums"
          active={activePage === PAGES.ALBUMS}
          onClick={() => setActivePage(PAGES.ALBUMS)}
        />
        <SidebarItem
          label="Artists"
          active={activePage === PAGES.ARTISTS}
          onClick={() => setActivePage(PAGES.ARTISTS)}
        />
      </div>

      <div className="sidebar-section">
        <p className="sidebar-section-title">Library</p>
        <SidebarItem
          label="Favourites"
          active={activePage === PAGES.FAVOURITES}
          onClick={() => setActivePage(PAGES.FAVOURITES)}
        />
        <SidebarItem
          label="Popular"
          active={activePage === PAGES.POPULAR}
          onClick={() => setActivePage(PAGES.POPULAR)}
        />
        <SidebarItem
          label="My Music"
          active={activePage === PAGES.MY_MUSIC}
          onClick={() => setActivePage(PAGES.MY_MUSIC)}
        />
      </div>

      <MiniPlayer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={onPlayPause}
        progress={progress}
      />
    </aside>
  );
}

function SidebarItem({ label, active, onClick }) {
  return (
    <button
      className={`sidebar-item ${active ? "sidebar-item-active" : ""}`}
      onClick={onClick}
    >
      <span className="sidebar-item-dot">●</span>
      <span>{label}</span>
    </button>
  );
}

function MiniPlayer({ currentTrack, isPlaying, onPlayPause, progress }) {
  if (!currentTrack) return null;
  return (
    <div className="mini-player">
      <div className="mini-track-info">
        <div
          className="mini-cover"
          style={{ backgroundImage: `url(${currentTrack.cover})` }}
        />
        <div>
          <p className="mini-title">{currentTrack.title}</p>
          <p className="mini-artist">Now Playing</p>
        </div>
      </div>
      <div className="mini-controls">
        <button onClick={onPlayPause} className="icon-button">
          {isPlaying ? "⏸" : "▶"}
        </button>
      </div>
      <div className="mini-progress">
        <div
          className="mini-progress-bar"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function TopBar({
  searchTerm,
  setSearchTerm,
  onSearchSubmit,
  showNotifications,
  setShowNotifications,
  notifications,
  setShowSettings,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="logo">Musiknaja</h1>
        <span className="logo-tagline">Listen to trending songs</span>
      </div>

      <form className="topbar-search" onSubmit={onSearchSubmit}>
        <input
          type="text"
          placeholder="Type here to search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </form>

      <div className="topbar-actions">
        <div className="topbar-icon-wrapper">
          <button
            type="button"
            className="icon-button"
            onClick={() => setShowNotifications((s) => !s)}
          >
            🔔
          </button>
          {showNotifications && (
            <div className="dropdown">
              <p className="dropdown-title">Notifications</p>
              {notifications.map((n) => (
                <p key={n.id} className="dropdown-item">
                  {n.text}
                </p>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={() => setShowSettings(true)}
        >
          ⚙️
        </button>
      </div>
    </header>
  );
}

function RightPanel({
  topArtists,
  onOpenArtist,
  currentTrack,
  currentArtist,
  currentAlbum,
  isPlaying,
  onPlayPause,
  progress,
  currentTime,
  duration,
  onSeek,
  shuffle,
  setShuffle,
  repeatMode,
  onRepeatToggle,
  volume,
  onVolumeChange,
  favourites,
  onToggleFavourite,
  onShowQueue,
}) {
  return (
    <aside className="right-panel">
      <section className="card">
        <div className="section-header">
          <h2>Top Artist</h2>
          <button className="link-button">See More</button>
        </div>
        <div className="top-artists-list">
          {topArtists.map((artist) => (
            <button
              key={artist.id}
              className="top-artist-item"
              onClick={() => onOpenArtist(artist.id)}
            >
              <div
                className="top-artist-avatar"
                style={{ backgroundImage: `url(${artist.avatar})` }}
              />
              <div>
                <p className="top-artist-name">{artist.name}</p>
                <p className="top-artist-meta">
                  {artist.followers} Followers • {artist.plays} Plays
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="card now-playing-card">
        <div
          className="now-playing-cover"
          style={{ backgroundImage: `url(${currentTrack.cover})` }}
        />
        <div className="now-playing-info">
          <p className="now-playing-title">{currentTrack.title}</p>
          <p className="now-playing-meta">
            {currentArtist?.name} • {currentAlbum?.name}
          </p>
        </div>

        <div className="now-playing-time">
          <span>{formatShort(currentTime)}</span>
          <span>{formatShort(duration)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={progress}
          onChange={onSeek}
          className="slider"
        />

        <div className="now-playing-controls">
          <button
            className={`icon-button ${shuffle ? "icon-active" : ""}`}
            onClick={() => setShuffle((s) => !s)}
          >
            🔀
          </button>
          <button className="icon-button" onClick={onPlayPause}>
            {isPlaying ? "⏸" : "▶"}
          </button>
          <button
            className={`icon-button ${
              repeatMode !== REPEAT.OFF ? "icon-active" : ""
            }`}
            onClick={onRepeatToggle}
          >
            {repeatMode === REPEAT.ONE ? "🔁1" : "🔁"}
          </button>
        </div>

        <div className="now-playing-footer">
          <button
            className={`icon-button ${
              favourites.includes(currentTrack.id) ? "icon-active" : ""
            }`}
            onClick={() => onToggleFavourite(currentTrack.id)}
          >
            {favourites.includes(currentTrack.id) ? "♥" : "♡"}
          </button>

          <div className="volume-control">
            <span>🔊</span>
            <input
              type="range"
              min={0}
              max={100}
              value={volume * 100}
              onChange={onVolumeChange}
              className="slider"
            />
          </div>

          <button className="icon-button" onClick={onShowQueue}>
            ☰
          </button>
        </div>
      </section>
    </aside>
  );
}

function BottomPlayer({
  track,
  artist,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  progress,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  shuffle,
  setShuffle,
  repeatMode,
  onRepeatToggle,
  onShowQueue,
}) {
  return (
    <footer className="bottom-player">
      <div className="bottom-player-left">
        <div
          className="bottom-player-cover"
          style={{ backgroundImage: `url(${track.cover})` }}
        />
        <div>
          <p className="bottom-player-title">{track.title}</p>
          <p className="bottom-player-artist">{artist?.name}</p>
        </div>
      </div>

      <div className="bottom-player-center">
        <div className="bottom-player-controls">
          <button
            className={`icon-button ${shuffle ? "icon-active" : ""}`}
            onClick={() => setShuffle((s) => !s)}
          >
            🔀
          </button>
          <button className="icon-button" onClick={onPrevious}>
            ⏮
          </button>
          <button className="icon-button primary" onClick={onPlayPause}>
            {isPlaying ? "⏸" : "▶"}
          </button>
          <button className="icon-button" onClick={onNext}>
            ⏭
          </button>
          <button
            className={`icon-button ${
              repeatMode !== REPEAT.OFF ? "icon-active" : ""
            }`}
            onClick={onRepeatToggle}
          >
            {repeatMode === REPEAT.ONE ? "🔁1" : "🔁"}
          </button>
        </div>

        <div className="bottom-player-progress">
          <span>{formatShort(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={onSeek}
            className="slider"
          />
          <span>{formatShort(duration)}</span>
        </div>
      </div>

      <div className="bottom-player-right">
        <div className="volume-control">
          <span>🔊</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume * 100}
            onChange={onVolumeChange}
            className="slider"
          />
        </div>
        <button className="icon-button" onClick={onShowQueue}>
          ☰
        </button>
      </div>
    </footer>
  );
}

/* ------------------ PAGES ------------------ */

function ExplorePage({
  playlists,
  songs,
  onPlayPlaylist,
  onPlayTrack,
  onOpenPlaylist,
  favourites,
}) {
  return (
    <div className="page">
      <Hero />
      <section className="card">
        <div className="section-header">
          <h2>Playlist</h2>
          <button className="link-button">See More</button>
        </div>
        <div className="playlist-row">
          {playlists.map((pl) => (
            <div key={pl.id} className="playlist-card">
              <div
                className="playlist-cover"
                style={{ backgroundImage: `url(${pl.cover})` }}
                onClick={() => onOpenPlaylist(pl.id)}
              >
                <button
                  className="playlist-play-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayPlaylist(pl);
                  }}
                >
                  ▶
                </button>
              </div>
              <p className="playlist-name">{pl.name}</p>
              <p className="playlist-meta">
                {pl.trackIds.length} Tracks
              </p>
            </div>
          ))}
        </div>
      </section>

      <TrendingSection
        title="Trending"
        songs={songs}
        onPlayTrack={onPlayTrack}
        favourites={favourites}
      />
    </div>
  );
}

function Hero() {
  return (
    <section className="hero card">
      <div className="hero-content">
        <p className="hero-tag">MUSIKNAJA</p>
        <h2>Listen to trending songs all the time</h2>
        <p className="hero-text">
          With Musiknaja, you can get premium music for free anywhere and
          at any time.
        </p>
        <div className="hero-actions">
          <button className="primary-button">Explore Now</button>
          <button className="secondary-button">Upgrade to Premium</button>
        </div>
      </div>
      <div className="hero-image" />
    </section>
  );
}

function TrendingSection({
  title,
  songs,
  onPlayTrack,
  favourites,
  onToggleFavourite,
}) {
  return (
    <section className="card">
      <div className="section-header">
        <h2>{title}</h2>
      </div>
      <table className="tracks-table">
        <tbody>
          {songs.map((song, index) => (
            <tr
              key={song.id}
              className="track-row"
              onClick={() => onPlayTrack(song, songs)}
            >
              <td className="track-index">
                {String(index + 1).padStart(2, "0")}
              </td>
              <td className="track-main">
                <div
                  className="track-cover"
                  style={{ backgroundImage: `url(${song.cover})` }}
                />
                <div>
                  <p className="track-title">{song.title}</p>
                  <p className="track-meta">
                    {artists.find((a) => a.id === song.artistId)?.name} •{" "}
                    {song.genre}
                  </p>
                </div>
              </td>
              <td className="track-duration">
                {formatShort(song.duration)}
              </td>
              <td className="track-actions">
                {onToggleFavourite && (
                  <button
                    className={`icon-button ${
                      favourites.includes(song.id) ? "icon-active" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavourite(song.id);
                    }}
                  >
                    {favourites.includes(song.id) ? "♥" : "♡"}
                  </button>
                )}
                <button
                  className="icon-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayTrack(song, songs);
                  }}
                >
                  ▶
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function GenresPage({ songs, onPlayTrack }) {
  const genres = Array.from(new Set(songs.map((s) => s.genre)));
  return (
    <div className="page">
      <h2 className="page-title">Genres</h2>
      <div className="genre-grid">
        {genres.map((g) => (
          <div key={g} className="genre-card card">
            <p className="genre-name">{g}</p>
            <p className="genre-meta">
              {songs.filter((s) => s.genre === g).length} tracks
            </p>
            <button
              className="link-button"
              onClick={() =>
                onPlayTrack(
                  songs.find((s) => s.genre === g),
                  songs.filter((s) => s.genre === g)
                )
              }
            >
              Play Genre
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AlbumsPage({ albums, songs, onOpenAlbum, onPlayAlbum }) {
  return (
    <div className="page">
      <h2 className="page-title">Albums</h2>
      <div className="albums-grid">
        {albums.map((album) => (
          <div
            key={album.id}
            className="album-card card"
            onClick={() => onOpenAlbum(album.id)}
          >
            <div
              className="album-cover"
              style={{ backgroundImage: `url(${album.cover})` }}
            />
            <p className="album-name">{album.name}</p>
            <p className="album-meta">
              {album.year} •{" "}
              {
                artists.find((a) => a.id === album.artistId)?.name
              }
            </p>
            <button
              className="link-button"
              onClick={(e) => {
                e.stopPropagation();
                onPlayAlbum(album.id);
              }}
            >
              Play Album
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArtistsPage({ artists, onOpenArtist }) {
  return (
    <div className="page">
      <h2 className="page-title">Artists</h2>
      <div className="artists-grid">
        {artists.map((artist) => (
          <button
            key={artist.id}
            className="artist-card card"
            onClick={() => onOpenArtist(artist.id)}
          >
            <div
              className="artist-avatar-large"
              style={{ backgroundImage: `url(${artist.avatar})` }}
            />
            <p className="artist-name">{artist.name}</p>
            <p className="artist-meta">
              {artist.followers} Followers • {artist.plays} Plays
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function FavouritesPage({ songs, onPlayTrack, onToggleFavourite }) {
  return (
    <div className="page">
      <h2 className="page-title">Favourites</h2>
      {songs.length === 0 ? (
        <p className="empty-text">
          No favourite tracks yet. Tap ♥ on a song to add it here.
        </p>
      ) : (
        <TrendingSection
          title="Your Favourite Songs"
          songs={songs}
          onPlayTrack={onPlayTrack}
          favourites={songs.map((s) => s.id)}
          onToggleFavourite={(id) => onToggleFavourite(id)}
        />
      )}
    </div>
  );
}

function MyMusicPage({
  playlists,
  songs,
  onOpenPlaylist,
  onDeletePlaylist,
  onNewPlaylist,
}) {
  return (
    <div className="page">
      <div className="page-header-row">
        <h2 className="page-title">My Music</h2>
        <button className="primary-button" onClick={onNewPlaylist}>
          + New Playlist
        </button>
      </div>
      <div className="playlists-grid">
        {playlists.map((pl) => (
          <div
            key={pl.id}
            className="playlist-card card"
            onClick={() => onOpenPlaylist(pl.id)}
          >
            <div
              className="playlist-cover"
              style={{ backgroundImage: `url(${pl.cover})` }}
            />
            <p className="playlist-name">{pl.name}</p>
            <p className="playlist-meta">
              {pl.trackIds.length} Tracks
            </p>
            {!pl.system && (
              <button
                className="link-button danger"
                onClick={(e) => {
                  e.stopPropagation();
                  if (
                    window.confirm(
                      "Delete this playlist? This cannot be undone."
                    )
                  ) {
                    onDeletePlaylist(pl.id);
                  }
                }}
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SearchPage({
  searchTerm,
  results,
  onPlayTrack,
  onOpenArtist,
  onOpenAlbum,
  onOpenPlaylist,
}) {
  const { songs, artists: a, albums: al, playlists } = results;
  return (
    <div className="page">
      <h2 className="page-title">
        Search results for “{searchTerm || " "}”
      </h2>

      <section className="card">
        <h3>Songs</h3>
        {songs.length === 0 ? (
          <p className="empty-text">No songs found.</p>
        ) : (
          <TrendingSection
            title=""
            songs={songs}
            onPlayTrack={onPlayTrack}
          />
        )}
      </section>

      <section className="card">
        <h3>Artists</h3>
        {a.length === 0 ? (
          <p className="empty-text">No artists found.</p>
        ) : (
          <div className="artists-grid small">
            {a.map((artist) => (
              <button
                key={artist.id}
                className="artist-card card"
                onClick={() => onOpenArtist(artist.id)}
              >
                <div
                  className="artist-avatar-large"
                  style={{ backgroundImage: `url(${artist.avatar})` }}
                />
                <p className="artist-name">{artist.name}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h3>Albums</h3>
        {al.length === 0 ? (
          <p className="empty-text">No albums found.</p>
        ) : (
          <div className="albums-grid small">
            {al.map((album) => (
              <button
                key={album.id}
                className="album-card card"
                onClick={() => onOpenAlbum(album.id)}
              >
                <div
                  className="album-cover"
                  style={{ backgroundImage: `url(${album.cover})` }}
                />
                <p className="album-name">{album.name}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h3>Playlists</h3>
        {playlists.length === 0 ? (
          <p className="empty-text">No playlists found.</p>
        ) : (
          <div className="playlists-grid small">
            {playlists.map((pl) => (
              <button
                key={pl.id}
                className="playlist-card card"
                onClick={() => onOpenPlaylist(pl.id)}
              >
                <div
                  className="playlist-cover"
                  style={{ backgroundImage: `url(${pl.cover})` }}
                />
                <p className="playlist-name">{pl.name}</p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ArtistDetailPage({
  artist,
  songs,
  albums,
  onPlayTrack,
  onOpenAlbum,
}) {
  return (
    <div className="page">
      <section className="card artist-hero">
        <div
          className="artist-avatar-xl"
          style={{ backgroundImage: `url(${artist.avatar})` }}
        />
        <div className="artist-hero-text">
          <p className="artist-hero-label">ARTIST</p>
          <h2>{artist.name}</h2>
          <p className="artist-hero-meta">
            {artist.followers} Followers • {artist.plays} Plays
          </p>
          <p className="artist-hero-bio">{artist.bio}</p>
          <button className="primary-button">Follow</button>
        </div>
      </section>

      <section className="card">
        <div className="section-header">
          <h3>Top Songs</h3>
        </div>
        <TrendingSection
          title=""
          songs={songs}
          onPlayTrack={(track) => onPlayTrack(track)}
        />
      </section>

      <section className="card">
        <div className="section-header">
          <h3>Albums</h3>
        </div>
        <div className="albums-grid small">
          {albums.map((al) => (
            <button
              key={al.id}
              className="album-card card"
              onClick={() => onOpenAlbum(al.id)}
            >
              <div
                className="album-cover"
                style={{ backgroundImage: `url(${al.cover})` }}
              />
              <p className="album-name">{al.name}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function AlbumDetailPage({ album, songs, onPlayAlbum, onPlayTrack }) {
  return (
    <div className="page">
      <section className="card album-hero">
        <div
          className="album-cover-xl"
          style={{ backgroundImage: `url(${album.cover})` }}
        />
        <div className="album-hero-text">
          <p className="album-hero-label">ALBUM</p>
          <h2>{album.name}</h2>
          <p className="album-hero-meta">{album.year}</p>
          <button className="primary-button" onClick={onPlayAlbum}>
            Play Album
          </button>
        </div>
      </section>

      <TrendingSection
        title="Tracks"
        songs={songs}
        onPlayTrack={(track) => onPlayTrack(track)}
      />
    </div>
  );
}

function PlaylistDetailPage({
  playlist,
  songs,
  onPlayPlaylist,
  onPlayTrack,
}) {
  return (
    <div className="page">
      <section className="card album-hero">
        <div
          className="album-cover-xl"
          style={{ backgroundImage: `url(${playlist.cover})` }}
        />
        <div className="album-hero-text">
          <p className="album-hero-label">PLAYLIST</p>
          <h2>{playlist.name}</h2>
          <p className="album-hero-meta">
            {playlist.trackIds.length} Tracks
          </p>
          <p className="album-hero-meta">{playlist.description}</p>
          <button className="primary-button" onClick={onPlayPlaylist}>
            Play Playlist
          </button>
        </div>
      </section>

      <TrendingSection
        title="Tracks"
        songs={songs}
        onPlayTrack={(track) => onPlayTrack(track)}
      />
    </div>
  );
}

/* ------------------ QUEUE & MODALS ------------------ */

function QueueDrawer({
  queue,
  queueIndex,
  onClose,
  onPlayIndex,
  dragIndex,
  setDragIndex,
  onReorder,
}) {
  return (
    <div className="overlay">
      <div className="queue-drawer card">
        <div className="queue-header">
          <h3>Up Next</h3>
          <button className="icon-button" onClick={onClose}>
            ✕
          </button>
        </div>
        <ul className="queue-list">
          {queue.map((track, i) => (
            <li
              key={track.id + "-" + i}
              className={`queue-item ${
                i === queueIndex ? "queue-item-active" : ""
              }`}
              draggable
              onClick={() => onPlayIndex(i)}
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex === null) return;
                onReorder(dragIndex, i);
                setDragIndex(null);
              }}
            >
              <span className="queue-handle">⋮⋮</span>
              <span className="queue-title">{track.title}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SettingsModal({ onClose, theme, setTheme }) {
  return (
    <div className="overlay">
      <div className="settings-modal card">
        <div className="settings-header">
          <h3>Settings</h3>
          <button className="icon-button" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="settings-section">
          <p className="settings-label">Theme</p>
          <div className="settings-row">
            <button
              className={`chip ${theme === "dark" ? "chip-active" : ""}`}
              onClick={() => setTheme("dark")}
            >
              Dark
            </button>
            <button
              className={`chip ${theme === "light" ? "chip-active" : ""}`}
              onClick={() => setTheme("light")}
            >
              Light
            </button>
          </div>
        </div>
        <div className="settings-section">
          <p className="settings-label">Audio Quality</p>
          <div className="settings-row">
            <button className="chip">Low</button>
            <button className="chip chip-active">Medium</button>
            <button className="chip">High</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NewPlaylistModal({
  onClose,
  name,
  setName,
  desc,
  setDesc,
  onCreate,
}) {
  return (
    <div className="overlay">
      <div className="settings-modal card">
        <div className="settings-header">
          <h3>New Playlist</h3>
          <button className="icon-button" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="settings-section">
          <label className="settings-label">Name</label>
          <input
            className="text-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="settings-section">
          <label className="settings-label">Description</label>
          <textarea
            className="text-input"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
        </div>
        <div className="settings-footer">
          <button className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" onClick={onCreate}>
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------ HELPERS ------------------ */

function formatShort(totalSeconds) {
  if (!totalSeconds && totalSeconds !== 0) return "0:00";
  const s = Math.floor(totalSeconds);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

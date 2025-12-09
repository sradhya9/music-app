// src/data.js
export const songs = [
  {
    id: 1,
    title: "Balonku Ada 5 Meter",
    artistId: 1,
    albumId: 1,
    duration: 200,
    genre: "Dance Beat",
    cover:
      "https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg?auto=compress&w=400",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: 2,
    title: "Kucing Kesayangan",
    artistId: 2,
    albumId: 2,
    duration: 210,
    genre: "Electro Pop",
    cover:
      "https://images.pexels.com/photos/164745/pexels-photo-164745.jpeg?auto=compress&w=400",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "Lofi Clouds",
    artistId: 3,
    albumId: 3,
    duration: 190,
    genre: "Lo-fi",
    cover:
      "https://images.pexels.com/photos/995301/pexels-photo-995301.jpeg?auto=compress&w=400",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: 4,
    title: "Evening Drive",
    artistId: 1,
    albumId: 1,
    duration: 230,
    genre: "Chill",
    cover:
      "https://images.pexels.com/photos/210182/pexels-photo-210182.jpeg?auto=compress&w=400",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
];

export const artists = [
  {
    id: 1,
    name: "Mamank",
    followers: "122K",
    plays: "122M",
    avatar:
      "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&w=200",
    bio: "Energetic dance beats and festival anthems.",
  },
  {
    id: 2,
    name: "Maimunah",
    followers: "98K",
    plays: "50M",
    avatar:
      "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&w=200",
    bio: "Warm electro pop with catchy hooks.",
  },
  {
    id: 3,
    name: "Paijo",
    followers: "80K",
    plays: "32M",
    avatar:
      "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&w=200",
    bio: "Smooth lofi tunes for late nights.",
  },
];

export const albums = [
  {
    id: 1,
    name: "Purple Night Drive",
    year: 2024,
    artistId: 1,
    cover:
      "https://images.pexels.com/photos/210182/pexels-photo-210182.jpeg?auto=compress&w=400",
  },
  {
    id: 2,
    name: "Electric Hearts",
    year: 2023,
    artistId: 2,
    cover:
      "https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg?auto=compress&w=400",
  },
  {
    id: 3,
    name: "Cloudy Lofi",
    year: 2022,
    artistId: 3,
    cover:
      "https://images.pexels.com/photos/995301/pexels-photo-995301.jpeg?auto=compress&w=400",
  },
];

export const defaultPlaylists = [
  {
    id: "pl-morning",
    name: "Musik Pagi",
    description: "Soft beats to start your day.",
    cover:
      "https://images.pexels.com/photos/373945/pexels-photo-373945.jpeg?auto=compress&w=400",
    trackIds: [1, 3],
    system: true,
  },
  {
    id: "pl-lofi",
    name: "Lofi Bass",
    description: "Chill lofi bass lines.",
    cover:
      "https://images.pexels.com/photos/2110951/pexels-photo-2110951.jpeg?auto=compress&w=400",
    trackIds: [3],
    system: true,
  },
  {
    id: "pl-evening",
    name: "Anak Senja",
    description: "Sunset vibes and golden hour tunes.",
    cover:
      "https://images.pexels.com/photos/1116302/pexels-photo-1116302.jpeg?auto=compress&w=400",
    trackIds: [2, 4],
    system: true,
  },
];

export const notificationsMock = [
  { id: 1, text: "New album from Mamank is out now!" },
  { id: 2, text: "Playlist “Lofi Bass” updated with 3 new tracks." },
  { id: 3, text: "You have 5 new followers." },
];

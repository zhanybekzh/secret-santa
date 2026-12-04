const WORDS = [
  "ELKA",
  "SNEG",
  "ZVEZDA",
  "SANTA",
  "PODAROK",
  "ZIMA",
  "NOEL",
  "IGLOO",
];

function randomChars(length: number) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generateRoomCode(): string {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  return `${word}-${randomChars(4)}`;
}

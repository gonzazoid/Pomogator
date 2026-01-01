import bufferToHex from "./buffer-to-hex";

const getHash = async (body) => {
  const enc = new TextEncoder();
  const binHash = await crypto.subtle.digest("sha-256", enc.encode(body));
  return bufferToHex(binHash);
};

export default getHash;

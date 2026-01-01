const chunkStr = (str, size) => {
  const numChunks = Math.ceil(str.length / size);
  const chunks = new Array(numChunks);

  for (let i = 0, o = 0; i < numChunks; ++i, o += size) {
    chunks[i] = str.substring(o, o + size);
  }

  return chunks;
};

const hexToBuffer = (str) => {
  const chunks = chunkStr(str, 2);
  const integers = chunks.map(chunk => parseInt(chunk, 16));
  const array = new Uint8Array(integers);
  return array.buffer;
};

export default hexToBuffer;

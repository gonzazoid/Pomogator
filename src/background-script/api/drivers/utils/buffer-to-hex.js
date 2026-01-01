const byteToHex = [];

for (let n = 0; n <= 0xff; ++n) {
  const hexOctet = n.toString(16).padStart(2, "0");
  byteToHex.push(hexOctet);
}

const bufferToHex = (buff) => {
  const arr = new Uint8Array(buff);

  const hexOctets = new Array(arr.length);
  for (let i = 0; i < arr.length; ++i) {
    hexOctets[i] = byteToHex[arr[i]];
  }
  return hexOctets.join("");
};

export default bufferToHex;

const dataUrlToBytes = async (dataUrl) => {
  console.log("URL: ", dataUrl);
  try {
    const res = await fetch(dataUrl);
    return res.arrayBuffer();
  } catch (e) {}

  return new ArrayBuffer();
};

export default dataUrlToBytes;

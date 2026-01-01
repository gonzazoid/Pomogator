const bytesToBase64DataUrl = (bytes, type = "application/octet-stream") => (
  new Promise((resolve, reject) => {
    const reader = Object.assign(new FileReader(), {
      onload: () => resolve(reader.result),
      onerror: () => reject(reader.error),
    });
    reader.readAsDataURL(new File([bytes], "", { type }));
  })
);

export default bytesToBase64DataUrl;

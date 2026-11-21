// 在 iPhone / iPad App 外殼中，網頁的「下載」可能沒有反應。
// 優先使用系統分享面板（可儲存到檔案、列印、AirDrop），不支援時才用一般下載。
export async function saveFiles(files) {
  const list = files.map(({ blob, name }) => new File([blob], name, { type: blob.type || 'application/octet-stream' }));
  if (navigator.canShare?.({ files: list })) {
    try { await navigator.share({ files: list }); return 'shared'; }
    catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  }
  for (let i = 0; i < list.length; i++) {
    const url = URL.createObjectURL(list[i]);
    const a = document.createElement('a');
    a.href = url; a.download = list[i].name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    if (i < list.length - 1) await new Promise((r) => setTimeout(r, 400));
  }
  return 'downloaded';
}
export const saveFile = (blob, name) => saveFiles([{ blob, name }]);

// getRandomValues also works on HTTP preview links; randomUUID requires HTTPS.
export function createShopRequestId(){
 const bytes=globalThis.crypto.getRandomValues(new Uint8Array(16))
 return Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('')
}

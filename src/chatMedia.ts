export const chatEmojis=[['😀','Vui vẻ'],['😂','Cười ra nước mắt'],['🥰','Yêu mến'],['😍','Thích mê'],['😎','Ngầu'],['🤔','Suy nghĩ'],['🥹','Cảm động'],['😭','Khóc'],['😮','Ngạc nhiên'],['😅','Cười ngại'],['🥳','Ăn mừng'],['😴','Buồn ngủ'],['👍','Thích'],['👏','Vỗ tay'],['🙌','Hoan hô'],['🙏','Cảm ơn'],['💪','Cố lên'],['👋','Vẫy chào'],['❤️','Trái tim'],['🔥','Rực lửa'],['🎉','Chúc mừng'],['✨','Lấp lánh'],['🌷','Hoa tulip'],['🍀','May mắn']]
export async function prepareChatImage(file:File){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Chọn ảnh PNG, JPEG hoặc WebP.')
 if(file.size>10*1024*1024)throw Error('Chọn ảnh không quá 10 MB.')
 const bitmap=await createImageBitmap(file)
   let blob:Blob|null
   try{
    const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
    const context=canvas.getContext('2d');if(!context)throw Error('Chưa xử lý được ảnh. Bạn thử lại nhé.')
    context.drawImage(bitmap,0,0,canvas.width,canvas.height)
    blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',0.85))
    if(blob&&blob.size>700*1024)blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',0.65))
   }finally{bitmap.close()}
   if(!blob||blob.size>700*1024)throw Error('Ảnh sau xử lý quá lớn. Hãy chọn ảnh nhỏ hơn.')
   const data=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('Chưa đọc được ảnh.'));reader.readAsDataURL(blob)})
 return data
}

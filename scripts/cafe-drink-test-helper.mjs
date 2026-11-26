// Follow the paid first-visit menu flow when an existing café test clicks a chair.
export async function completeCafeDrinkOrder(page,table,seat){
 await page.waitForFunction(()=>document.querySelector('.cafe-drink-menu[open]')||document.querySelector('.pet-room-player.is-you.is-seated'))
 const menu=page.locator('.cafe-drink-menu[open]')
 if(await menu.count()){
  await menu.getByRole('button',{name:/^Nước lọc/}).click()
  await menu.getByRole('button',{name:`Chọn ghế ${seat} · Bàn ${table}`,exact:true}).click()
  await menu.getByRole('button',{name:'Đặt món và ngồi · 10.000 DUA',exact:true}).click()
  await menu.waitFor({state:'hidden'})
 }
}

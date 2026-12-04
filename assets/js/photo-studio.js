(() => {
const $=id=>document.getElementById(id);
const canvas=$("photoCanvas"),ctx=canvas.getContext("2d");
const imageInput=$("photoInput"),nameInput=$("playerName"),idInput=$("playerId"),levelInput=$("playerLevel"),clanInput=$("playerClan"),templateInput=$("photoTemplate"),accentInput=$("accentColor");
let photo=null;
function draw(){
 const w=canvas.width,h=canvas.height;
 const g=ctx.createLinearGradient(0,0,w,h);
 const themes={gold:["#101827","#293a56"],cyan:["#061d2b","#087c91"],red:["#260d16","#8a2537"],purple:["#170d32","#5b36a1"]};
 const colors=themes[templateInput.value]||themes.gold;
 g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle=accentInput.value;ctx.lineWidth=8;ctx.strokeRect(32,32,w-64,h-64);
 ctx.strokeStyle="#ffffff35";ctx.lineWidth=2;ctx.strokeRect(52,52,w-104,h-104);
 // image frame
 const ix=110,iy=140,iw=860,ih=680;
 ctx.fillStyle="#0008";ctx.fillRect(ix-12,iy-12,iw+24,ih+24);
 if(photo){
  const scale=Math.max(iw/photo.width,ih/photo.height),sw=iw/scale,sh=ih/scale,sx=(photo.width-sw)/2,sy=(photo.height-sh)/2;
  ctx.save();ctx.beginPath();ctx.rect(ix,iy,iw,ih);ctx.clip();ctx.drawImage(photo,sx,sy,sw,sh,ix,iy,iw,ih);ctx.restore();
 }else{
  ctx.fillStyle="#ffffff12";ctx.fillRect(ix,iy,iw,ih);ctx.textAlign="center";ctx.fillStyle="#ffffffaa";ctx.font="bold 42px Arial";ctx.fillText("UPLOAD YOUR BGMI PHOTO",w/2,iy+ih/2);
 }
 // dark info panel
 ctx.fillStyle="#07101de8";ctx.fillRect(82,860,916,350);
 ctx.fillStyle=accentInput.value;ctx.font="bold 32px Arial";ctx.textAlign="left";ctx.fillText("BGMI PLAYER CARD",120,925);
 ctx.fillStyle="#fff";ctx.font="900 66px Arial";ctx.fillText((nameInput.value||"YOUR NAME").slice(0,22),120,1010);
 ctx.fillStyle="#dbeafe";ctx.font="bold 30px Arial";ctx.fillText("ID: "+(idInput.value||"0000000000"),120,1075);
 ctx.fillText("LEVEL: "+(levelInput.value||"—")+"   "+(clanInput.value||"").slice(0,20),120,1135);
 ctx.textAlign="right";ctx.fillStyle=accentInput.value;ctx.font="bold 24px Arial";ctx.fillText("SK ESPORTS",960,1170);
}
imageInput.addEventListener("change",()=>{
 const file=imageInput.files&&imageInput.files[0];if(!file)return;
 if(!file.type.startsWith("image/")){alert("Please choose an image file.");return;}
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{photo=img;draw();URL.revokeObjectURL(url);};
 img.onerror=()=>{URL.revokeObjectURL(url);alert("Image could not be opened.");};
 img.src=url;
});
["playerName","playerId","playerLevel","playerClan","photoTemplate","accentColor"].forEach(id=>$(id).addEventListener("input",draw));
$("downloadPhoto").addEventListener("click",()=>{
 draw();canvas.toBlob(blob=>{if(!blob){alert("Image export failed.");return;}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="sk-esports-bgmi-card.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/png");
});
$("resetPhoto").addEventListener("click",()=>{photo=null;imageInput.value="";nameInput.value="";idInput.value="";levelInput.value="";clanInput.value="";templateInput.value="gold";accentInput.value="#e8c36d";draw();});
draw();
})();
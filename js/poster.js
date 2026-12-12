/**
 * 高清 Canvas 复古药方长图生成器（输出 JPG 格式）
 * - 使用处方单随机选中的实景主图
 * - 包含重师 IP 形象与药引随机定位实景小图
 * - 复古药方长图，底部保留重师大学城校区与24小时营业落款
 */

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error('empty src'));
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCoverImage(ctx, img, x, y, w, h, radius = 14) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let dw = w, dh = h, dx = x, dy = y;
  if (imgRatio > boxRatio) {
    dw = h * imgRatio;
    dx = x - (dw - w) / 2;
  } else {
    dh = w / imgRatio;
    dy = y - (dh - h) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = '';
  let curY = y;
  for (let i = 0; i < text.length; i++) {
    const testLine = line + text[i];
    if (ctx.measureText(testLine).width > maxWidth && line !== '') {
      ctx.fillText(line, x, curY);
      line = text[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderPrescriptionPosterJPG(canvas, rx) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // 1. 深暖底色
  ctx.fillStyle = '#242938';
  ctx.fillRect(0, 0, W, H);

  // 2. 宣纸复古药方主体（带顶部与底部锯齿边）
  const padX = 36;
  const topY = 36;
  const ticketW = W - padX * 2;
  const ticketH = H - 72;

  ctx.save();
  ctx.fillStyle = '#fbf6ec';
  ctx.beginPath();
  const zigW = 24;
  const zigH = 12;
  ctx.moveTo(padX, topY + zigH);
  for (let x = padX; x < padX + ticketW; x += zigW) {
    ctx.lineTo(x + zigW / 2, topY);
    ctx.lineTo(Math.min(x + zigW, padX + ticketW), topY + zigH);
  }
  ctx.lineTo(padX + ticketW, topY + ticketH - zigH);
  for (let x = padX + ticketW; x > padX; x -= zigW) {
    ctx.lineTo(x - zigW / 2, topY + ticketH);
    ctx.lineTo(Math.max(x - zigW, padX), topY + ticketH - zigH);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const left = padX + 36;
  const right = padX + ticketW - 36;
  const innerW = right - left;

  // 3. 抬头、IP 形象与朱砂印章
  ctx.fillStyle = '#7c6855';
  ctx.font = '600 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('重庆师范大学大学城校区 · 情绪处方单', left, topY + 70);

  ctx.fillStyle = '#2e2118';
  ctx.font = '700 42px "Songti SC", "STSong", "SimSun", serif';
  ctx.fillText('重师空间情绪药房', left, topY + 124);

  // 绘制可爱的 IP 正面小立绘
  try {
    const ipImg = await loadImage('assets/ip/ip_front.png');
    const ipH = 88;
    const ipW = (ipImg.width / ipImg.height) * ipH;
    ctx.drawImage(ipImg, right - 104 - ipW, topY + 46, ipW, ipH);
  } catch (_) {}

  ctx.save();
  ctx.translate(right - 46, topY + 94);
  ctx.rotate(-0.16);
  ctx.strokeStyle = '#c84b31';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -40, -40, 80, 80, 8);
  ctx.stroke();
  ctx.fillStyle = '#c84b31';
  ctx.font = '700 24px "Songti SC", "SimSun", serif';
  ctx.textAlign = 'center';
  ctx.fillText('重师', 0, -6);
  ctx.fillText('治愈印', 0, 26);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#cbb69a';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(left, topY + 154);
  ctx.lineTo(right, topY + 154);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. 就诊人与科室信息
  ctx.fillStyle = '#5e4c3d';
  ctx.font = '600 21px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`就诊人：${rx.nickname} · ${rx.deptName}`, left, topY + 196);
  ctx.textAlign = 'right';
  ctx.fillText(`NO.${rx.regNumber}`, right, topY + 196);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f2e4cc';
  drawRoundedRect(ctx, left, topY + 216, innerW, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#6f5c4a';
  ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('辨证结果：', left + 18, topY + 252);
  ctx.fillStyle = '#c84b31';
  ctx.font = '700 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(rx.syndrome, left + 132, topY + 252);

  // 5. 主药真实校园实景大图
  const artY = topY + 294;
  const artH = 350;
  const mainPhotoSrc = rx.mainPhoto || (rx.mainPlace.photos && rx.mainPlace.photos[0]) || '';
  if (mainPhotoSrc) {
    try {
      const mainImg = await loadImage(mainPhotoSrc);
      drawCoverImage(ctx, mainImg, left, artY, innerW, artH, 16);
    } catch (_) {}
  }

  ctx.fillStyle = 'rgba(28, 24, 20, 0.74)';
  drawRoundedRect(ctx, left + 16, artY + artH - 52, 270, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#fff5e4';
  ctx.font = '600 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`📍 ${rx.mainPlace.placeName} · ${rx.mainPlace.category}`, left + 30, artY + artH - 28);

  // 6. 主药 & 辅药文字处方
  let curY = artY + artH + 40;
  ctx.fillStyle = '#fde6db';
  drawRoundedRect(ctx, left, curY - 26, 146, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#b84a2a';
  ctx.font = '700 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('主药 · 核心疗愈', left + 12, curY - 3);

  ctx.fillStyle = '#7c6855';
  ctx.textAlign = 'right';
  ctx.fillText(rx.mainPlace.stayTime, right, curY - 3);
  ctx.textAlign = 'left';

  curY += 34;
  ctx.fillStyle = '#2d2017';
  ctx.font = '700 30px "Songti SC", "SimSun", serif';
  ctx.fillText(`${rx.mainPlace.herbName}`, left, curY);

  curY += 34;
  const mainAction = rx.role === 'postgrad' ? rx.mainPlace.actionPostgrad : rx.mainPlace.actionUndergrad;
  ctx.fillStyle = '#5e4c3d';
  ctx.font = '400 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  curY = drawWrappedText(ctx, `行动建议：${mainAction}`, left, curY, innerW, 30);

  // 辅药
  curY += 16;
  ctx.fillStyle = '#e1efe9';
  drawRoundedRect(ctx, left, curY - 26, 146, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#366654';
  ctx.font = '700 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('辅药 · 配套空间', left + 12, curY - 3);

  ctx.fillStyle = '#7c6855';
  ctx.textAlign = 'right';
  ctx.fillText(rx.subPlace.stayTime, right, curY - 3);
  ctx.textAlign = 'left';

  curY += 32;
  ctx.fillStyle = '#2d2017';
  ctx.font = '700 25px "Songti SC", "SimSun", serif';
  ctx.fillText(`${rx.subPlace.placeName} · ${rx.subPlace.herbName}`, left, curY);

  // 药引（含随机定位小图）与医嘱
  curY += 24;
  ctx.strokeStyle = '#cbb69a';
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(left, curY);
  ctx.lineTo(right, curY);
  ctx.stroke();
  ctx.setLineDash([]);

  curY += 22;
  const primerBoxH = 114;
  ctx.fillStyle = '#f4ecde';
  drawRoundedRect(ctx, left, curY, innerW, primerBoxH, 12);
  ctx.fill();

  const thumbW = 132;
  const thumbH = 92;
  const thumbX = right - thumbW - 12;
  const thumbY = curY + 11;

  if (rx.primerSpot && rx.primerSpot.photo) {
    try {
      const pImg = await loadImage(rx.primerSpot.photo);
      drawCoverImage(ctx, pImg, thumbX, thumbY, thumbW, thumbH, 10);
      ctx.fillStyle = 'rgba(18, 22, 32, 0.72)';
      drawRoundedRect(ctx, thumbX + 6, thumbY + thumbH - 26, thumbW - 12, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#fff5e2';
      ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`📍 ${rx.primerSpot.placeName}`, thumbX + thumbW / 2, thumbY + thumbH - 10);
      ctx.textAlign = 'left';
    } catch (_) {}
  }

  ctx.fillStyle = '#366654';
  ctx.font = '700 19px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('【药引 · 随机定位】', left + 14, curY + 30);
  ctx.fillStyle = '#3e3025';
  ctx.font = '400 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  drawWrappedText(ctx, rx.primer, left + 14, curY + 60, innerW - thumbW - 36, 26);

  curY += primerBoxH + 34;
  ctx.fillStyle = '#c84b31';
  ctx.font = '700 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('【医嘱】', left, curY);
  ctx.fillStyle = '#3e3025';
  ctx.font = '400 19px "PingFang SC", "Microsoft YaHei", sans-serif';
  drawWrappedText(ctx, rx.advice, left + 90, curY, innerW - 90, 29);

  // 7. 底部热敏条形码与落款
  const barY = topY + ticketH - 116;
  ctx.fillStyle = '#342920';
  let bx = left;
  for (let i = 0; i < 62 && bx < right - 225; i++) {
    const bw = ((i * 7 + rx.pressure) % 3) * 2 + 2;
    ctx.fillRect(bx, barY, bw, 40);
    bx += bw + (((i * 3) % 2) * 3 + 3);
  }

  ctx.fillStyle = '#7c6855';
  ctx.font = '500 16px monospace';
  ctx.fillText(`${rx.dateStr}  |  压力 ${rx.pressure}% → 治愈 100%`, left, barY + 66);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#342920';
  ctx.font = '700 20px "Songti SC", "SimSun", serif';
  ctx.fillText('重庆师范大学 · 大学城校区', right, barY + 24);
  ctx.fillStyle = '#7c6855';
  ctx.font = '400 16px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('重师空间情绪药房 · 24小时营业', right, barY + 52);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/jpeg', 0.94);
}

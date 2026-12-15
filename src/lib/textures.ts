import * as THREE from "three";
import type { Page } from "@/lib/content";

function canvas2d(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return { canvas, ctx };
}

function finish(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 8;
  return texture;
}

export function makeFloorTexture() {
  const { canvas, ctx } = canvas2d(1024, 1024);
  ctx.fillStyle = "#8d6a45";
  ctx.fillRect(0, 0, 1024, 1024);

  const planks = 8;
  const plankH = 1024 / planks;
  for (let row = 0; row < planks; row++) {
    const l = 30 + Math.random() * 9;
    const w = 34 + Math.random() * 10;
    ctx.fillStyle = `hsl(${w} 27% ${l}%)`;
    ctx.fillRect(0, row * plankH, 1024, plankH - 2);

    for (let i = 0; i < 26; i++) {
      const y = row * plankH + Math.random() * plankH;
      const alpha = 0.03 + Math.random() * 0.06;
      ctx.strokeStyle = `rgba(48, 28, 12, ${alpha})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 64) {
        ctx.lineTo(x, y + Math.sin(x * 0.01 + row) * 3 + (Math.random() - 0.5) * 2);
      }
      ctx.stroke();
    }

    const cuts = 2 + Math.floor(Math.random() * 2);
    for (let c = 0; c < cuts; c++) {
      const x = Math.random() * 1024;
      ctx.fillStyle = "rgba(38, 22, 10, 0.55)";
      ctx.fillRect(x, row * plankH, 2, plankH);
    }

    ctx.fillStyle = "rgba(34, 20, 9, 0.6)";
    ctx.fillRect(0, row * plankH + plankH - 2, 1024, 2);
  }

  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.strokeStyle = "rgba(45, 27, 12, 0.18)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + Math.random() * 12, 2 + Math.random() * 4, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }

  return finish(canvas, 2.2, 1.8);
}

export function makeWoodTexture() {
  const { canvas, ctx } = canvas2d(1024, 512);
  ctx.fillStyle = "#a9784a";
  ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 140; i++) {
    const y = Math.random() * 512;
    ctx.strokeStyle = `rgba(64, 38, 18, ${0.04 + Math.random() * 0.09})`;
    ctx.lineWidth = 0.5 + Math.random() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 48) {
      ctx.lineTo(x, y + Math.sin(x * 0.006 + i) * 5 + (Math.random() - 0.5) * 3);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = 80 + Math.random() * 860;
    const y = 60 + Math.random() * 390;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, 44);
    grad.addColorStop(0, "rgba(70, 42, 18, 0.35)");
    grad.addColorStop(1, "rgba(70, 42, 18, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, 44, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(canvas, 1, 1);
}

export function makeWallTexture() {
  const { canvas, ctx } = canvas2d(512, 512);
  ctx.fillStyle = "#d9c8ad";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const a = Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(120,100,72,${a})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(255,255,255,0.05)");
  grad.addColorStop(1, "rgba(80,62,40,0.12)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return finish(canvas, 2, 1.4);
}

export function makeRugTexture() {
  const { canvas, ctx } = canvas2d(512, 512);
  ctx.fillStyle = "#232633";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "rgba(214, 188, 142, 0.5)";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.strokeStyle = "rgba(214, 188, 142, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, 444, 444);
  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = `rgba(${170 + Math.random() * 40}, ${120 + Math.random() * 30}, 90, 0.08)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 40 + i * 20);
    ctx.lineTo(472, 40 + i * 20 + Math.sin(i) * 6);
    ctx.stroke();
  }
  for (let i = 0; i < 12000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 1, 2);
  }
  return finish(canvas, 1, 1);
}

export function makePageTexture(page: Page, pageNumber: number) {
  const { canvas, ctx } = canvas2d(560, 760);
  ctx.fillStyle = "#efe4cf";
  ctx.fillRect(0, 0, 560, 760);
  ctx.fillStyle = "rgba(120, 92, 58, 0.08)";
  for (let i = 0; i < 2500; i++) {
    ctx.fillRect(Math.random() * 560, Math.random() * 760, 1, 1);
  }

  ctx.fillStyle = "#8a6a44";
  ctx.font = "500 13px ui-monospace, Menlo, monospace";
  ctx.fillText(`FIELD NOTES / ${page.kicker}`, 46, 58);

  ctx.fillStyle = "#1b1712";
  ctx.font = "600 40px Georgia, 'Times New Roman', serif";
  ctx.fillText(page.heading, 44, 112);

  ctx.fillStyle = "#b08a56";
  ctx.fillRect(46, 132, 60, 2);

  ctx.font = "400 17px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "#332b22";
  let y = 186;
  for (const line of page.lines) {
    const words = line.split(" ");
    let row = "";
    for (const word of words) {
      const test = row ? `${row} ${word}` : word;
      if (ctx.measureText(test).width > 462) {
        ctx.fillText(row, 46, y);
        y += 29;
        row = word;
      } else {
        row = test;
      }
    }
    if (row) {
      ctx.fillText(row, 46, y);
      y += 29;
    }
    y += 12;
  }

  ctx.strokeStyle = "rgba(120, 92, 58, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(46, 682);
  ctx.lineTo(514, 682);
  ctx.stroke();

  ctx.fillStyle = "#8a6a44";
  ctx.font = "500 11px ui-monospace, Menlo, monospace";
  ctx.fillText(page.footer, 46, 708);
  ctx.fillText(String(pageNumber), 512, 708);

  return finish(canvas, 1, 1);
}

export function makePosterTexture(title: string, accent: string, variant = 0) {
  const { canvas, ctx } = canvas2d(512, 700);
  const gradient = ctx.createLinearGradient(0, 0, 512, 700);
  gradient.addColorStop(0, variant % 2 === 0 ? "#101826" : "#1b1016");
  gradient.addColorStop(1, "#07080c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 700);

  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.12 + i * 0.05;
    ctx.lineWidth = 1 + i * 0.6;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 8) {
      const y = 350 + Math.sin(x * 0.012 + i * 1.3) * (60 + i * 18) + i * 30;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = accent;
  ctx.fillRect(42, 42, 26, 26);

  ctx.fillStyle = "#efe6d6";
  ctx.font = "600 46px Helvetica, Arial, sans-serif";
  ctx.fillText(title, 40, 620);
  ctx.fillStyle = "rgba(239, 230, 214, 0.5)";
  ctx.font = "500 14px ui-monospace, Menlo, monospace";
  ctx.fillText("NARIN V. / SELECTED WORK", 42, 650);

  return finish(canvas, 1, 1);
}

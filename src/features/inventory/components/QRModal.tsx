"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { doc, setDoc } from "firebase/firestore";
import { Download, FileText, Loader2, Printer, QrCode } from "lucide-react";
import { db } from "@/shared/lib/firebase";
import { InventoryItem, CATEGORY_LABELS } from "../types";
import Modal from "@/shared/components/ui/Modal";
import Button from "@/shared/components/ui/Button";
import { Field } from "@/shared/components/ui/Field";

interface Props {
  item: InventoryItem;
  onClose: () => void;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

export default function QRModal({ item, onClose }: Props) {
  const [url, setUrl] = useState("");
  const [copies, setCopies] = useState(4);

  useEffect(() => {
    let active = true;
    const build = async () => {
      // Un QR por ítem (tipo), no por unidad: identifica "esto es Silla Tiffany",
      // no una silla puntual. Se pega una vez en la caja/bodega y sirve para todos los eventos.
      const value = `eventflow:item:${item.id}`;
      // El escáner móvil busca este valor como ID literal en `scan_items`.
      await setDoc(doc(db, "scan_items", value), {
        adminId: item.adminId,
        itemId: item.id,
        name: item.name,
        location: CATEGORY_LABELS[item.category],
      });
      const dataUrl = await QRCode.toDataURL(value, {
        width: 320,
        margin: 1,
        errorCorrectionLevel: "M",
      });
      if (active) setUrl(dataUrl);
    };
    build();
    return () => {
      active = false;
    };
  }, [item.id, item.name, item.adminId, item.category]);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-${slugify(item.name)}.png`;
    link.click();
  };

  const handlePdf = () => {
    if (!url) return;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const cols = 3;
    const rows = 4;
    const cellW = 63;
    const cellH = 68;
    const marginX = (210 - cols * cellW) / 2;
    const marginY = (297 - rows * cellH) / 2;
    const perPage = cols * rows;

    for (let i = 0; i < copies; i++) {
      const pos = i % perPage;
      if (i > 0 && pos === 0) pdf.addPage();
      const col = pos % cols;
      const row = Math.floor(pos / cols);
      const x = marginX + col * cellW;
      const y = marginY + row * cellH;

      pdf.setDrawColor(190);
      pdf.rect(x, y, cellW, cellH);
      pdf.addImage(url, "PNG", x + 9, y + 5, 45, 45);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.text(item.name, x + cellW / 2, y + 56, { align: "center", maxWidth: cellW - 6 });
    }

    pdf.save(`qr-${slugify(item.name)}.pdf`);
  };

  const handlePrint = () => {
    if (!url) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    const cells = Array.from({ length: copies })
      .map(() => `<div class="cell"><img src="${url}" /><strong>${escapeHtml(item.name)}</strong></div>`)
      .join("");
    win.document.write(
      `<html><head><title>QR - ${escapeHtml(item.name)}</title>` +
        `<style>` +
        `body{font-family:sans-serif;margin:12mm}` +
        `.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}` +
        `.cell{border:1px solid #bbb;padding:4mm;text-align:center;break-inside:avoid}` +
        `.cell img{width:42mm;height:42mm}` +
        `.cell strong{display:block;font-size:13px;margin-top:2mm}` +
        `</style></head><body><div class="grid">${cells}</div>` +
        `<script>window.onload=function(){window.print();}<\/script>` +
        `</body></html>`
    );
    win.document.close();
  };

  return (
    <Modal
      title={item.name}
      subtitle="Un solo código: identifica este ítem, no una unidad."
      icon={QrCode}
      onClose={onClose}
      width="max-w-md"
      footer={
        <>
          <Button icon={Printer} onClick={handlePrint} disabled={!url}>Imprimir</Button>
          <Button variant="primary" icon={FileText} onClick={handlePdf} disabled={!url}>Descargar PDF</Button>
        </>
      }
    >
      {!url ? (
        <div role="status" className="flex justify-center py-16">
          <Loader2 className="animate-spin text-brand-bronze-light" size={30} aria-hidden />
          <span className="sr-only">Generando el código…</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleDownload}
            aria-label={`Descargar el QR de ${item.name} en PNG`}
            className="group w-48 rounded-[18px] bg-brand-porcelain p-3 text-brand-night transition-transform duration-150 active:scale-[0.97]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="w-full mix-blend-multiply" />
            <span className="mt-1.5 flex items-center justify-center gap-1.5 text-[13px] font-semibold">
              <span>Descargar PNG</span>
              <Download size={13} aria-hidden className="shrink-0 text-brand-gray group-hover:text-brand-night" />
            </span>
          </button>
          <Field label="Copias a imprimir" htmlFor="qr-copies" hint="Pégalas en cada caja o bodega donde guardes este ítem." className="w-full max-w-xs">
            <input id="qr-copies" type="number" min={1} max={50} value={copies} onChange={(e) => setCopies(Math.max(1, Number(e.target.value)))} className="field" />
          </Field>
        </div>
      )}
    </Modal>
  );
}

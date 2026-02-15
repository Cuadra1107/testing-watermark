// image-process.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ImageProcessService {

  async processImageWithWatermark(file: File, watermarkText: string): Promise<Blob> {
    const orientation = await this.getOrientation(file);
    return this.drawImageOnCanvas(file, orientation, watermarkText);
  }

  // 1. Detectar la rotación EXIF (Crucial para móviles)
  private getOrientation(file: File): Promise<number> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event: any) => {
        const view = new DataView(event.target.result);
        if (view.getUint16(0, false) != 0xFFD8) return resolve(-2);
        const length = view.byteLength;
        let offset = 2;
        while (offset < length) {
          const marker = view.getUint16(offset, false);
          offset += 2;
          if (marker == 0xFFE1) {
            if (view.getUint32(offset += 2, false) != 0x45786966) return resolve(-1);
            const little = view.getUint16(offset += 6, false) == 0x4949;
            offset += view.getUint32(offset + 4, little);
            const tags = view.getUint16(offset, little);
            offset += 2;
            for (let i = 0; i < tags; i++) {
              if (view.getUint16(offset + (i * 12), little) == 0x0112)
                return resolve(view.getUint16(offset + (i * 12) + 8, little));
            }
          } else if ((marker & 0xFF00) != 0xFF00) break;
          else offset += view.getUint16(offset, false);
        }
        return resolve(-1);
      };
      reader.readAsArrayBuffer(file.slice(0, 64 * 1024)); // Leer solo el inicio
    });
  }

  // 2. Dibujar y Corregir
  private drawImageOnCanvas(file: File, orientation: number, text: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject('No context');

        // Configurar dimensiones considerando rotación
        if (orientation > 4 && orientation < 9) {
          canvas.width = img.height;
          canvas.height = img.width;
        } else {
          canvas.width = img.width;
          canvas.height = img.height;
        }

        // Aplicar corrección de rotación
        switch (orientation) {
          case 2: ctx.transform(-1, 0, 0, 1, img.width, 0); break;
          case 3: ctx.transform(-1, 0, 0, -1, img.width, img.height); break;
          case 4: ctx.transform(1, 0, 0, -1, 0, img.height); break;
          case 5: ctx.transform(0, 1, 1, 0, 0, 0); break;
          case 6: ctx.transform(0, 1, -1, 0, img.height, 0); break;
          case 7: ctx.transform(0, -1, -1, 0, img.height, img.width); break;
          case 8: ctx.transform(0, -1, 1, 0, 0, img.width); break;
          default: break;
        }

        // Dibujar imagen limpia
        ctx.drawImage(img, 0, 0);

        // --- AQUI AGREGAS LA MARCA DE AGUA ---
        // Restaurar el contexto para que el texto se escriba derecho
        ctx.setTransform(1, 0, 0, 1, 0, 0); 
        
        const fontSize = Math.max(20, canvas.width/2 * 0.04);
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'right';
        ctx.fillText(text, canvas.width - 20, canvas.height - 20);
        // -------------------------------------

        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject('Error creating blob');
        }, 'image/jpeg', 0.8); // Calidad JPG 80%
      };
      img.src = URL.createObjectURL(file);
    });
  }
}
import { Component, signal } from '@angular/core';
import { ImageProcessService } from '../services/image-process-service';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-watermark-page',
  imports: [
    CommonModule
  ],
  templateUrl: './watermark-page.html',
  styleUrl: './watermark-page.css',
})
export class WatermarkPage {
  imageUrl = signal<string | null>(null);

  constructor(
    private imageService: ImageProcessService,
    private http: HttpClient
  ) {}

  async onFileSelected(event: any) {
    const date = new Date().toString();

    const file = event.target.files[0];
    if (file) {
      try {
        // 1. Procesar: Corregir rotación + Marca de agua
        const processedBlob = await this.imageService.processImageWithWatermark(
          file, 
          `Taller 3 Pollitos - ${date}`
        );

        // 2. Crear FormData para Strapi
        const formData = new FormData();
        // Es importante ponerle extensión .jpg al nombre
        formData.append('files', processedBlob, `camaraImagen.jpg`);
        
        // 3. Subir a Strapi
        this.http.post('https://api.demotaller.rogitsolutions.com/api/upload', formData).subscribe((res: any) => {
          console.log('Imagen subida a S3 vía Strapi:', res);
          // Opcional: Mostrar preview
          this.imageUrl.set(res[0].url);
        });

      } catch (error) {
        console.error('Error procesando imagen', error);
      }
    }
  }
}

const backgroundRemovalCache = new Map<string, string>();

/**
 * Removes a solid, edge-connected background (typically white) from an uploaded
 * logo. Used for admin-uploaded tournament logos so they render as clean
 * transparent stickers in the hero. Falls back to the original image on error.
 */
export function removeImageBackground(src: string, tolerance = 32): Promise<string> {
  const cached = backgroundRemovalCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");

        context.drawImage(image, 0, 0);
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const { data, width, height } = imageData;

        const cornerIndexes = [
          0,
          (width - 1) * 4,
          (height - 1) * width * 4,
          (height * width - 1) * 4,
        ];
        const opaqueCorner = cornerIndexes
          .map((index) => [data[index], data[index + 1], data[index + 2], data[index + 3]] as const)
          .find((pixel) => pixel[3] > 0);
        const reference = opaqueCorner ?? ([255, 255, 255, 255] as const);

        const matchesBackground = (index: number) => {
          const dr = data[index] - reference[0];
          const dg = data[index + 1] - reference[1];
          const db = data[index + 2] - reference[2];
          return Math.sqrt(dr * dr + dg * dg + db * db) <= tolerance;
        };

        const visited = new Uint8Array(width * height);
        const queue: number[] = [];
        const tryPush = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= width || y >= height) return;
          const pixel = y * width + x;
          if (visited[pixel]) return;
          visited[pixel] = 1;
          const index = pixel * 4;
          if (data[index + 3] === 0 || matchesBackground(index)) queue.push(pixel);
        };

        for (let x = 0; x < width; x += 1) {
          tryPush(x, 0);
          tryPush(x, height - 1);
        }
        for (let y = 0; y < height; y += 1) {
          tryPush(0, y);
          tryPush(width - 1, y);
        }

        for (let cursor = 0; cursor < queue.length; cursor += 1) {
          const pixel = queue[cursor];
          const x = pixel % width;
          const y = Math.floor(pixel / width);
          data[pixel * 4 + 3] = 0;
          tryPush(x + 1, y);
          tryPush(x - 1, y);
          tryPush(x, y + 1);
          tryPush(x, y - 1);
        }

        context.putImageData(imageData, 0, 0);
        const result = canvas.toDataURL("image/png");
        backgroundRemovalCache.set(src, result);
        resolve(result);
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error("Could not read the logo image."));
    image.src = src;
  });
}

export function resizeSquareImageFile(file: File, size = 400, quality = 0.9): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const side = Math.min(image.width, image.height);
        const offsetX = (image.width - side) / 2;
        const offsetY = (image.height - side) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Could not process the image."));
          return;
        }
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, size, size);
        context.drawImage(image, offsetX, offsetY, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.onerror = () => reject(new Error("Could not read the image."));
      image.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

export function resizeImageFile(file: File, maxSize = 1000, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Could not process the image."));
          return;
        }
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.onerror = () => reject(new Error("Could not read the image."));
      image.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

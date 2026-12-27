const SIZE = 256;

/** Обрезает фото по центру до квадрата 256×256 и отдаёт его как data URL. */
export const resizePhoto = async (file: File): Promise<string> => {
    const image = await createImageBitmap(file).catch(() => {
        throw new Error("Не удалось прочитать фото");
    });
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Не удалось обработать фото");

    // Прозрачный PNG без подложки стал бы чёрным
    context.fillStyle = "#fff";
    context.fillRect(0, 0, SIZE, SIZE);
    context.imageSmoothingQuality = "high";
    context.drawImage(
        image,
        (image.width - side) / 2,
        (image.height - side) / 2,
        side,
        side,
        0,
        0,
        SIZE,
        SIZE,
    );
    image.close();
    return canvas.toDataURL("image/jpeg", 0.86);
};

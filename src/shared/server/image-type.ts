/** Определяет формат картинки по содержимому файла, а не по имени или типу от клиента. */
export function detectImageExtension(buffer: Buffer): ".jpg" | ".png" | ".webp" | ".gif" | null {
    if (buffer.length < 12) return null;

    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return ".jpg";
    if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ".png";

    const header = buffer.toString("latin1", 0, 12);
    if (header.startsWith("GIF87a") || header.startsWith("GIF89a")) return ".gif";
    if (header.startsWith("RIFF") && header.slice(8) === "WEBP") return ".webp";

    return null;
}

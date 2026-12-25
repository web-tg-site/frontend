import { NextResponse } from "next/server";
import path from "path";
import { writeFile, mkdir } from "fs/promises";
import { randomUUID } from "crypto";
import { isAdminRequest } from "@/shared/server/require-admin";
import { detectImageExtension } from "@/shared/server/image-type";

export const runtime = 'nodejs';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(req: Request) {
    if (!(await isAdminRequest())) {
        return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
    }

    try {
        // 1. Получаем данные формы
        const formData = await req.formData();
        const file = formData.get("file");

        if (!(file instanceof File)) {
            return NextResponse.json(
                { error: "Файл не найден" }, 
                { status: 400 }
            );
        }

        // 2. Проверяем размер
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { error: "Файл больше 10 МБ" }, 
                { status: 413 }
            );
        }

        // 3. Проверяем содержимое: имени файла и типу от клиента не доверяем
        const buffer = Buffer.from(await file.arrayBuffer());
        const ext = detectImageExtension(buffer);

        if (!ext) {
            return NextResponse.json(
                { error: "Можно загружать только JPG, PNG, WEBP и GIF" }, 
                { status: 400 }
            );
        }

        // 4. Генерируем имя: "uuid-timestamp.jpg"
        const fileName = `${randomUUID()}-${Date.now()}${ext}`;

        // 5. Определение путей
        // Папка, куда сохраняем (внутри public)
        const uploadDir = path.join(process.cwd(), "public/uploads/channels");
        
        // Создаем папку, если её нет
        await mkdir(uploadDir, { recursive: true });

        // Полный путь к файлу на диске
        const filePath = path.join(uploadDir, fileName);

        // 6. Запись файла
        await writeFile(filePath, buffer);

        // 7. Возвращаем публичный URL
        // Ссылка будет доступна как http://site.com/uploads/channels/filename.jpg
        const fileUrl = `/uploads/channels/${fileName}`;

        return NextResponse.json({ url: fileUrl });

    } catch (error) {
        console.error("Ошибка загрузки файла:", error);
        return NextResponse.json(
            { error: "Ошибка сервера при загрузке файла" }, 
            { status: 500 }
        );
    }
}
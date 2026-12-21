import { createClient } from "@/lib/supabase/client";
import { processImage } from "@/lib/image-utils";

export async function uploadEditorImage(file: File): Promise<string> {
    const supabase = createClient();

    // 기존 썸네일 업로드와 동일하게 WebP 압축/리사이징 적용
    const compressedBlob = await processImage(file);

    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 9);
    const filePath = `content/${timestamp}-${randomStr}.webp`;

    const { error: uploadError } = await supabase.storage
        .from("health-columns")
        .upload(filePath, compressedBlob, {
            contentType: "image/webp",
            upsert: true,
        });

    if (uploadError) {
        throw uploadError;
    }

    const {
        data: { publicUrl },
    } = supabase.storage.from("health-columns").getPublicUrl(filePath);

    if (!publicUrl || publicUrl.includes("undefined")) {
        throw new Error("이미지 공개 URL을 생성하지 못했습니다.");
    }

    return publicUrl;
}

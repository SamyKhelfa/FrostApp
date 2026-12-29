import type { ImagePickerAsset } from "expo-image-picker";

// Le navigateur n'envoie que de vrais fichiers, File ou Blob.
export async function toAvatarForm(asset: ImagePickerAsset): Promise<FormData> {
    const file = asset.file ?? (await (await fetch(asset.uri)).blob());

    const formData = new FormData();
    formData.append("file", file, asset.fileName ?? "avatar.jpg");

    return formData;
}

import type { ImagePickerAsset } from "expo-image-picker";

// Sur mobile, fetch lit le fichier à partir de cette description.
export async function toAvatarForm(asset: ImagePickerAsset): Promise<FormData> {
    const formData = new FormData();

    formData.append("file", {
        uri: asset.uri,
        name: "avatar.jpg",
        type: "image/jpeg",
    } as any);

    return formData;
}

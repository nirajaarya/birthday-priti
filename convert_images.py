import os
import glob
from PIL import Image, ImageOps
import pillow_heif

# Register HEIF opener with Pillow
pillow_heif.register_heif_opener()

def convert_heic_to_jpg():
    target_dir = "images"
    if not os.path.exists(target_dir):
        os.makedirs(target_dir)
        print(f"Created directory: {target_dir}")

    heic_files = glob.glob("*.HEIC") + glob.glob("*.heic")
    if not heic_files:
        print("No HEIC files found in the current directory.")
        return

    print(f"Found {len(heic_files)} HEIC files to convert.")

    for file_path in heic_files:
        filename = os.path.splitext(file_path)[0]
        output_path = os.path.join(target_dir, f"{filename.lower()}.jpg")
        
        print(f"Converting {file_path} -> {output_path}...")
        try:
            image = Image.open(file_path)
            # Correct photo orientation using EXIF data
            image = ImageOps.exif_transpose(image)
            # Convert to RGB and save as JPEG
            image.convert("RGB").save(output_path, "JPEG", quality=85)
            print(f"Successfully converted {file_path}")
        except Exception as e:
            print(f"Failed to convert {file_path}: {e}")

if __name__ == "__main__":
    convert_heic_to_jpg()

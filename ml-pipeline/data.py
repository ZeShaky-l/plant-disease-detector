import csv
import json
import hashlib
from pathlib import Path

from PIL import Image, UnidentifiedImageError


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

DATASET_ROOT = Path(
    r"C:\Users\KIIT\.cache\kagglehub\datasets\emmarex\plantdisease\versions\1\PlantVillage\PlantVillage"
)

OUTPUT_DIR = Path(__file__).resolve().parent / "outputs"

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


# --------------------------------------------------
# 1. DISCOVER CLASSES
# --------------------------------------------------

def discover_classes(dataset_root):

    if not dataset_root.exists():
        raise FileNotFoundError(
            f"Dataset directory not found: {dataset_root}"
        )

    class_dirs = sorted(
        folder
        for folder in dataset_root.iterdir()
        if folder.is_dir()
    )

    if not class_dirs:
        raise ValueError("No class directories found.")

    return class_dirs


# --------------------------------------------------
# 2. GENERATE IMAGE HASH
# --------------------------------------------------

def calculate_hash(image_path):

    sha256 = hashlib.sha256()

    with image_path.open("rb") as file:

        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            sha256.update(chunk)

    return sha256.hexdigest()


# --------------------------------------------------
# 3. VALIDATE IMAGE
# --------------------------------------------------

def validate_image(image_path):

    try:

        with Image.open(image_path) as image:

            image.verify()

        # Reopen because verify() invalidates the image object.
        with Image.open(image_path) as image:

            image.load()

            width, height = image.size
            image_format = image.format

        return True, width, height, image_format

    except (UnidentifiedImageError, OSError, ValueError):
        return False, None, None, None


# --------------------------------------------------
# 4. BUILD DATASET MANIFEST
# --------------------------------------------------

def build_manifest(class_dirs):

    records = []

    invalid_images = []
    duplicate_images = []
    hash_to_record = {}

    total_scanned = 0

    for label_id, class_dir in enumerate(class_dirs):

        class_name = class_dir.name

        print(f"\nScanning: {class_name}")

        image_paths = sorted(
            path
            for path in class_dir.iterdir()
            if path.is_file()
            and path.suffix.lower() in IMAGE_EXTENSIONS
        )

        for image_path in image_paths:

            total_scanned += 1

            valid, width, height, image_format = validate_image(
                image_path
            )

            if not valid:

                invalid_images.append(str(image_path))
                continue

            image_hash = calculate_hash(image_path)

            # Check whether this image already exists.
            if image_hash in hash_to_record:

                existing = hash_to_record[image_hash]

                # Same content assigned to different labels:
                # this needs manual investigation.
                if existing["label"] != class_name:

                    raise ValueError(
                        f"Identical image found under different labels:\n"
                        f"{existing['path']}\n"
                        f"{image_path}"
                    )

                duplicate_images.append(str(image_path))
                continue

            record = {
                "path": str(image_path),
                "label": class_name,
                "label_id": label_id,
                "sha256": image_hash,
                "width": width,
                "height": height,
                "format": image_format
            }

            records.append(record)

            hash_to_record[image_hash] = record

    return (
        records,
        total_scanned,
        invalid_images,
        duplicate_images
    )


# --------------------------------------------------
# 5. SAVE LABELS
# --------------------------------------------------

def save_labels(class_dirs):

    labels = {
        str(index): folder.name
        for index, folder in enumerate(class_dirs)
    }

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    labels_path = OUTPUT_DIR / "labels.json"

    labels_path.write_text(
        json.dumps(labels, indent=4),
        encoding="utf-8"
    )

    print(f"\nLabels saved: {labels_path}")


# --------------------------------------------------
# 6. SAVE MANIFEST
# --------------------------------------------------

def save_manifest(records):

    manifest_path = OUTPUT_DIR / "manifest.csv"

    fieldnames = [
        "path",
        "label",
        "label_id",
        "sha256",
        "width",
        "height",
        "format"
    ]

    with manifest_path.open(
        "w",
        newline="",
        encoding="utf-8"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=fieldnames
        )

        writer.writeheader()
        writer.writerows(records)

    print(f"Manifest saved: {manifest_path}")


# --------------------------------------------------
# 7. MAIN
# --------------------------------------------------

def main():

    print("\n========== DATASET VALIDATION ==========\n")

    class_dirs = discover_classes(DATASET_ROOT)

    print(f"Classes discovered: {len(class_dirs)}")

    records, total_scanned, invalid, duplicates = build_manifest(
        class_dirs
    )

    save_labels(class_dirs)
    save_manifest(records)

    print("\n========== VALIDATION REPORT ==========\n")

    print(f"Total classes:       {len(class_dirs)}")
    print(f"Images scanned:      {total_scanned}")
    print(f"Valid unique images: {len(records)}")
    print(f"Invalid images:      {len(invalid)}")
    print(f"Exact duplicates:    {len(duplicates)}")

    print("\n=======================================\n")


if __name__ == "__main__":
    main()
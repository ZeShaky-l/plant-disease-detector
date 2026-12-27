# PlantVillage dataset audit

## Scope and method

- The inspected root was `C:\Users\KIIT\.cache\kagglehub\datasets\emmarex\plantdisease\versions\1\PlantVillage`. The supplied path omitted the separator before `.cache`.
- The **outer** tree consists of the class directories directly under that root. The **nested** tree consists of the class directories under its `PlantVillage/` child. The child is a container, so the 30 physical class directories represent 15 distinct classes.
- The audit read every file, calculated SHA-256 over its bytes, and compared class names, class-relative image paths, and image hashes. Windows GDI+ validated each image stream and rendered the decoded pixels. JPEGs were also checked for an end-of-image marker. A separate Python pass reproduced the hash totals and file signature counts.
- Duplicate counts cover byte-identical image files. Visually similar images, recompressions, and repeated photos of the same leaf require separate checks.

## Inventory

| Metric | Outer | Nested | Combined |
| --- | ---: | ---: | ---: |
| Class directories | 15 | 15 | 30 |
| Regular files | 20,639 | 20,639 | 41,278 |
| Image files | 20,638 | 20,638 | 41,276 |
| Unique image contents by SHA-256 | 20,624 | 20,624 | 20,624 |
| Images that failed validation or decoding | 0 | 0 | 0 |
| File read failures | 0 | 0 | 0 |
| Unsupported image formats | 0 | 0 | 0 |
| Excluded zero-byte files with no extension | 1 | 1 | 2 |
| Empty directories | 0 | 0 | 0 |

## Image counts by class

The shared hash count is the number of distinct image hashes present in that class at both levels. The last column is the number of excess copies within **each** level.

| Class | Outer image files | Nested image files | Combined image files | Shared distinct hashes | Excess copies per level |
| --- | ---: | ---: | ---: | ---: | ---: |
| `Pepper__bell___Bacterial_spot` | 997 | 997 | 1,994 | 997 | 0 |
| `Pepper__bell___healthy` | 1,478 | 1,478 | 2,956 | 1,478 | 0 |
| `Potato___Early_blight` | 1,000 | 1,000 | 2,000 | 1,000 | 0 |
| `Potato___healthy` | 152 | 152 | 304 | 152 | 0 |
| `Potato___Late_blight` | 1,000 | 1,000 | 2,000 | 1,000 | 0 |
| `Tomato__Target_Spot` | 1,404 | 1,404 | 2,808 | 1,404 | 0 |
| `Tomato__Tomato_mosaic_virus` | 373 | 373 | 746 | 373 | 0 |
| `Tomato__Tomato_YellowLeaf__Curl_Virus` | 3,208 | 3,208 | 6,416 | 3,208 | 0 |
| `Tomato_Bacterial_spot` | 2,127 | 2,127 | 4,254 | 2,127 | 0 |
| `Tomato_Early_blight` | 1,000 | 1,000 | 2,000 | 1,000 | 0 |
| `Tomato_healthy` | 1,591 | 1,591 | 3,182 | 1,585 | 6 |
| `Tomato_Late_blight` | 1,909 | 1,909 | 3,818 | 1,901 | 8 |
| `Tomato_Leaf_Mold` | 952 | 952 | 1,904 | 952 | 0 |
| `Tomato_Septoria_leaf_spot` | 1,771 | 1,771 | 3,542 | 1,771 | 0 |
| `Tomato_Spider_mites_Two_spotted_spider_mite` | 1,676 | 1,676 | 3,352 | 1,676 | 0 |
| **Total** | **20,638** | **20,638** | **41,276** | **20,624** | **14** |

## Exact duplicates and overlap

Every outer image has a nested image at the same class-relative path with the same SHA-256 hash. There were zero image paths exclusive to either level, zero same-path hash mismatches, and zero hashes shared by different class labels.

- **20,652 excess duplicate image files** across both levels, calculated as 41,276 files minus 20,624 distinct hashes. Consolidating to one level accounts for 20,638 of those copies. Deduplicating that level accounts for the remaining 14.
- **20,624 duplicate groups** across both levels. Of these, 20,610 groups have two files each and 14 groups have four files each. All 41,276 image files belong to a repeated group when both levels are counted.
- Within either level, 14 duplicate pairs account for 28 image files and 14 excess copies. Six pairs are in `Tomato_healthy` and eight are in `Tomato_Late_blight`.

## Formats, dimensions, and excluded files

Formats were detected from the image contents. File suffixes matched the decoded formats in all cases.

| Decoded format | Dimensions (width × height) | Outer | Nested | Combined | Unique by SHA-256 |
| --- | --- | ---: | ---: | ---: | ---: |
| JPEG | 256 × 256 | 20,637 | 20,637 | 41,274 | 20,623 |
| PNG | 256 × 256 | 1 | 1 | 2 | 1 |
| **Total** | **256 × 256** | **20,638** | **20,638** | **41,276** | **20,624** |

The combined suffix counts, case-insensitive, were `.jpg` (41,272), `.jpeg` (2), and `.png` (2). All 41,276 image files decoded during the audit. The remaining two files were empty and had no image format. They were excluded from the image, corruption, and duplicate-image totals.

- `Tomato__Tomato_YellowLeaf__Curl_Virus/svn-r6Yb5c`
- `PlantVillage/Tomato__Tomato_YellowLeaf__Curl_Virus/svn-r6Yb5c`

## Recommended dataset loading strategy

Use the **nested root** as the canonical source.

```text
C:\Users\KIIT\.cache\kagglehub\datasets\emmarex\plantdisease\versions\1\PlantVillage\PlantVillage
```

The nested root has the same images and labels as the outer root and contains only class directories at its top level. The existing `ml-pipeline/outputs/labels.json` includes a `PlantVillage` entry because the current `data.py` discovers the outer root and enumerates its child directories as labels.

1. Configure the canonical root explicitly. Discover labels from its immediate class directories and assign IDs in a stable order. Build the label map and manifest together so that their IDs agree.
2. Enumerate image files within each class directory. Validate the file suffix, nonzero size, and full image decode. Record canonical-root-relative paths, labels, SHA-256 hashes, formats, and dimensions in the manifest.
3. Keep one deterministic path per SHA-256 hash before creating the training, validation, and test splits. This leaves 20,624 images in this snapshot. Review any future hash that appears under multiple labels.
4. Stratify by class when splitting. If source metadata identifies repeated photographs from the same plant or leaf, keep that group in a single split to reduce leakage beyond exact duplicates.

## Within-level duplicate pairs

The filenames below are relative to their listed class directory. Each pair exists at the same paths in both levels and shares the listed SHA-256 hash. For other exact duplicates, the outer path and the same path prefixed with `PlantVillage/` identify the two copies.

| Class | First filename | Second filename | SHA-256 |
| --- | --- | --- | --- |
| `Tomato_healthy` | `068e324c-faf6-40d6-8f83-578907f1cac5___GH_HL Leaf 466.1.JPG` | `34c81c57-e1fa-49dd-a49d-34fe8b2385fe___GH_HL Leaf 466.1.JPG` | `2a05a74db3a270ac0ec77c00ebe89a332eed589819435129cc3c29eb6e701eb2` |
| `Tomato_healthy` | `1af0bfe1-4bcf-4b8b-be66-5d0953eb647e___GH_HL Leaf 482.2.JPG` | `cfd491d6-4af5-4728-8f0e-0d330a07174a___GH_HL Leaf 482.2.JPG` | `61f6fa6195ef5c59c4918a292c641d4cd3d2d31ff051dcd0f36a625daf93f5ef` |
| `Tomato_healthy` | `37203047-d8ba-43f7-b31e-d496c41c569c___GH_HL Leaf 389.JPG` | `505465db-407b-4e0a-8110-7479dad5261c___GH_HL Leaf 389.JPG` | `addddf5cb2a74192c9836be70fc223659062675eb325d55429c341a0c44937d0` |
| `Tomato_healthy` | `37aad83b-7ff8-4b35-b3ed-fb8e0f54910b___GH_HL Leaf 342.1.JPG` | `e786ac89-29fe-47e3-b49e-b9a9ee7edd9d___GH_HL Leaf 342.1.JPG` | `68cda8c3ceca7626cc6727e14186d356b10d1e345eb16e425ef82f21a30258ed` |
| `Tomato_healthy` | `488feb1c-4b9f-44e7-8aa6-4103a9601f5f___GH_HL Leaf 434.JPG` | `a5de43e7-fc2f-4a14-a8e6-c0f2f94c84f1___GH_HL Leaf 434.JPG` | `12852b3616bcf0ba39b03b5677e74f50f5f6abf4d38957fe17949e23e2a4b244` |
| `Tomato_healthy` | `9662364c-aaba-45e3-b907-10792d60578c___GH_HL Leaf 220.JPG` | `d2ce7896-6fa4-45e6-96c5-d162da0e3e1c___GH_HL Leaf 220.JPG` | `32e9ffabaa054c19ae8df95e94fbd7a25105defdea1214eb5f8bd804ea9a7428` |
| `Tomato_Late_blight` | `1a69b38b-c4eb-42c4-9584-bcb14fb8db0c___GHLB2 Leaf 9011.JPG` | `2c47b891-3c97-48f1-a2cc-5aa53d3a1148___GHLB2 Leaf 9011.JPG` | `7ff8410db407008bb9aecf0cc5505f2b47ffd89e508413a30ea983b4bc169714` |
| `Tomato_Late_blight` | `3fae9c64-18f0-4a67-9f97-554248bb1bed___GHLB_PS Leaf 24 Day 16.jpg` | `5de6da85-f8c4-48c4-b463-3e6bd78884cc___GHLB_PS Leaf 24 Day 16.jpg` | `4913a3835e692530e507d542caccacc0d0a7b2fd708782cdec6236a1a0dbbcd6` |
| `Tomato_Late_blight` | `48c55974-9fe9-4f4b-94f7-c8cd127d1e05___GHLB_PS Leaf 23.7 Day 13.jpg` | `bd4f09bd-ee85-4ab1-bce0-8cde3fdd7f1b___GHLB_PS Leaf 23.7 Day 13.jpg` | `375eee7b5da77c7afdd73d089574bee3148d04cbe266ee070ee4774d26aca750` |
| `Tomato_Late_blight` | `5688ea99-c949-41d0-bbab-9cbf0ffb8bcd___GHLB2 Leaf 8677.JPG` | `e20107e7-137f-400e-817f-5dc4c58e5d70___GHLB2 Leaf 8677.JPG` | `6e1610d4e0f6f84108af112322d11779254b2b2d41958449c64b0bf938628444` |
| `Tomato_Late_blight` | `5f21282c-e2ef-4c4a-ace1-b5701fe7effc___GHLB2 Leaf 8999.JPG` | `e5d707cd-077c-43af-bda9-6138e516ff51___GHLB2 Leaf 8999.JPG` | `2aeb7479e975df37dfb54aa7b403f57f2ad90b018c37809e572a2a932f55d2a7` |
| `Tomato_Late_blight` | `861d8b00-57a4-46b0-b51a-09d102dbe119___GHLB_PS Leaf 24 Day 13.jpg` | `d82b634e-9a19-497b-b698-aaf100d622a1___GHLB_PS Leaf 24 Day 13.jpg` | `3a60a7b6f3a287981d21dca37f27e5480cc46d1144688d435e53db7a47b7006f` |
| `Tomato_Late_blight` | `98586693-fe1f-4ea0-8e27-4501b61cf09b___GHLB_PS Leaf 23.5 Day 13.jpg` | `c1775bad-7c02-41fb-bb7d-f8df91d60ac3___GHLB_PS Leaf 23.5 Day 13.jpg` | `90220c67ab2c3ed150e93f0c26691d463200e784c74152e62acedac8a4d2d525` |
| `Tomato_Late_blight` | `d6e6897a-5083-4914-9903-804c5684a956___GHLB2 Leaf 102.JPG` | `d81682aa-746b-4e07-af2b-52ebb6f4c017___GHLB2 Leaf 102.JPG` | `a05e573ae6c4a28b077b8c9d01249be849f4f8e1790b2625b42c6bc01098f718` |

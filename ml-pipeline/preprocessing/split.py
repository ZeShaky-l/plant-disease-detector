import pandas as pd

from sklearn.model_selection import train_test_split
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = PROJECT_ROOT / "outputs" / "manifest.csv"
OUTPUT_DIR = PROJECT_ROOT / "datasets" / "processed"
RANDOM_STATE = 42
TRAIN_RATIO = 0.70
VALIDATION_RATIO = 0.15
TEST_RATIO = 0.15


def load_manifest():
    if not MANIFEST_PATH.exists():
        raise FileNotFoundError(f"Manifest not found: {MANIFEST_PATH}")
    df = pd.read_csv(MANIFEST_PATH)
    required_columns = [
        "path", "label", "label_id", "sha256"
    ]

    missing = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing manifest columnds: {missing}")
    if df.empty:
        raise ValueError("Manifest contains no records.")

    if df["path"].isna().any():
        raise ValueError("Manifest contains missing image paths.")
    
    if df["label"].isna().any():
        raise ValueError("Manifest contains missing labels.")

    if df["sha256"].duplicated().any():
        raise ValueError("Duplicate image hashes detected in manifest.")

    return df

def split_dataset(df):
    train_df, temporary_df = train_test_split(
        df,
        test_size = VALIDATION_RATIO + TEST_RATIO,
        random_state=RANDOM_STATE,
        stratify=df["label_id"]
    )

    validation_df, test_df = train_test_split(
        temporary_df,
        test_size = 0.5,
        random_state=RANDOM_STATE,
        stratify=temporary_df["label_id"]
    )
    return train_df, validation_df, test_df


def save_splits(train_df, validation_df, test_df):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    train_df.to_csv(OUTPUT_DIR / "train.csv", index=False)
    validation_df.to_csv(OUTPUT_DIR / "validation.csv", index=False)
    test_df.to_csv(OUTPUT_DIR / "test.csv", index=False)

def display_report(train_df, validation_df, test_df):
    print("\n=========DATASET SPLIT REPORT=========\n")

    distribution = pd.DataFrame({
        "Training": train_df["label"].value_counts(),
        "Validation": validation_df["label"].value_counts(),
        "Testing": test_df["label"].value_counts()
    }).fillna(0).astype(int)

    print(distribution.to_string())

    print("\n==========================================\n")


def main():
    df = load_manifest()

    train_df, validation_df, test_df = split_dataset(df)

    save_splits(train_df, validation_df, test_df)

    display_report(train_df, validation_df, test_df)


if __name__ == "__main__":
    main()